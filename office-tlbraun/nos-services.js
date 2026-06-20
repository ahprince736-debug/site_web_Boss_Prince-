/* ══════════════════════════════════════════
   SOULIGNEMENT GLISSANT SOUS L'ONGLET ACTIF
══════════════════════════════════════════ */

const ongletsContainer = document.querySelector('.services-onglets');

if (ongletsContainer) {
  const indicateur = document.createElement('div');
  indicateur.style.position = 'absolute';
  indicateur.style.bottom = '0';
  indicateur.style.height = '2px';
  indicateur.style.background = 'var(--or)';
  indicateur.style.transition = 'left 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), width 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
  ongletsContainer.style.position = 'relative';
  ongletsContainer.appendChild(indicateur);

  function deplacerIndicateur(onglet) {
    indicateur.style.left = onglet.offsetLeft + 'px';
    indicateur.style.width = onglet.offsetWidth + 'px';
  }

  const ongletActifInitial = document.querySelector('.onglet.actif');
  if (ongletActifInitial) {
    setTimeout(() => deplacerIndicateur(ongletActifInitial), 100);
  }

  onglets.forEach(onglet => {
    onglet.addEventListener('click', () => deplacerIndicateur(onglet));
  });
}