import { useEffect, useState } from "react";
import type {
  BonusCondition,
  ProductMeta,
  RankedOption,
} from "../types/product";
import { getProductGroupCode } from "./filters";
import { expectedInterestByProductType, maturityAmount } from "./calc";

export const categories: Record<string, string> = {
  marketing_agree: "마케팅 동의",
  app_signup: "앱/비대면 가입",
  auto_transfer: "자동이체",
  salary_transfer: "급여이체",
  first_customer: "첫거래/신규",
  card_spending: "카드 실적",
  pension_transfer: "연금이체",
  bundle_product: "동시보유",
  event_participation: "이벤트",
};
export type Option = RankedOption & { product: ProductMeta };
type Metadata = {
  last_success_at: string;
  normalized_product_count: number;
  normalized_option_count: number;
};
export interface Catalog {
  metadata: Metadata;
  products: Record<string, ProductMeta>;
  options: Option[];
  conditions: Record<string, BonusCondition[]>;
  categoryIndex: Record<string, string[]>;
}
async function readJson<T>(file: string, signal: AbortSignal): Promise<T> {
  const r = await fetch(`${import.meta.env.BASE_URL}data/${file}.json`, {
    signal,
    cache: "no-cache",
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} · ${file}`);
  return r.json() as Promise<T>;
}
async function loadCatalog(signal: AbortSignal): Promise<Catalog> {
  const [metadata, items, rows, conditions, bankNames] = await Promise.all([
    readJson<Metadata>("metadata", signal),
    readJson<ProductMeta[]>("products", signal),
    readJson<RankedOption[]>("options_500000", signal),
    readJson<BonusCondition[]>("bonus_conditions", signal),
    readJson<Record<string, string>>("bank_name_map", signal),
  ]);
  const products: Record<string, ProductMeta> = {};
  for (const product of items) {
    products[product.product_id] = {
      ...product,
      company_name:
        product.company_name?.trim() ||
        bankNames[product.company_code] ||
        `은행코드 ${product.company_code}`,
      fin_group_code: getProductGroupCode(product, bankNames),
    };
  }
  const seen = new Set<string>();
  const options: Option[] = [];
  for (const row of rows) {
    const product = products[row.product_id];
    if (product && !seen.has(row.option_id)) {
      seen.add(row.option_id);
      options.push({ ...row, product });
    }
  }
  const grouped: Catalog["conditions"] = {};
  const categoryIndex: Catalog["categoryIndex"] = {};
  for (const c of conditions) {
    (grouped[c.product_id] ??= []).push(c);
    (categoryIndex[c.product_id] ??= []).push(c.condition_category);
  }
  return { metadata, products, options, conditions: grouped, categoryIndex };
}
export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    loadCatalog(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setCatalog(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [attempt]);
  return { catalog, error, retry: () => setAttempt((v) => v + 1) };
}
export function amounts(row: Option, payment: number) {
  const interest = expectedInterestByProductType(
    payment,
    row.expected_rate,
    row.save_term_months,
    row.product.product_type,
  );
  return {
    interest,
    maturity: maturityAmount(
      payment,
      row.save_term_months,
      interest,
      row.product.product_type,
    ),
  };
}
export const productType = (p: ProductMeta) =>
  p.product_type === "deposit" ? "예금" : "적금";
export const bankLabel = (p: ProductMeta) =>
  p.company_name.replace(/^주식회사\s*|\s*주식회사$/g, "");
export const clearConditions = (list: BonusCondition[]) =>
  list.filter(
    (c) =>
      !c.is_uncertain_parse &&
      c.condition_category !== "unclear" &&
      c.condition_category !== "bonus_rate_notice",
  );
