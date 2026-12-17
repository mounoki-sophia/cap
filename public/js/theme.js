// Chargé tout en haut de chaque page : applique le mode sombre avant l'affichage,
// pour éviter un « flash » blanc.
try {
  if (localStorage.getItem('cap-theme') === 'sombre') document.documentElement.dataset.theme = 'sombre';
} catch { /* stockage indisponible : thème clair */ }
