// ─────────────────────────────────────────────────────────────
// 저장소 계층: 앱의 모든 데이터 읽기/쓰기는 이 파일을 거친다.
// 나중에 Supabase 같은 클라우드로 옮길 때는 이 파일의 내부만 바꾸면 된다.
// (화면 코드는 db.ts나 Dexie를 직접 쓰지 않는다)
// ─────────────────────────────────────────────────────────────
import { db } from './db';
import { newId } from '../lib/id';
import { calcRunOutDate } from '../lib/calc';
import { addDays, today } from '../lib/date';
import { DEFAULT_TEMPLATES } from '../lib/templates';
import type {
  BaseRecord, NewRecord, Customer, Product, Purchase, ContactLog, Template, Task, TaskKind, ContactMethod,
} from '../types';

// ── 변경 알림: 데이터가 바뀌면 화면들이 다시 읽도록 알려 줌 ──
type Listener = () => void;
const listeners = new Set<Listener>();
export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify() {
  listeners.forEach((fn) => fn());
}

function stamp<T extends BaseRecord>(data: NewRecord<T>): T {
  const now = new Date().toISOString();
  return { ...(data as object), id: newId(), createdAt: now, updatedAt: now } as T;
}

// ── 고객 ──
export async function listCustomers(): Promise<Customer[]> {
  return db.customers.toArray();
}

export async function getCustomer(id: string): Promise<Customer | undefined> {
  return db.customers.get(id);
}

export async function addCustomer(data: NewRecord<Customer>): Promise<Customer> {
  const rec = stamp<Customer>(data);
  await db.customers.add(rec);
  notify();
  return rec;
}

export async function updateCustomer(id: string, changes: Partial<NewRecord<Customer>>): Promise<void> {
  await db.customers.update(id, { ...changes, updatedAt: new Date().toISOString() });
  notify();
}

/** 고객 요청 시 완전 삭제: 고객 + 그 고객의 구매·연락 기록까지 모두 지움 */
export async function deleteCustomerCompletely(id: string): Promise<void> {
  await db.transaction('rw', [db.customers, db.purchases, db.contacts, db.tasks], async () => {
    await db.tasks.where('customerId').equals(id).delete();
    await db.purchases.where('customerId').equals(id).delete();
    await db.contacts.where('customerId').equals(id).delete();
    await db.customers.delete(id);
  });
  notify();
}

// ── 제품 ──
export async function listProducts(): Promise<Product[]> {
  return db.products.toArray();
}

export async function addProduct(data: NewRecord<Product>): Promise<Product> {
  const rec = stamp<Product>(data);
  await db.products.add(rec);
  notify();
  return rec;
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return db.products.get(id);
}

export async function updateProduct(id: string, changes: Partial<NewRecord<Product>>): Promise<void> {
  await db.products.update(id, { ...changes, updatedAt: new Date().toISOString() });
  notify();
}

/** 제품 삭제. 이미 이 제품을 산 구매 기록은 남겨 둠 (이력은 지우지 않음) */
export async function deleteProduct(id: string): Promise<void> {
  await db.products.delete(id);
  notify();
}

/** 제품 목록 한꺼번에 넣기. 제품번호나 이름이 같은 제품이 이미 있으면 건너뜀 */
export async function importProducts(items: NewRecord<Product>[]): Promise<{ added: number; skipped: number }> {
  const existing = await db.products.toArray();
  const names = new Set(existing.map((p) => p.name.trim()));
  const nums = new Set(existing.map((p) => p.productNumber).filter(Boolean));
  const toAdd = items.filter((i) => !names.has(i.name.trim()) && !(i.productNumber && nums.has(i.productNumber)));
  const base = Date.now();
  await db.products.bulkAdd(toAdd.map((i, n) => {
    const at = new Date(base + n).toISOString();
    return { ...i, id: newId(), createdAt: at, updatedAt: at };
  }));
  notify();
  return { added: toAdd.length, skipped: items.length - toAdd.length };
}

export async function countPurchasesOfProduct(productId: string): Promise<number> {
  return db.purchases.where('productId').equals(productId).count();
}

// ── 구매 ──
export type NewPurchase = Omit<NewRecord<Purchase>, 'runOutDate'>;

