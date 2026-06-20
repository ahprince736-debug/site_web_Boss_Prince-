/* ══════════════════════════════════════════
   0. TRANSITION DE FONDU ENTRE LES PAGES
══════════════════════════════════════════ */

document.documentElement.style.opacity = '0';

window.addEventListener('DOMContentLoaded', () => {
  document.documentElement.style.transition = 'opacity 0.5s ease';
  requestAnimationFrame(() => {
    document.documentElement.style.opacity = '1';
  });
});

document.querySelectorAll('a[href]').forEach(lien => {
  const href = lien.getAttribute('href');
  const estLienInterne = href &&
    !href.startsWith('http') &&
    !href.startsWith('#') &&
    !href.startsWith('mailto') &&
    !href.startsWith('tel');

  if (estLienInterne) {
    lien.addEventListener('click', (e) => {
      e.preventDefault();
      document.documentElement.style.transition = 'opacity 0.35s ease';
      document.documentElement.style.opacity = '0';
      setTimeout(() => {
        window.location.href = href;
      }, 350);
    });
  }
});
/* ============================================
   OFFICE TL BRAUN — Animations & Interactions
   Version : 1.0
============================================ */


/* ══════════════════════════════════════════
   1. NAVIGATION — Scroll & Burger
══════════════════════════════════════════ */

const navbar    = document.getElementById('navbar');
const burger    = document.getElementById('burger');
const navMobile = document.getElementById('nav-mobile');

// La nav devient solide quand on scrolle vers le bas
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.remove('nav-transparent');
    navbar.classList.add('nav-solide');
  } else {
    navbar.classList.remove('nav-solide');
    navbar.classList.add('nav-transparent');
  }
}, { passive: true });

// Burger — ouvrir / fermer le menu mobile
burger.addEventListener('click', () => {
  const estOuvert = navMobile.classList.contains('ouvert');

  if (estOuvert) {
    navMobile.classList.remove('ouvert');
    burger.setAttribute('aria-label', 'Ouvrir le menu');
    // Remettre les 3 barres normales
    burger.querySelectorAll('span')[0].style.transform = '';
    burger.querySelectorAll('span')[1].style.opacity  = '';
    burger.querySelectorAll('span')[2].style.transform = '';
  } else {
    navMobile.classList.add('ouvert');
    burger.setAttribute('aria-label', 'Fermer le menu');
    // Transformer le burger en croix
    burger.querySelectorAll('span')[0].style.transform = 'translateY(6.5px) rotate(45deg)';
    burger.querySelectorAll('span')[1].style.opacity  = '0';
    burger.querySelectorAll('span')[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
  }
});

// Fermer le menu mobile si on clique sur un lien
document.querySelectorAll('.nav-mobile-lien').forEach(lien => {
  lien.addEventListener('click', () => {
    navMobile.classList.remove('ouvert');
    burger.querySelectorAll('span')[0].style.transform = '';
    burger.querySelectorAll('span')[1].style.opacity  = '';
    burger.querySelectorAll('span')[2].style.transform = '';
  });
});


/* ══════════════════════════════════════════
   2. ANIMATIONS AU SCROLL — Fade in
══════════════════════════════════════════ */

// On observe tous les éléments avec les classes fade-in
const observateur = new IntersectionObserver(
  (entrees) => {
    entrees.forEach(entree => {
      if (entree.isIntersecting) {
        entree.target.classList.add('visible');
        // On arrête d'observer une fois l'animation jouée
        observateur.unobserve(entree.target);
      }
    });
  },
  {
    threshold: 0.12,   // L'élément doit être visible à 12% avant de se déclencher
    rootMargin: '0px 0px -40px 0px'  // Se déclenche un peu avant d'arriver au bord
  }
);

// On cible tous les éléments animables
document.querySelectorAll('.fade-in, .fade-in-gauche, .fade-in-droite').forEach(el => {
  observateur.observe(el);
});


/* ══════════════════════════════════════════
   3. SÉLECTEUR DE LANGUE
══════════════════════════════════════════ */

function changerLangue(code) {
  // Mettre à jour le bouton actif
  document.querySelectorAll('.langue-btn').forEach(btn => {
    btn.classList.remove('actif');
    if (btn.textContent.trim().toLowerCase() === code) {
      btn.classList.add('actif');
    }
  });

  // Sauvegarder le choix
  localStorage.setItem('langue', code);

  // Charger les traductions si i18n.js est prêt
  if (typeof appliquerTraductions === 'function') {
    appliquerTraductions(code);
  }
}

// Au chargement, appliquer la langue sauvegardée
document.addEventListener('DOMContentLoaded', () => {
  const langueSauvegardee = localStorage.getItem('langue');
  if (langueSauvegardee && langueSauvegardee !== 'fr') {
    changerLangue(langueSauvegardee);
  }
});


/* ══════════════════════════════════════════
   4. LIEN ACTIF dans la navigation
══════════════════════════════════════════ */

// Détecte la page courante et marque le bon lien comme actif
const pageCourante = window.location.pathname.split('/').pop() || 'index.html';

document.querySelectorAll('.nav-lien').forEach(lien => {
  const href = lien.getAttribute('href');
  // On retire l'actif de tous d'abord
  lien.classList.remove('actif');
  // On l'ajoute uniquement au lien correspondant à la page
  if (href === pageCourante) {
    lien.classList.add('actif');
  }
});


/* ══════════════════════════════════════════
   5. ANIMATION DOUCE au chargement de la page
══════════════════════════════════════════ */

// Les éléments du hero se déclenchent dès le chargement
// (ils sont déjà visibles sans scroll)
window.addEventListener('load', () => {
  const elementsHero = document.querySelectorAll('.hero .fade-in, .hero .fade-in-gauche, .hero .fade-in-droite, .page-hero .fade-in, .page-hero .fade-in-gauche, .page-hero .fade-in-droite');

  elementsHero.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, 150 + (index * 90));
  });
});


