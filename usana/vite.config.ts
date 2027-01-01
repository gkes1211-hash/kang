import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// VITE_PREVIEW=1: claude.ai 미리보기용 한 파일 빌드 (서비스 워커 없음)
const preview = !!process.env.VITE_PREVIEW;

// base: './' → 어느 주소(하위 폴더 포함)에 올려도 파일을 찾을 수 있게 상대 경로로 빌드
export default defineConfig({
  base: './',
  plugins: [
    react(),
    ...(preview ? [] : [VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null, // main.tsx에서 직접 등록
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: '유사나 고객 관리',
        short_name: '고객 관리',
        description: '오늘 연락할 고객을 알려 주는 고객 관리 앱',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f4f6f5',
        theme_color: '#1f6f5c',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg}'],
        navigateFallback: 'index.html',
      },
    })]),
  ],
});
