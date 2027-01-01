import { audioBanks, pianoFiles } from './scripts/audio-bank.mjs'
import { reader } from './scripts/reader.mjs'
import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  plugins: [audioBanks(), reader()],
  define: { __PIANO_FILES__: JSON.stringify(pianoFiles) },
  server: {
    fs: {
      deny: [
        '**/alikia-torkashvand-resume.pdf',
        '**/.tools/**',
        '**/.git/**',
        '.env',
        '.env.*',
        '*.{crt,pem}',
      ],
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: ['index.html', 'profile.html', 'profile-fa.html'],
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/'))
            return id.includes('/three.core.') ? 'geometry' : 'webgl'
        },
      },
    },
  },
})
