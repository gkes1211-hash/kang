import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ContactSheet from '../components/ContactSheet';
import { taskTitle } from '../lib/todo';
import ConfirmButton from '../components/ConfirmButton';
import { Header, StageBadge, digits } from '../components/ui';
import { useQuery } from '../data/useQuery';
import { deleteContact, deleteCustomerCompletely, deletePurchase, getCustomer, listContactsByCustomer, listProducts, listPurchasesByCustomer, listTasksByCustomer } from '../data/repo';
import { won } from '../lib/calc';
import type { Purchase } from '../types';
import { CONTACT_METHODS } from '../types';
import { addDays, fmtDate, relativeLabel, today } from '../lib/date';

export default function CustomerDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const c = useQuery(() => getCustomer(id).then((x) => x ?? null), [id]);
  const purchases = useQuery(() => listPurchasesByCustomer(id), [id]);
  const contacts = useQuery(() => listContactsByCustomer(id), [id]);
  const products = useQuery(listProducts, []);
  const tasks = useQuery(() => listTasksByCustomer(id), [id]);
  const [sheet, setSheet] = useState(false);
  const productName = (pid: string) => products?.find((p) => p.id === pid)?.name ?? '삭제된 제품';

  if (c === undefined) return null;
  if (c === null)
    return (
      <>
        <Header title="고객" back />
        <div className="empty">고객을 찾을 수 없어요.</div>
      </>
    );

  async function onDelete() {
    if (!c) return;
    await deleteCustomerCompletely(c.id);
    nav('/customers', { replace: true });
  }

  const methodLabel = CONTACT_METHODS.find((m) => m.value === c.preferredMethod)?.label;
  const late = c.nextContactDate && c.nextContactDate < today();
  const pending = (tasks ?? []).filter((t) => !t.done);

  return (
    <>
      <Header title={c.name} back right={<Link className="btn small-btn" to={`/customers/${c.id}/edit`}>수정</Link>} />

      {(c.takingMedication || c.pregnantOrNursing) && (
        <div className="alert">
          ⚠️ {[c.takingMedication && '약 복용 중', c.pregnantOrNursing && '임신·수유 중'].filter(Boolean).join(', ')}인 고객이에요.
          제품을 안내하기 전에 <b>의사·약사와 상담</b>하시도록 권해 주세요.
        </div>
      )}

      <div className="card">
        <div className="row-between">
          <StageBadge stage={c.stage} />
          {c.subscription && <span className="badge">정기 주문</span>}
        </div>
        <a className="phone" href={`tel:${digits(c.phone)}`}>{c.phone}</a>
        <div className="btn-row">
          <a className="btn" href={`tel:${digits(c.phone)}`}>📞 전화</a>
          <Link className="btn" to={`/customers/${c.id}/message`}>💬 메시지</Link>
        </div>
      </div>

      <div className="card">
        <h3>다음 연락일</h3>
        <p className={'big ' + (late ? 'late' : '')}>
          {c.nextContactDate ? `${fmtDate(c.nextContactDate)} (${relativeLabel(c.nextContactDate)})` : '정해지지 않음'}
        </p>
        {pending.length > 0 && (
          <>
            <h3 className="sub-h">자동 연락 일정</h3>
            {pending.map((t) => (
              <div key={t.id} className={'sched small' + (t.dueDate < today() ? ' late' : '')}>
                <span className="sched-date">{fmtDate(t.dueDate)}</span>
                <span>{taskTitle(t.kind, t.note)}</span>
              </div>
            ))}
          </>
        )}
        <button className="btn primary block" onClick={() => setSheet(true)}>+ 연락 기록</button>
      </div>

      <div className="card">
        <h3>기본 정보</h3>
        <dl className="info">
          <dt>아이디</dt><dd className="break">{c.memberId || '-'}</dd>
          <dt>가입일</dt><dd>{fmtDate(c.joinDate) || '-'}</dd>
          <dt>생일</dt><dd>{fmtDate(c.birthday) || '-'}</dd>
          <dt>알게 된 경로</dt><dd>{c.referrer || '-'}</dd>
          <dt>선호 연락</dt><dd>{[methodLabel, c.preferredTime].filter(Boolean).join(' · ') || '-'}</dd>
          <dt>메모</dt><dd className="pre">{c.memo || '-'}</dd>
        </dl>
      </div>

      <div className="card">
        <h3>건강 정보 동의</h3>
        {c.consent ? (
          <>
            <p>✅ 동의함 {c.consentDate && <span className="muted">({fmtDate(c.consentDate)})</span>}</p>
            <div className="chips">
              {c.interestTags.length === 0 && <span className="muted">관심사 태그 없음</span>}
              {c.interestTags.map((t) => <span key={t} className="chip on static">{t}</span>)}
            </div>
            <Link className="btn block" to={`/customers/${c.id}/match`}>관심사 맞는 제품 보기</Link>
          </>
        ) : (
          <p className="muted">🔒 동의 전이라 관심사를 저장하지 않아요.</p>
        )}
      </div>

      <div className="card">
        <div className="row-between">
          <h3>구매 이력</h3>
          <Link className="btn primary small-btn" to={`/customers/${c.id}/purchase`}>+ 구매 추가</Link>
        </div>
        {purchases?.length === 0 && <p className="muted">구매 기록이 없어요.</p>}
        {purchases?.map((p) => <PurchaseRow key={p.id} p={p} name={productName(p.productId)} />)}
      </div>

      <div className="card">
        <h3>연락 기록</h3>
        {contacts?.length === 0 && <p className="muted">연락 기록이 없어요. 통화·카톡 후 [+ 연락 기록]으로 바로 남겨 주세요.</p>}
        {contacts?.map((x) => (
          <div key={x.id} className="log">
            <div className="row-between">
              <b className="small">{fmtDate(x.date)} · {CONTACT_METHODS.find((m) => m.value === x.method)?.label}</b>
            </div>
            <div className="pre">{x.content}</div>
            <details className="more">
              <summary>이 기록 지우기</summary>
              <ConfirmButton label="지우기" question="이 연락 기록을 지울까요?" confirmLabel="지우기" onConfirm={() => deleteContact(x.id)} />
            </details>
          </div>
        ))}
      </div>

      {sheet && <ContactSheet customer={c} onClose={() => setSheet(false)} />}

      <ConfirmButton
        label="이 고객 정보 완전히 삭제"
        question={`${c.name} 님의 정보를 완전히 삭제할까요?\n구매 기록과 연락 기록도 함께 지워지고, 되돌릴 수 없어요.`}
        confirmLabel="완전히 삭제"
        onConfirm={onDelete}
      />
    </>
  );
}

function PurchaseRow({ p, name }: { p: Purchase; name: string }) {
  const t = today();
  const soon = p.runOutDate >= t && p.runOutDate <= addDays(t, 7);
  const done = p.runOutDate < t;
  return (
    <div className="purchase">
      <div className="row-between">
        <b>{name}</b>
        <span className="muted small">{fmtDate(p.purchaseDate)}</span>
      </div>
      <div className="muted small">
        {p.quantity}통{p.people > 1 ? ` · ${p.people}명 섭취` : ''}{p.amount ? ` · ${won(p.amount)}` : ''}
      </div>
      <div className={'small ' + (soon ? 'warn' : done ? 'muted' : '')}>
        소진 예정 {fmtDate(p.runOutDate)} ({done ? '소진됨' : relativeLabel(p.runOutDate)})
      </div>
      <details className="more">
        <summary>이 구매 기록 지우기</summary>
        <ConfirmButton label="지우기" question="이 구매 기록을 지울까요?" confirmLabel="지우기" onConfirm={() => deletePurchase(p.id)} />
      </details>
    </div>
  );
}
