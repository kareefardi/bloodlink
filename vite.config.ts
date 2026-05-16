import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'BLOODLINK',
        short_name: 'BLOODLINK',
        description: 'Connect donors and clinics for faster blood donations.',
        theme_color: '#e11d48',
        background_color: '#111827',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon.svg',
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: '/icons/icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ]
  ,
  server: {
    host: true,
    // allow the localtunnel / loca.lt host used for temporary sharing
    allowedHosts: ['bloodlinktemp123.loca.lt', 'localhost', '127.0.0.1', 'bloodlink-6au1.onrender.com']
  }
});
