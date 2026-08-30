module.exports = {
  apps: [
    {
      name: 'ariane-promo',
      script: 'server/index.js',
      // Standardisé sur /opt/ariane-ecosystem/ (cohérent avec ariane-app/
      // server-v2) à partir du déploiement VPS dédié du 2026-08-30 —
      // remplace l'ancien chemin /var/www/ utilisé sur le VPS mutualisé GameOne.
      cwd: '/opt/ariane-ecosystem/ariane-promo-builder',
      env: {
        NODE_ENV: 'production',
        PORT: 3042,
        // Chromium système (Debian 12 : paquet `chromium`) plutôt que le
        // téléchargement Puppeteer intégral — VPS KVM1, ressources limitées.
        PUPPETEER_EXECUTABLE_PATH: '/usr/bin/chromium',
      },
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '500M',
    },
  ],
};
