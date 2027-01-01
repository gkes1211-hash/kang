// 파일 저장·CSV 도우미
import type { Customer, Product, Purchase } from '../types';
import { stageLabel, CONTACT_METHODS } from '../types';
import { fmtDate } from './date';

/** 파일로 저장 (폰에서는 '다운로드' 폴더에 저장됨). 막힌 환경이면 false */
export function downloadFile(name: string, text: string, type: string): boolean {
  try {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  } catch {
    return false;
  }
}

const cell = (v: unknown) => {
  const s = v === undefined || v === null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** 엑셀에서 한글이 깨지지 않게 BOM을 붙인 CSV */
function toCsv(header: string[], rows: unknown[][]): string {
  return '\uFEFF' + [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}

const yn = (b: boolean) => (b ? '예' : '아니오');

export function customersCsv(list: Customer[]): string {
  return toCsv(
    ['이름', '연락처', '아이디', '가입일', '생일', '단계', '관심사', '알게 된 경로', '선호 연락', '선호 시간', '정기 주문', '건강정보 동의', '동의일', '약 복용', '임신·수유', '다음 연락일', '메모', '등록일'],
    list.map((c) => [
      c.name, c.phone, c.memberId, fmtDate(c.joinDate), fmtDate(c.birthday), stageLabel(c.stage), c.interestTags.join(' / '),
      c.referrer, CONTACT_METHODS.find((m) => m.value === c.preferredMethod)?.label, c.preferredTime, yn(c.subscription),
      yn(c.consent), fmtDate(c.consentDate), yn(c.takingMedication), yn(c.pregnantOrNursing), fmtDate(c.nextContactDate),
      c.memo, fmtDate(c.createdAt.slice(0, 10)),
    ]),
  );
}

export function purchasesCsv(list: Purchase[], customers: Customer[], products: Product[]): string {
  const cn = new Map(customers.map((c) => [c.id, c.name]));
  const pm = new Map(products.map((p) => [p.id, p]));
  const sorted = [...list].sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  return toCsv(
    ['구매일', '고객', '제품번호', '제품', '수량', '섭취 인원', '금액', '실적점수', '소진 예정일'],
    sorted.map((p) => {
      const prod = pm.get(p.productId);
      return [fmtDate(p.purchaseDate), cn.get(p.customerId) ?? '(삭제된 고객)', prod?.productNumber, prod?.name ?? '(삭제된 제품)',
        p.quantity, p.people, p.amount, prod?.points ? prod.points * p.quantity : '', fmtDate(p.runOutDate)];
    }),
  );
}
