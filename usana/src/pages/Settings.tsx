import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/ui';
import ConfirmButton from '../components/ConfirmButton';
import InstallCard from '../components/InstallCard';
import { useQuery } from '../data/useQuery';
import {
  applyAutoStages, clearAll, countAll, exportBackup, getSettings, importProducts, listAllPurchases, listCustomers,
  listProducts, markBackedUp, parseBackup, restoreBackup, saveSettings, type BackupFile,
} from '../data/repo';
import { USANA_CATALOG, USANA_CATALOG_DATE } from '../data/usanaCatalog';
import { addSampleData } from '../data/seed';
import { copyText } from '../lib/copy';
import { customersCsv, downloadFile, purchasesCsv } from '../lib/files';
import { daysBetween, fmtDate, today } from '../lib/date';

export default function Settings() {
  const counts = useQuery(countAll, []);
  const settings = useQuery(getSettings, []);
  const [msg, setMsg] = useState('');
  const [backupMsg, setBackupMsg] = useState('');
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [noContact, setNoContact] = useState('');
  const [dormant, setDormant] = useState('');
  const [stageMsg, setStageMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (settings) { setNoContact(String(settings.noContactDays)); setDormant(String(settings.dormantDays)); }
  }, [settings]);

  const stamp = () => today().replace(/-/g, '');

  // ── 백업 ──
  async function onSaveBackup() {
    const b = await exportBackup();
    const ok = downloadFile(`고객관리-백업-${stamp()}.json`, JSON.stringify(b), 'application/json');
    if (ok) { await markBackedUp(); setBackupMsg('백업 파일을 저장했어요. 폰의 "다운로드" 폴더에 있어요. 카톡 나와의 채팅이나 메일로 보내 두면 더 안전해요.'); }
    else setBackupMsg('여기서는 파일 저장이 막혀 있어요. [백업 내용 복사]를 써 주세요.');
  }
  async function onCopyBackup() {
    const b = await exportBackup();
    const ok = await copyText(JSON.stringify(b));
    if (ok) { await markBackedUp(); setBackupMsg('백업 내용을 복사했어요. 카톡 나와의 채팅 등에 붙여넣어 보관하세요.'); }
    else setBackupMsg('복사가 안 됐어요. [백업 파일 저장]을 써 주세요.');
  }
  function readBackup(text: string) {
    try {
      const b = parseBackup(text.trim());
      setPending(b);
      setBackupMsg('');
    } catch (e) {
      setPending(null);
      setBackupMsg((e as Error).message);
    }
  }
  async function onFile(f?: File) {
    if (!f) return;
    readBackup(await f.text());
    if (fileRef.current) fileRef.current.value = '';
  }
  async function onRestore(mode: 'merge' | 'replace') {
    if (!pending) return;
    await restoreBackup(pending, mode);
    setPending(null); setPasteText(''); setPasteOpen(false);
    setBackupMsg(mode === 'replace' ? '백업으로 모두 바꿨어요.' : '백업 내용을 합쳤어요.');
  }

  // ── 엑셀 ──
  async function onCsv(kind: 'customers' | 'purchases') {
    const [customers, products, purchases] = await Promise.all([listCustomers(), listProducts(), listAllPurchases()]);
    const text = kind === 'customers' ? customersCsv(customers) : purchasesCsv(purchases, customers, products);
    const name = `${kind === 'customers' ? '고객목록' : '구매기록'}-${stamp()}.csv`;
    if (!downloadFile(name, text, 'text/csv;charset=utf-8')) {
      const ok = await copyText(text);
      setBackupMsg(ok ? '파일 저장이 막혀 있어서 내용을 복사했어요. 엑셀에 붙여넣으세요.' : '여기서는 파일 저장이 막혀 있어요.');
    } else setBackupMsg(`${name} 파일을 저장했어요. 엑셀이나 구글 시트로 열 수 있어요.`);
  }

  // ── 단계 기준 ──
  async function onSaveStage() {
    const n = Math.max(1, Number(noContact) || 30);
    const d = Math.max(1, Number(dormant) || 90);
    await saveSettings({ noContactDays: n, dormantDays: d });
    const changed = await applyAutoStages();
    setStageMsg(`저장했어요.${changed ? ` 휴면 고객으로 ${changed}명이 바뀌었어요.` : ''}`);
  }

  async function onSeed() {
    await addSampleData();
    setMsg('테스트용 고객 5명, 제품 3개, 구매 예시 2건을 넣었어요.');
  }
  async function onImport() {
    const r = await importProducts(USANA_CATALOG.map((c) => ({
      name: c.name, category: c.category, functionalClaim: '', dailyDose: '', unitSize: c.unitSize,
      daysPerUnit: c.daysPerUnit, price: c.price, interestTags: c.interestTags, cautions: '',
      productNumber: c.productNumber || undefined, points: c.points, retailPrice: c.retailPrice ?? undefined,
    })));
    setMsg(`유사나 제품 ${r.added}개를 넣었어요.${r.skipped ? ` (이미 있는 ${r.skipped}개는 건너뜀)` : ''}`);
  }
  async function onClear() {
    await clearAll();
    setMsg('모든 데이터를 지웠어요.');
  }

  const last = settings?.lastBackupAt?.slice(0, 10);
  const ago = last ? daysBetween(last, today()) : null;
  const pc = (b: BackupFile) => `고객 ${b.data.customers.length}명 · 제품 ${b.data.products.length}개 · 구매 ${b.data.purchases.length}건 · 연락 ${b.data.contacts.length}건`;

  return (
    <>
      <Header title="설정" />

      <div className="card">
        <h3>저장된 데이터</h3>
        {counts && <p>고객 {counts.customers}명 · 제품 {counts.products}개 · 구매 {counts.purchases}건 · 연락 {counts.contacts}건</p>}
        <p className="muted small">데이터는 이 폰(브라우저) 안에만 저장돼요. 폰을 바꾸거나 브라우저 기록을 지우면 사라지니 꼭 백업해 두세요.</p>
      </div>

      <div className="card">
        <h3>백업</h3>
        <p className={ago === null || ago > 14 ? 'warn' : ''}>
          마지막 백업: {last ? `${fmtDate(last)} (${ago === 0 ? '오늘' : `${ago}일 전`})` : '아직 없어요'}
        </p>
        <div className="btn-col">
          <button className="btn primary" onClick={onSaveBackup}>💾 백업 파일 저장</button>
          <button className="btn" onClick={onCopyBackup}>📋 백업 내용 복사</button>
        </div>

        <h3 className="sub-h">백업 불러오기</h3>
        <div className="btn-col">
          <button className="btn" onClick={() => fileRef.current?.click()}>📂 백업 파일 고르기</button>
          <button className="btn" onClick={() => setPasteOpen((v) => !v)}>📝 복사한 백업 붙여넣기</button>
        </div>
        <input ref={fileRef} id="backup-file" type="file" accept=".json,application/json" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        {pasteOpen && (
          <div className="field paste">
            <textarea id="backup-paste" className="input" rows={4} placeholder="복사해 둔 백업 내용을 여기에 붙여넣으세요" value={pasteText} onChange={(e) => setPasteText(e.target.value)} />
            <button className="btn" disabled={!pasteText.trim()} onClick={() => readBackup(pasteText)}>이 내용 확인</button>
          </div>
        )}
        {pending && (
          <div className="confirm ok-box">
            <p>{fmtDate(pending.exportedAt.slice(0, 10))} 백업: {pc(pending)}</p>
            <button className="btn primary block" onClick={() => onRestore('merge')}>지금 데이터에 합치기</button>
            <ConfirmButton
              label="지금 데이터를 지우고 백업으로 바꾸기"
              question="지금 이 폰의 데이터를 모두 지우고 백업 내용으로 바꿀까요? 되돌릴 수 없어요."
              confirmLabel="바꾸기"
              onConfirm={() => onRestore('replace')}
            />
            <button className="link-btn" onClick={() => setPending(null)}>취소</button>
          </div>
        )}
        {backupMsg && <p className="ok">{backupMsg}</p>}
      </div>

      <div className="card">
        <h3>엑셀로 내보내기 (CSV)</h3>
        <div className="btn-col">
          <button className="btn" onClick={() => onCsv('customers')}>👥 고객 목록 내보내기</button>
          <button className="btn" onClick={() => onCsv('purchases')}>🧾 구매 기록 내보내기</button>
        </div>
        <p className="muted small">고객 정보에는 건강 관련 민감정보가 들어 있어요. 내보낸 파일은 다른 사람과 공유하지 마세요.</p>
      </div>

      <div className="card">
        <h3>고객 단계 기준</h3>
        <div className="grid2">
          <label className="field">
            <span>연락 없음 알림 (일)</span>
            <input id="set-nocontact" className="input" inputMode="numeric" value={noContact} onChange={(e) => setNoContact(e.target.value.replace(/[^0-9]/g, ''))} />
          </label>
          <label className="field">
            <span>휴면 고객 기준 (일)</span>
            <input id="set-dormant" className="input" inputMode="numeric" value={dormant} onChange={(e) => setDormant(e.target.value.replace(/[^0-9]/g, ''))} />
          </label>
        </div>
        <label className="check">
          <input type="checkbox" checked={settings?.autoStage ?? true} onChange={(e) => saveSettings({ autoStage: e.target.checked })} />
          <span>단계 자동 정리</span>
        </label>
        <ul className="muted small rules">
          <li>첫 구매 → 잠재 고객이 <b>신규 고객</b>으로</li>
          <li>두 번째 구매부터 → <b>단골 고객</b>으로 (휴면 고객이 다시 사도)</li>
          <li>마지막 구매 후 {dormant || 90}일 지남 → 신규·단골이 <b>휴면 고객</b>으로 (자동 정리를 켰을 때)</li>
        </ul>
        <button className="btn primary block" onClick={onSaveStage}>기준 저장</button>
        {stageMsg && <p className="ok">{stageMsg}</p>}
      </div>

      <InstallCard />

      <Link to="/templates" className="card list-item row-between">
        <b>💬 메시지 템플릿 관리</b>
        <span className="muted" aria-hidden="true">›</span>
      </Link>

      <div className="card">
        <h3>유사나 제품 목록</h3>
        <p className="small">유사나 코리아 쇼핑몰의 제품 {USANA_CATALOG.length}개를 한 번에 넣어요. 가격은 {USANA_CATALOG_DATE} 기준 멤버십 가격이에요.</p>
        <p className="muted small">기능성 문구와 1일 섭취량은 비어 있어요. 제품 라벨을 보고 채워 주세요. 1통 섭취 기간은 처음 구매를 기록할 때 물어봐요.</p>
        <button className="btn primary block" onClick={onImport}>유사나 제품 목록 넣기</button>
      </div>

      <div className="card">
        <h3>테스트</h3>
        <button className="btn block" onClick={onSeed}>테스트용 가짜 고객 5명 · 제품 3개 넣기</button>
        <ConfirmButton
          label="모든 데이터 지우기"
          question="이 폰에 저장된 모든 고객·제품·기록을 지울까요? 되돌릴 수 없어요."
          confirmLabel="모두 지우기"
          onConfirm={onClear}
        />
        {msg && <p className="ok">{msg}</p>}
      </div>
    </>
  );
}
