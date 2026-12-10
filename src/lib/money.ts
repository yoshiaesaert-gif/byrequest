import { cache } from "react";

/* Everything is stored and charged in euro. People who live in the United States see every amount in dollars,
   rounded to whole dollars, at the latest ECB rate (refreshed by the server once a day). The browser learns the
   currency and the rate through a cookie, so server and client show the same number. */
export const CUR_COOKIE = "brq_cur";
export type Cur = { code: "EUR" | "USD"; rate: number };
export const EUR: Cur = { code: "EUR", rate: 1 };
/* Which currency a person sees: dollars for the United States. A rate the browser already has is kept while it is
   within 1% of today's, so the page does not have to reload for every small move. */
export function resolveCur(country: string | null | undefined, cookie: string | null | undefined): Cur {
  const want = curFor(country), have = parseCur(cookie);
  if (want.code === "USD" && have?.code === "USD" && Math.abs(have.rate - want.rate) / want.rate < 0.01) return have;
  return want;
}
const g = globalThis as unknown as { __brqUsd?: number };
export const usdRate = () => g.__brqUsd ?? 1.09;
export function setUsdRate(r: number) { if (r > 0.5 && r < 3) g.__brqUsd = r; }
export const curFor = (country?: string | null): Cur => (country === "US" ? { code: "USD", rate: usdRate() } : EUR);
export const curCookie = (c: Cur) => (c.code === "USD" ? `USD:${c.rate.toFixed(4)}` : "EUR");
export function parseCur(v?: string | null): Cur | null {
  if (v === "EUR") return EUR;
  const r = Number(v?.match(/^USD:(\d+(?:\.\d+)?)$/)?.[1]);
  return r > 0.5 && r < 3 ? { code: "USD", rate: r } : null;
}

const box = cache(() => ({ cur: null as Cur | null }));
export function setRequestCur(c: Cur | null) { try { box().cur = c; } catch { /* outside a request */ } }
/* Set by <CurSync> while the app renders, so components drawn in the browser use the account's currency too. */
let shown: Cur | null = null;
export function setShownCur(c: Cur | null) { shown = c; }
export function currentCur(): Cur {
  if (typeof window !== "undefined") return shown ?? parseCur(decodeURIComponent(document.cookie.match(/(?:^|; )brq_cur=([^;]+)/)?.[1] ?? "")) ?? EUR;
  try { return box().cur ?? shown ?? EUR; } catch { return shown ?? EUR; }
}

export const sym = () => (currentCur().code === "USD" ? "$" : "€");
/* Whole euros to whole local units (dollars or euros), and back. */
export const toLocal = (eurUnits: number) => { const c = currentCur(); return c.code === "USD" ? Math.round(eurUnits * c.rate) : eurUnits; };
export const fromLocal = (units: number) => { const c = currentCur(); return c.code === "USD" ? Math.max(1, Math.round(units / c.rate)) : units; };
/* Cents in euro to a price on screen: whole units, or with cents when asked (euro only; dollars are always whole). */
export function money(cents: number, cents2 = false): string {
  const c = currentCur();
  if (c.code === "USD") return "$" + Math.round((cents * c.rate) / 100).toLocaleString("en-US");
  return cents2 ? "€" + (cents / 100).toFixed(2) : "€" + Math.round(cents / 100).toLocaleString("en-IE");
}
/* Text that already holds euro amounts (inbox messages written earlier): every €123 or €12.50 becomes the local price. */
export const localizeText = (s: string) => (currentCur().code === "USD" ? s.replace(/€\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/g, (_, n: string) => money(Math.round(Number(n.replace(/,/g, "")) * 100))) : s);