/**
 * 구매 기록 저장. 소진 예정일은 제품의 1통 섭취 기간으로 자동 계산.
 * 연락 일정도 자동으로 만든다:
 *  - 그 고객의 첫 구매면: D+1 감사, D+7 섭취 확인, D+45 후기·정기 주문
 *  - 모든 구매: 소진 7일 전 재구매 안내
 * 잠재 고객이 처음 구매하면 신규 고객으로 바꿔 줌.
 */
export async function addPurchase(data: NewPurchase): Promise<Purchase> {
  const product = await db.products.get(data.productId);
  if (!product) throw new Error('제품을 찾을 수 없어요.');
  const rec = stamp<Purchase>({
    ...data,
    runOutDate: calcRunOutDate(data.purchaseDate, product.daysPerUnit, data.quantity, data.people),
  });
  await db.transaction('rw', [db.purchases, db.customers, db.tasks], async () => {
    const isFirst = (await db.purchases.where('customerId').equals(data.customerId).count()) === 0;
    await db.purchases.add(rec);

    const plan: { kind: TaskKind; due: string }[] = [];
    if (isFirst) {
      plan.push({ kind: 'd1', due: addDays(rec.purchaseDate, 1) });
      plan.push({ kind: 'd7', due: addDays(rec.purchaseDate, 7) });
      plan.push({ kind: 'd45', due: addDays(rec.purchaseDate, 45) });
    }
    const refill = addDays(rec.runOutDate, -7);
    plan.push({ kind: 'refill', due: refill > rec.purchaseDate ? refill : addDays(rec.purchaseDate, 1) });
    // 과거 날짜로 구매를 입력한 경우, 이미 지난 일정은 만들지 않음
    const t = today();
    await db.tasks.bulkAdd(
      plan.filter((x) => x.due >= t).map((x) => stamp<Task>({
        customerId: rec.customerId, kind: x.kind, dueDate: x.due,
        purchaseId: rec.id, note: product.name, done: false,
      })),
    );

    const c = await db.customers.get(data.customerId);
    if (c && c.stage === 'prospect') {
      await db.customers.update(c.id, { stage: 'new', updatedAt: new Date().toISOString() });
    } else if (c && !isFirst && (c.stage === 'new' || c.stage === 'dormant')) {
      // 두 번째 구매부터는 단골 고객 (휴면 고객이 다시 사도 단골로)
      await db.customers.update(c.id, { stage: 'regular', updatedAt: new Date().toISOString() });
    }
  });
  notify();
  return rec;
}

/** 구매 삭제. 그 구매로 생긴 아직 안 한 연락 일정도 함께 지움 */
export async function deletePurchase(id: string): Promise<void> {
  await db.transaction('rw', db.purchases, db.tasks, async () => {
    await db.tasks.where('purchaseId').equals(id).filter((t) => !t.done).delete();
    await db.purchases.delete(id);
  });
  notify();
}

export async function listPurchasesByCustomer(customerId: string): Promise<Purchase[]> {
  const rows = await db.purchases.where('customerId').equals(customerId).toArray();
  return rows.sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
}

