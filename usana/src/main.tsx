import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, MemoryRouter } from 'react-router-dom';
import App from './App';
import './styles.css';
import { applyAutoStages, ensureDefaultTemplates } from './data/repo';

ensureDefaultTemplates();
applyAutoStages();

// 홈 화면 설치·오프라인용 서비스 워커 (미리보기에서는 쓰지 않음)
if (!import.meta.env.VITE_PREVIEW && 'serviceWorker' in navigator) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })).catch(() => {});
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* 미리보기 링크(claude.ai) 안에서는 주소 대신 메모리로 화면 이동 */}
    {import.meta.env.VITE_PREVIEW ? (
      <MemoryRouter><App /></MemoryRouter>
    ) : (
      <HashRouter><App /></HashRouter>
    )}
  </React.StrictMode>,
);