/* ══════════════════════════════════════════
   6. SMOOTH SCROLL pour les liens ancres (#)
══════════════════════════════════════════ */

document.querySelectorAll('a[href^="#"]').forEach(lien => {
  lien.addEventListener('click', (e) => {
    const cible = document.querySelector(lien.getAttribute('href'));
    if (cible) {
      e.preventDefault();
      const offsetTop = cible.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    }
  });
});

/* ══════════════════════════════════════════
   7. PARALLAX DU HERO AU SCROLL
══════════════════════════════════════════ */

const heroFond = document.querySelector('.hero-fond');

if (heroFond) {
  const prefereMoinsAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefereMoinsAnimations) {
    window.addEventListener('scroll', () => {
      const defilement = window.scrollY;
      const vitesseParallax = 0.35;
      heroFond.style.transform = `translateY(${defilement * vitesseParallax}px)`;
    }, { passive: true });
  }
}

/* ══════════════════════════════════════════
   8. EFFET TILT 3D SUR LES CARTES AU SURVOL
══════════════════════════════════════════ */

const cartesTilt = document.querySelectorAll('.expertise-carte, .engagement-card, .service-item');

cartesTilt.forEach(carte => {
  carte.style.transformStyle = 'preserve-3d';
  carte.style.transition = 'transform 0.3s ease-out, box-shadow 0.3s ease-out';

  carte.addEventListener('mousemove', (e) => {
    const rect = carte.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centreX = rect.width / 2;
    const centreY = rect.height / 2;

    const rotationX = ((y - centreY) / centreY) * -6;
    const rotationY = ((x - centreX) / centreX) * 6;

    carte.style.transform = `perspective(1000px) rotateX(${rotationX}deg) rotateY(${rotationY}deg) translateY(-6px)`;
  });

  carte.addEventListener('mouseleave', () => {
    carte.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
  });
});

/* ══════════════════════════════════════════
   9. COMPTEUR ANIMÉ DES CHIFFRES CLÉS
══════════════════════════════════════════ */

function animerCompteur(element, valeurFinale, suffixe = '') {
  let valeurActuelle = 0;
  const duree = 1800;
  const debut = performance.now();

  function etape(maintenant) {
    const progres = Math.min((maintenant - debut) / duree, 1);
    const progresAdouci = 1 - Math.pow(1 - progres, 3);
    valeurActuelle = Math.floor(progresAdouci * valeurFinale);
    element.textContent = valeurActuelle + suffixe;

    if (progres < 1) {
      requestAnimationFrame(etape);
    } else {
      element.textContent = valeurFinale + suffixe;
    }
  }

  requestAnimationFrame(etape);
}

const chiffresAAnimer = document.querySelectorAll('.chiffre-valeur, .chiffre-grand');
let compteursDejaLances = false;

const observateurCompteurs = new IntersectionObserver(
  (entrees) => {
    entrees.forEach(entree => {
      if (entree.isIntersecting && !compteursDejaLances) {
        const el = entree.target;
        const texteOriginal = el.textContent.trim();
        const nombre = parseInt(texteOriginal.replace(/\D/g, ''));
        const suffixe = texteOriginal.replace(/[0-9]/g, '');

        if (!isNaN(nombre)) {
          animerCompteur(el, nombre, suffixe);
        }
        observateurCompteurs.unobserve(el);
      }
    });
  },
  { threshold: 0.5 }
);

chiffresAAnimer.forEach(el => observateurCompteurs.observe(el));