// ── 연락 기록 ──
export async function listContactsByCustomer(customerId: string): Promise<ContactLog[]> {
  const rows = await db.contacts.where('customerId').equals(customerId).toArray();
  return rows.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export async function listAllContacts(): Promise<ContactLog[]> {
  return db.contacts.toArray();
}

export async function deleteContact(id: string): Promise<void> {
  await db.contacts.delete(id);
  notify();
}

// ── 연락 할 일 ──
export async function listTasks(): Promise<Task[]> {
  return db.tasks.toArray();
}

export async function listTasksByCustomer(customerId: string): Promise<Task[]> {
  const rows = await db.tasks.where('customerId').equals(customerId).toArray();
  return rows.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

/** 연락하지 않고 할 일만 넘기기 */
export async function skipTask(id: string): Promise<void> {
  const now = new Date().toISOString();
  await db.tasks.update(id, { done: true, doneAt: now, updatedAt: now });
  notify();
}

export interface RecordContactInput {
  customerId: string;
  date: string;
  method: ContactMethod;
  content: string;
  /** undefined: 그대로 / null: 지우기 / 날짜: 새 다음 연락일 */
  nextContactDate?: string | null;
  /** 저장된 할 일을 완료 처리 */
  taskId?: string;
  /** 저장되지 않은 할 일(생일·미연락·직접 정한 날)을 완료로 남김 */
  virtualTask?: { kind: TaskKind; dueDate: string; note?: string };
}

/** 연락 기록 남기기 + 할 일 완료 + 다음 연락일 바꾸기를 한 번에 */
export async function recordContact(input: RecordContactInput): Promise<ContactLog> {
  const contact = stamp<ContactLog>({
    customerId: input.customerId, date: input.date, method: input.method,
    content: input.content, taskId: input.taskId,
  });
  const now = new Date().toISOString();
  await db.transaction('rw', [db.contacts, db.tasks, db.customers], async () => {
    if (input.virtualTask) {
      const t = stamp<Task>({
        customerId: input.customerId, ...input.virtualTask,
        done: true, doneAt: now, contactId: contact.id,
      });
      await db.tasks.add(t);
      contact.taskId = t.id;
    }
    await db.contacts.add(contact);
    if (input.taskId) {
      await db.tasks.update(input.taskId, { done: true, doneAt: now, contactId: contact.id, updatedAt: now });
    }
    if (input.nextContactDate !== undefined) {
      await db.customers.update(input.customerId, { nextContactDate: input.nextContactDate ?? undefined, updatedAt: now });
    }
  });
  notify();
  return contact;
}

// ── 템플릿 ──
export async function listTemplates(): Promise<Template[]> {
  return db.templates.orderBy('createdAt').toArray().catch(() => db.templates.toArray());
}

export async function getTemplate(id: string): Promise<Template | undefined> {
  return db.templates.get(id);
}

export async function addTemplate(data: NewRecord<Template>): Promise<Template> {
  const rec = stamp<Template>(data);
  await db.templates.add(rec);
  notify();
  return rec;
}

export async function updateTemplate(id: string, changes: Partial<NewRecord<Template>>): Promise<void> {
  await db.templates.update(id, { ...changes, updatedAt: new Date().toISOString() });
  notify();
}

export async function deleteTemplate(id: string): Promise<void> {
  await db.templates.delete(id);
  notify();
}

/** 처음 실행할 때 기본 템플릿 넣기 (한 번만. 지운 템플릿이 다시 생기지 않게 표시를 남김) */
export async function ensureDefaultTemplates(): Promise<void> {
  const done = await db.settings.get('templatesSeeded');
  if (done) return;
  await db.transaction('rw', db.templates, db.settings, async () => {
    if ((await db.templates.count()) === 0) {
      // 순서를 지키려고 생성 시각을 1밀리초씩 다르게
      const base = Date.now();
      await db.templates.bulkAdd(DEFAULT_TEMPLATES.map((t, i) => {
        const at = new Date(base + i).toISOString();
        return { ...t, id: newId(), createdAt: at, updatedAt: at };
      }));
    }
    await db.settings.put({ key: 'templatesSeeded', value: true });
  });
  notify();
}

// ── 앱 설정 ──
export interface AppSettings {
  noContactDays: number; // 이 일수 이상 연락 없으면 오늘 할 일에 표시
  dormantDays: number; // 마지막 구매 후 이 일수가 지나면 휴면 고객
  autoStage: boolean; // 단계 자동 정리
  lastBackupAt?: string; // 마지막 백업 시각 (ISO)
}
export const DEFAULT_SETTINGS: AppSettings = { noContactDays: 30, dormantDays: 90, autoStage: true };

export async function getSettings(): Promise<AppSettings> {
  const row = await db.settings.get('app');
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<AppSettings>) ?? {}) };
}

export async function saveSettings(changes: Partial<AppSettings>): Promise<void> {
  const cur = await getSettings();
  await db.settings.put({ key: 'app', value: { ...cur, ...changes } });
  notify();
}

/**
 * 단계 자동 정리 (설정에서 끌 수 있음)
 *  - 신규·단골 고객: 마지막 구매 후 휴면 기준일이 지나면 → 휴면 고객
 * 잠재 고객·사업 파트너는 건드리지 않음. 바뀐 고객 수를 돌려줌.
 */
