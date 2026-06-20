/* ============================================
   I18N.JS — Système de traduction FR / EN / DE
   Fonctionne sur toutes les pages du site
============================================ */

/* ── Détection de la page courante ────────── */
const pageCourante = window.location.pathname.split('/').pop() || 'index.html';

const pageMap = {
  'index.html':        'index',
  '':                  'index',
  'a-propos.html':     'apropos',
  'nos-services.html': 'services',
  'contact.html':      'contact',
};

const section = pageMap[pageCourante] || 'index';

/* ── Cache des traductions chargées ───────── */
const cache = {};

/* ── Charger un fichier JSON de langue ────── */
async function chargerLangue(code) {
  if (cache[code]) return cache[code];

  try {
    const reponse = await fetch(`${code}.json`);
    if (!reponse.ok) throw new Error(`Fichier ${code}.json introuvable`);
    const data = await reponse.json();
    cache[code] = data;
    return data;
  } catch (err) {
    console.warn(`i18n : impossible de charger ${code}.json`, err);
    return null;
  }
}

/* ── Appliquer les traductions sur la page ── */
async function appliquerTraductions(code) {
  const traductions = await chargerLangue(code);
  if (!traductions) return;

  const t = traductions;

  // ── Navigation (commune à toutes les pages) ──
  setTexte('[data-i18n="nav.accueil"]',  t.nav?.accueil);
  setTexte('[data-i18n="nav.cabinet"]',  t.nav?.cabinet);
  setTexte('[data-i18n="nav.services"]', t.nav?.services);
  setTexte('[data-i18n="nav.contact"]',  t.nav?.contact);

  // ── Footer (commun à toutes les pages) ──
  setTexte('[data-i18n="footer.navigation"]',     t.footer?.navigation);
  setTexte('[data-i18n="footer.contact"]',        t.footer?.contact);
  setTexte('[data-i18n="footer.langues"]',        t.footer?.langues);
  setTexte('[data-i18n="footer.copyright"]',      t.footer?.copyright);
  setTexte('[data-i18n="footer.mentions"]',       t.footer?.mentions);
  setTexte('[data-i18n="footer.confidentialite"]',t.footer?.confidentialite);

  // ── Contenu spécifique à la page ──
  const p = t[section];
  if (!p) return;

  Object.keys(p).forEach(cle => {
    setTexte(`[data-i18n="${section}.${cle}"]`, p[cle]);
    setPlaceholder(`[data-i18n-placeholder="${section}.${cle}"]`, p[cle]);
  });

  // ── Attribut lang sur <html> ──
  document.documentElement.lang = code;

  // ── Boutons langue : mettre à jour le bouton actif ──
  document.querySelectorAll('.langue-btn').forEach(btn => {
    btn.classList.toggle('actif', btn.textContent.trim().toLowerCase() === code);
  });

  // ── Sauvegarder le choix ──
  localStorage.setItem('langue', code);
}

/* ── Helpers ──────────────────────────────── */
function setTexte(selecteur, valeur) {
  if (!valeur) return;
  document.querySelectorAll(selecteur).forEach(el => {
    el.textContent = valeur;
  });
}

function setPlaceholder(selecteur, valeur) {
  if (!valeur) return;
  document.querySelectorAll(selecteur).forEach(el => {
    el.placeholder = valeur;
  });
}

/* ── Initialisation au chargement ────────── */
document.addEventListener('DOMContentLoaded', async () => {
  // Langue sauvegardée ou français par défaut
  const langueSauvegardee = localStorage.getItem('langue') || 'fr';

  if (langueSauvegardee !== 'fr') {
    await appliquerTraductions(langueSauvegardee);
  }
});