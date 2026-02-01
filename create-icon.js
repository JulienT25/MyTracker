const sharp = require('sharp');

// Créer une icône carrée 1024x1024 avec fond dégradé et checkmark
const svg = `
<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#6366F1;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#8B5CF6;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#grad)"/>
  <circle cx="512" cy="512" r="360" fill="rgba(255,255,255,0.9)"/>
  <path d="M 330 512 L 460 642 L 694 380" stroke="#6366F1" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>
`;

sharp(Buffer.from(svg))
  .png()
  .toFile('./assets/icon.png')
  .then(() => sharp(Buffer.from(svg)).png().toFile('./assets/adaptive-icon.png'))
  .then(() => sharp(Buffer.from(svg)).resize(48, 48).png().toFile('./assets/favicon.png'))
  .then(() => console.log('✓ Icônes créées avec succès !'))
  .catch(err => console.error('Erreur:', err));