export async function applyAutoStages(): Promise<number> {
  const s = await getSettings();
  if (!s.autoStage) return 0;
  const limit = addDays(today(), -s.dormantDays);
  const [customers, purchases] = await Promise.all([db.customers.toArray(), db.purchases.toArray()]);
  const last = new Map<string, string>();
  for (const p of purchases) if ((last.get(p.customerId) ?? '') < p.purchaseDate) last.set(p.customerId, p.purchaseDate);
  const now = new Date().toISOString();
  let changed = 0;
  for (const c of customers) {
    const l = last.get(c.id);
    if ((c.stage === 'new' || c.stage === 'regular') && l && l < limit) {
      await db.customers.update(c.id, { stage: 'dormant', updatedAt: now });
      changed++;
    }
  }
  if (changed) notify();
  return changed;
}

// ── 백업 ──
const BACKUP_TABLES = ['customers', 'products', 'purchases', 'contacts', 'templates', 'tasks'] as const;
type BackupTable = (typeof BACKUP_TABLES)[number];
export interface BackupFile {
  app: 'usana-crm';
  version: 1;
  exportedAt: string;
  data: Record<BackupTable, unknown[]>;
}

/** 모든 데이터를 백업 파일 내용으로 */
export async function exportBackup(): Promise<BackupFile> {
  const data = {} as Record<BackupTable, unknown[]>;
  for (const t of BACKUP_TABLES) data[t] = await db.table(t).toArray();
  return { app: 'usana-crm', version: 1, exportedAt: new Date().toISOString(), data };
}

export async function markBackedUp(): Promise<void> {
  await saveSettings({ lastBackupAt: new Date().toISOString() });
}

/** 백업 파일 글자를 읽어서 확인 (잘못된 파일이면 오류) */
export function parseBackup(text: string): BackupFile {
  let obj: unknown;
  try { obj = JSON.parse(text); } catch { throw new Error('백업 파일 형식이 아니에요.'); }
  const b = obj as BackupFile;
  if (!b || b.app !== 'usana-crm' || !b.data) throw new Error('이 앱의 백업 파일이 아니에요.');
  for (const t of BACKUP_TABLES) {
    const rows = b.data[t] ?? [];
    if (!Array.isArray(rows)) throw new Error('백업 파일이 손상됐어요.');
    if (rows.some((r) => !r || typeof (r as { id?: unknown }).id !== 'string')) throw new Error('백업 파일이 손상됐어요.');
    b.data[t] = rows;
  }
  return b;
}

/**
 * 백업 불러오기
 *  - merge: 지금 데이터는 두고, 백업의 항목을 더함 (같은 항목은 백업 내용으로 바뀜)
 *  - replace: 지금 데이터를 모두 지우고 백업으로 바꿈
 */
export async function restoreBackup(b: BackupFile, mode: 'merge' | 'replace'): Promise<void> {
  const tables = BACKUP_TABLES.map((t) => db.table(t));
  await db.transaction('rw', tables, async () => {
    for (const t of BACKUP_TABLES) {
      if (mode === 'replace') await db.table(t).clear();
      await db.table(t).bulkPut(b.data[t]);
    }
  });
  await db.settings.put({ key: 'templatesSeeded', value: true });
  notify();
}

export async function listAllPurchases(): Promise<Purchase[]> {
  return db.purchases.toArray();
}

// ── 전체 ──
export async function countAll() {
  const [customers, products, purchases, contacts] = await Promise.all([
    db.customers.count(), db.products.count(), db.purchases.count(), db.contacts.count(),
  ]);
  return { customers, products, purchases, contacts };
}

/** 모든 데이터 지우기 (테스트용) */
export async function clearAll(): Promise<void> {
  await db.transaction('rw', [db.customers, db.products, db.purchases, db.contacts, db.templates, db.tasks], async () => {
    await Promise.all([
      db.customers.clear(), db.products.clear(), db.purchases.clear(),
      db.contacts.clear(), db.templates.clear(), db.tasks.clear(),
    ]);
  });
  // 템플릿은 기본 템플릿으로 되돌림
  await db.settings.delete('templatesSeeded');
  await ensureDefaultTemplates();
  notify();
}
