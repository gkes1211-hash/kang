// 반디: 반딧불이처럼 머리 위 전구가 빛나는 로봇 친구 (그림 파일 없이 SVG 로 그려요)
window.bandi = (cls = '') => `<svg class="bandi ${cls}" viewBox="0 0 100 110" aria-hidden="true">
  <circle class="glow" cx="50" cy="13" r="13" fill="#ffe066" opacity=".35"/>
  <line x1="50" y1="20" x2="50" y2="32" stroke="#9aa6e6" stroke-width="4" stroke-linecap="round"/>
  <circle class="bulb" cx="50" cy="13" r="8" fill="#ffe066"/>
  <rect x="14" y="30" width="72" height="62" rx="26" fill="#cfe7ff" stroke="#6f7fd1" stroke-width="4"/>
  <rect x="24" y="42" width="52" height="32" rx="14" fill="#1b2150"/>
  <path d="M33 60 q5-7 10 0" stroke="#8ff0d0" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <path d="M57 60 q5-7 10 0" stroke="#8ff0d0" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <circle cx="26" cy="80" r="5" fill="#ffb3c7" opacity=".8"/><circle cx="74" cy="80" r="5" fill="#ffb3c7" opacity=".8"/>
  <path d="M43 82 q7 6 14 0" stroke="#6f7fd1" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="26" y="92" width="16" height="12" rx="6" fill="#6f7fd1"/><rect x="58" y="92" width="16" height="12" rx="6" fill="#6f7fd1"/>
</svg>`;
