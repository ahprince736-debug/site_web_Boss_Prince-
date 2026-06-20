<?php
/* ============================================
   SEND.PHP — Traitement du formulaire de contact
   Office TL Braun — Envoi sécurisé via Brevo SMTP
============================================ */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: https://office-tlbraune.fr');

// ───────────────────────────────────────────
// CONFIGURATION — À REMPLIR LE JOUR DE L'ACHAT
// ───────────────────────────────────────────
define('SMTP_HOST', 'smtp-relay.brevo.com');
define('SMTP_PORT', 587);
define('SMTP_USER', 'VOTRE_LOGIN_BREVO_ICI');        // ex: 9xxxxx001@smtp-brevo.com
define('SMTP_PASS', 'VOTRE_CLE_SMTP_BREVO_ICI');      // clé SMTP générée dans Brevo
define('EMAIL_DESTINATAIRE', 'info@office-tlbraune.fr');
define('EMAIL_EXPEDITEUR', 'noreply@office-tlbraune.fr');
define('TURNSTILE_SECRET_KEY', 'VOTRE_CLE_SECRETE_TURNSTILE_ICI');

// ───────────────────────────────────────────
// SÉCURITÉ — NE PAS MODIFIER
// ───────────────────────────────────────────

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['succes' => false, 'erreur' => 'Méthode non autorisée']);
    exit;
}

// Rate limiting basique par IP (3 envois max par heure)
session_start();
$ip = $_SERVER['REMOTE_ADDR'];
$fichierLimite = sys_get_temp_dir() . '/rate_' . md5($ip) . '.json';

if (file_exists($fichierLimite)) {
    $donnees = json_decode(file_get_contents($fichierLimite), true);
    if ($donnees['heure'] > time() - 3600) {
        if ($donnees['compteur'] >= 3) {
            http_response_code(429);
            echo json_encode(['succes' => false, 'erreur' => 'Trop de tentatives. Réessayez plus tard.']);
            exit;
        }
        $donnees['compteur']++;
    } else {
        $donnees = ['heure' => time(), 'compteur' => 1];
    }
} else {
    $donnees = ['heure' => time(), 'compteur' => 1];
}
file_put_contents($fichierLimite, json_encode($donnees));

// Lecture des données JSON envoyées par contact.js
$entree = json_decode(file_get_contents('php://input'), true);

if (!$entree) {
    http_response_code(400);
    echo json_encode(['succes' => false, 'erreur' => 'Données invalides']);
    exit;
}

// Validation et nettoyage des champs
function nettoyer($valeur) {
    return htmlspecialchars(strip_tags(trim($valeur)), ENT_QUOTES, 'UTF-8');
}

