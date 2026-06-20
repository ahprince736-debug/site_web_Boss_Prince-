/* ============================================
   ESTIMATEUR.JS — Calcul des frais de notaire
   Estimation indicative basée sur les barèmes
   officiels français en vigueur
============================================ */

const sliderPrix    = document.getElementById('prix-bien-slider');
const prixAffiche   = document.getElementById('prix-bien-affiche');
const boutonsType   = document.querySelectorAll('.estimateur-type-btn');

let typeSelectionne = 'ancien';

function formaterMontant(nombre) {
  return Math.round(nombre).toLocaleString('fr-FR');
}

function calculerFrais(prix, type) {
  let tauxDroits, tauxEmoluments, debours;

  if (type === 'ancien') {
    tauxDroits = 0.058;
    debours = 800;
  } else {
    tauxDroits = 0.00715;
    debours = 1200;
  }

  const droits = prix * tauxDroits;

  let emoluments;
  if (prix <= 6500) {
    emoluments = prix * 0.03870;
  } else if (prix <= 17000) {
    emoluments = 6500 * 0.03870 + (prix - 6500) * 0.01596;
  } else if (prix <= 60000) {
    emoluments = 6500 * 0.03870 + 10500 * 0.01596 + (prix - 17000) * 0.01064;
  } else {
    emoluments = 6500 * 0.03870 + 10500 * 0.01596 + 43000 * 0.01064 + (prix - 60000) * 0.00799;
  }

  const total = droits + emoluments + debours;

  return { droits, emoluments, debours, total };
}

function mettreAJourAffichage() {
  const prix = parseInt(sliderPrix.value);
  prixAffiche.textContent = formaterMontant(prix);

  const { droits, emoluments, debours, total } = calculerFrais(prix, typeSelectionne);

  document.getElementById('resultat-droits').textContent      = formaterMontant(droits) + ' €';
  document.getElementById('resultat-emoluments').textContent  = formaterMontant(emoluments) + ' €';
  document.getElementById('resultat-debours').textContent     = formaterMontant(debours) + ' €';
  document.getElementById('resultat-total').textContent       = formaterMontant(total) + ' €';
}

if (sliderPrix) {
  sliderPrix.addEventListener('input', mettreAJourAffichage);

  boutonsType.forEach(bouton => {
    bouton.addEventListener('click', () => {
      boutonsType.forEach(b => b.classList.remove('actif'));
      bouton.classList.add('actif');
      typeSelectionne = bouton.dataset.type;
      mettreAJourAffichage();
    });
  });

  mettreAJourAffichage();
}