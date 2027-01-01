import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/ui';
import ConfirmButton from '../components/ConfirmButton';
import { useQuery } from '../data/useQuery';
import { clearAll, countAll, importProducts } from '../data/repo';
import { USANA_CATALOG, USANA_CATALOG_DATE } from '../data/usanaCatalog';
import { addSampleData } from '../data/seed';

export default function Settings() {
  const counts = useQuery(countAll, []);
  const [msg, setMsg] = useState('');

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

  return (
    <>
      <Header title="설정" />

      <div className="card">
        <h3>저장된 데이터</h3>
        {counts && (
          <p>고객 {counts.customers}명 · 제품 {counts.products}개 · 구매 {counts.purchases}건 · 연락 {counts.contacts}건</p>
        )}
        <p className="muted small">데이터는 이 폰(브라우저) 안에만 저장돼요.</p>
      </div>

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

      <p className="hint">백업·불러오기, 엑셀 내보내기, 단계 기준일 조정은 다음 단계에서 추가돼요.</p>
    </>
  );
}