$nom       = nettoyer($entree['nom'] ?? '');
$prenom    = nettoyer($entree['prenom'] ?? '');
$email     = filter_var(trim($entree['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$telephone = nettoyer($entree['telephone'] ?? '');
$objet     = nettoyer($entree['objet'] ?? '');
$message   = nettoyer($entree['message'] ?? '');
$jetonTurnstile = $entree['turnstileToken'] ?? '';

// Vérifications serveur (jamais confiance au client seul)
if (strlen($nom) < 2 || strlen($prenom) < 2) {
    http_response_code(400);
    echo json_encode(['succes' => false, 'erreur' => 'Nom ou prénom invalide']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['succes' => false, 'erreur' => 'Email invalide']);
    exit;
}

if (strlen($message) < 20 || strlen($message) > 1000) {
    http_response_code(400);
    echo json_encode(['succes' => false, 'erreur' => 'Message invalide']);
    exit;
}

// ───────────────────────────────────────────
// VÉRIFICATION CLOUDFLARE TURNSTILE (anti-spam)
// ───────────────────────────────────────────

function verifierTurnstile($jeton, $ipUtilisateur) {
    $cle = TURNSTILE_SECRET_KEY;
    $url = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

    $donnees = [
        'secret'   => $cle,
        'response' => $jeton,
        'remoteip' => $ipUtilisateur,
    ];

    $options = [
        'http' => [
            'header'  => "Content-type: application/x-www-form-urlencoded\r\n",
            'method'  => 'POST',
            'content' => http_build_query($donnees),
        ],
    ];

    $contexte = stream_context_create($options);
    $resultat = @file_get_contents($url, false, $contexte);

    if ($resultat === false) return false;

    $reponse = json_decode($resultat, true);
    return $reponse['success'] ?? false;
}

if (!verifierTurnstile($jetonTurnstile, $ip)) {
    http_response_code(403);
    echo json_encode(['succes' => false, 'erreur' => 'Vérification de sécurité échouée']);
    exit;
}

// ───────────────────────────────────────────
// ENVOI DE L'EMAIL VIA BREVO SMTP
// ───────────────────────────────────────────

function envoyerEmailSMTP($destinataire, $sujet, $corpsHtml, $repondreA) {
    $hote = SMTP_HOST;
    $port = SMTP_PORT;
    $utilisateur = SMTP_USER;
    $motDePasse = SMTP_PASS;

    $connexion = fsockopen($hote, $port, $codeErreur, $messageErreur, 15);
    if (!$connexion) {
        error_log("Erreur connexion SMTP: $messageErreur");
        return false;
    }

    $lire = function() use ($connexion) {
        $reponse = '';
        while ($ligne = fgets($connexion, 515)) {
            $reponse .= $ligne;
            if (substr($ligne, 3, 1) === ' ') break;
        }
        return $reponse;
    };

    $ecrire = function($commande) use ($connexion) {
        fputs($connexion, $commande . "\r\n");
    };

    $lire();
    $ecrire('EHLO office-tlbraune.fr');
    $lire();
    $ecrire('STARTTLS');
    $lire();

    stream_socket_enable_crypto($connexion, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);

    $ecrire('EHLO office-tlbraune.fr');
    $lire();
    $ecrire('AUTH LOGIN');
    $lire();
    $ecrire(base64_encode($utilisateur));
    $lire();
    $ecrire(base64_encode($motDePasse));
    $reponseAuth = $lire();

    if (strpos($reponseAuth, '235') === false) {
        fclose($connexion);
        error_log("Erreur authentification SMTP");
        return false;
    }

    $ecrire('MAIL FROM: <' . EMAIL_EXPEDITEUR . '>');
    $lire();
    $ecrire('RCPT TO: <' . $destinataire . '>');
    $lire();
    $ecrire('DATA');
    $lire();

    $entetes  = "From: Office TL Braun <" . EMAIL_EXPEDITEUR . ">\r\n";
    $entetes .= "Reply-To: " . $repondreA . "\r\n";
    $entetes .= "Subject: " . $sujet . "\r\n";
    $entetes .= "MIME-Version: 1.0\r\n";
    $entetes .= "Content-Type: text/html; charset=UTF-8\r\n";
    $entetes .= "\r\n";

    $ecrire($entetes . $corpsHtml . "\r\n.");
    $reponseEnvoi = $lire();

    $ecrire('QUIT');
    fclose($connexion);

    return strpos($reponseEnvoi, '250') !== false;
}

// Construction du corps de l'email
$mappingObjets = [
    'immobilier' => 'Droit immobilier',
    'famille'    => 'Droit de la famille',
    'succession' => 'Successions',
    'affaires'   => 'Droit des affaires',
    'autre'      => 'Autre demande',
];
$objetLisible = $mappingObjets[$objet] ?? $objet;

$corpsEmail = "
<html>
<body style='font-family: Arial, sans-serif; color: #1C1410;'>
  <div style='max-width: 600px; margin: 0 auto; padding: 24px; background: #FAF7F2;'>
    <h2 style='color: #4E1520; border-bottom: 2px solid #C5A059; padding-bottom: 12px;'>
      Nouvelle demande de contact — Office TL Braun
    </h2>
    <table style='width: 100%; margin-top: 16px;'>
      <tr><td style='padding: 8px 0; font-weight: bold; width: 140px;'>Nom complet :</td><td>{$prenom} {$nom}</td></tr>
      <tr><td style='padding: 8px 0; font-weight: bold;'>Email :</td><td>{$email}</td></tr>
      <tr><td style='padding: 8px 0; font-weight: bold;'>Téléphone :</td><td>" . ($telephone ?: 'Non renseigné') . "</td></tr>
      <tr><td style='padding: 8px 0; font-weight: bold;'>Objet :</td><td>{$objetLisible}</td></tr>
    </table>
    <div style='margin-top: 20px; padding: 16px; background: #FFFFFF; border-left: 3px solid #C5A059;'>
      <p style='margin: 0; white-space: pre-wrap;'>{$message}</p>
    </div>
  </div>
</body>
</html>
";

$envoiReussi = envoyerEmailSMTP(EMAIL_DESTINATAIRE, "Nouvelle demande — {$objetLisible}", $corpsEmail, $email);

if ($envoiReussi) {
    echo json_encode(['succes' => true]);
} else {
    http_response_code(500);
    echo json_encode(['succes' => false, 'erreur' => 'Erreur lors de l\'envoi. Veuillez réessayer.']);
}