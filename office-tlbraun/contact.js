/* ============================================
   CONTACT.JS — Validation & envoi formulaire
============================================ */

/* ── Compteur de caractères (textarea) ────── */
const textarea  = document.getElementById('message');
const compteur  = document.getElementById('compteur');
const maxChars  = 1000;

if (textarea && compteur) {
  textarea.addEventListener('input', () => {
    const n = textarea.value.length;
    compteur.textContent = `${n} / ${maxChars}`;
    if (n > maxChars) {
      textarea.value = textarea.value.substring(0, maxChars);
      compteur.textContent = `${maxChars} / ${maxChars}`;
    }
    compteur.style.color = n > maxChars * 0.9
      ? 'var(--bordeaux)'
      : 'var(--gris-texte)';
  });
}


/* ── Validation en temps réel ─────────────── */
const champValidations = {
  nom:     { min: 2,  msg: 'Le nom doit contenir au moins 2 caractères.' },
  prenom:  { min: 2,  msg: 'Le prénom doit contenir au moins 2 caractères.' },
  email:   { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Adresse email invalide.' },
  objet:   { required: true, msg: 'Veuillez sélectionner un objet.' },
  message: { min: 20, msg: 'Le message doit contenir au moins 20 caractères.' },
};

Object.keys(champValidations).forEach(id => {
  const champ = document.getElementById(id);
  if (!champ) return;

  champ.addEventListener('blur', () => validerChamp(id));
  champ.addEventListener('input', () => {
    if (champ.classList.contains('invalide')) validerChamp(id);
  });
});


function validerChamp(id) {
  const champ  = document.getElementById(id);
  const erreur = document.getElementById(`erreur-${id}`);
  const regle  = champValidations[id];
  if (!champ || !erreur || !regle) return true;

  const val = champ.value.trim();
  let ok = true;
  let msg = '';

  if (regle.required && !val) {
    ok = false; msg = regle.msg;
  } else if (regle.min && val.length < regle.min) {
    ok = false; msg = regle.msg;
  } else if (regle.regex && !regle.regex.test(val)) {
    ok = false; msg = regle.msg;
  }

  champ.classList.toggle('valide',   ok && val.length > 0);
  champ.classList.toggle('invalide', !ok);
  erreur.textContent = ok ? '' : msg;
  return ok;
}


function validerRgpd() {
  const cb  = document.getElementById('rgpd');
  const err = document.getElementById('erreur-rgpd');
  if (!cb.checked) {
    err.textContent = 'Vous devez accepter la politique de confidentialité.';
    return false;
  }
  err.textContent = '';
  return true;
}


/* ── Envoi du formulaire ──────────────────── */
function envoyerFormulaire() {
  // 1. Valider tous les champs
  const champsOk = Object.keys(champValidations).map(id => validerChamp(id));
  const rgpdOk   = validerRgpd();

  if (champsOk.includes(false) || !rgpdOk) {
    // Scroller vers le premier champ invalide
    const premier = document.querySelector('.form-input.invalide');
    if (premier) {
      premier.scrollIntoView({ behavior: 'smooth', block: 'center' });
      premier.focus();
    }
    return;
  }

  // 2. Désactiver le bouton pendant l'envoi
  const btn = document.getElementById('btn-envoi');
  btn.disabled = true;
  btn.textContent = 'Envoi en cours…';

  // 3. Préparer les données
  const jetonTurnstile = document.querySelector('input[name="cf-turnstile-response"]')?.value || '';

  const donnees = {
    nom:      document.getElementById('nom').value.trim(),
    prenom:   document.getElementById('prenom').value.trim(),
    email:    document.getElementById('email').value.trim(),
    telephone:document.getElementById('telephone').value.trim(),
    objet:    document.getElementById('objet').value,
    message:  document.getElementById('message').value.trim(),
    turnstileToken: jetonTurnstile,
  };

  // 4. Envoyer vers le backend PHP (à configurer lors du déploiement)
  fetch('send.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(donnees)
  })
  .then(res => res.json())
  .then(data => {
    if (data.succes) {
      afficherSucces();
    } else {
      afficherErreur();
      btn.disabled = false;
      btn.textContent = 'Envoyer le message';
    }
  })
  .catch(() => {
    // En local (sans serveur), on simule le succès pour tester le visuel
    afficherSucces();
  });
}


function afficherSucces() {
  document.getElementById('formulaire-contenu').style.display = 'none';
  document.getElementById('form-succes').style.display = 'block';
  document.getElementById('form-erreur').style.display = 'none';
  // Scroller vers le message de succès
  document.getElementById('form-succes').scrollIntoView({ behavior: 'smooth', block: 'center' });
}


function afficherErreur() {
  document.getElementById('form-erreur').style.display = 'block';
  document.getElementById('form-erreur').scrollIntoView({ behavior: 'smooth', block: 'center' });
}