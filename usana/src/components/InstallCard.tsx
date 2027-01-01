import { useEffect, useState } from 'react';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

// 안드로이드 크롬이 주는 '설치' 신호를 앱 시작할 때부터 받아 둠
let deferred: InstallEvent | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
  });
}

/** 홈 화면에 설치 안내 */
export default function InstallCard() {
  const [canPrompt, setCanPrompt] = useState(!!deferred);
  const [done, setDone] = useState(false);
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const on = () => setCanPrompt(true);
    window.addEventListener('beforeinstallprompt', on);
    const t = setInterval(() => deferred && setCanPrompt(true), 1000);
    return () => { window.removeEventListener('beforeinstallprompt', on); clearInterval(t); };
  }, []);

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const r = await deferred.userChoice;
    deferred = null;
    setCanPrompt(false);
    if (r.outcome === 'accepted') setDone(true);
  }

  return (
    <div className="card">
      <h3>홈 화면에 설치</h3>
      {standalone || done ? (
        <p>✅ 홈 화면 앱으로 쓰고 있어요. 인터넷이 없어도 열려요.</p>
      ) : (
        <>
          {canPrompt && <button className="btn primary block" onClick={install}>📲 홈 화면에 설치하기</button>}
          <ol className="steps small">
            {ios ? (
              <>
                <li>사파리 아래쪽 <b>공유 버튼(□↑)</b>을 눌러요.</li>
                <li><b>홈 화면에 추가</b>를 누르고 [추가]를 눌러요.</li>
              </>
            ) : (
              <>
                <li>크롬 오른쪽 위 <b>⋮ 메뉴</b>를 눌러요.</li>
                <li><b>홈 화면에 추가</b>(또는 <b>앱 설치</b>)를 눌러요.</li>
              </>
            )}
            <li>홈 화면의 <b>고객 관리</b> 아이콘으로 열면 인터넷이 없어도 써요.</li>
          </ol>
        </>
      )}
    </div>
  );
}
