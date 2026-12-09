import {
  useId,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import { categories } from "../lib/catalog";
import type { Filters } from "../types/product";
import { Icon } from "./Controls";
export const initialFilters: Filters = {
  group: "020000",
  bank: "",
  term: 12,
  minBaseRate: "",
  minMaxRate: "",
  minExpectedRate: "",
  productNameQuery: "",
  productType: "",
  conditionCategory: [],
};
const minimums = [
  ["minExpectedRate", "현실금리"],
  ["minBaseRate", "기본금리"],
  ["minMaxRate", "최고금리"],
] as const;
function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: number | string;
  onChange: (s: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="fg">
      <label className="title" htmlFor={id}>
        {label}
      </label>
      <div className="select">
        <select
          className="control"
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {children}
        </select>
        <Icon name="down" />
      </div>
    </div>
  );
}
export function FilterPanel({
  filters: f,
  setFilters: set,
  banks,
  terms,
  reset,
}: {
  filters: Filters;
  setFilters: Dispatch<SetStateAction<Filters>>;
  banks: string[];
  terms: number[];
  reset: () => void;
}) {
  const searchId = useId();
  const count =
    minimums.filter(([k]) => f[k]).length + f.conditionCategory.length;
  function change<K extends keyof Filters>(k: K, v: Filters[K]) {
    set((prev) => ({ ...prev, [k]: v }));
  }
  return (
    <>
      <div className="filterheading">
        <h2>
          <Icon name="sliders" />
          검색 조건
        </h2>
        <button className="reset" onClick={reset}>
          <Icon name="reset" />
          초기화
        </button>
      </div>
      <div className="filterbody">
        <div className="fg">
          <label className="title" htmlFor={searchId}>
            상품명 검색
          </label>
          <div className="search">
            <Icon name="search" />
            <input
              type="search"
              id={searchId}
              className="control"
              placeholder="상품명 입력"
              value={f.productNameQuery}
              onChange={(e) => change("productNameQuery", e.target.value)}
            />
          </div>
        </div>
        <div className="fg">
          <span className="fieldtitle">금융권역</span>
          <div className="seg" role="group" aria-label="금융권역">
            {[
              ["", "전체"],
              ["020000", "은행"],
              ["030300", "저축은행"],
            ].map(([v, t]) => (
              <button
                key={v}
                aria-pressed={v === f.group}
                onClick={() => set((p) => ({ ...p, group: v, bank: "" }))}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <SelectField
          label="금융사"
          value={f.bank}
          onChange={(v) => change("bank", v)}
        >
          <option value="">전체 금융사</option>
          {banks.map((b) => (
            <option key={b} value={b}>
              {b.replace(/^주식회사\s*/, "")}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="가입기간"
          value={f.term}
          onChange={(v) => change("term", v ? Number(v) : "")}
        >
          <option value="">전체 기간</option>
          {terms.map((t) => (
            <option key={t} value={t}>
              {t}개월
            </option>
          ))}
        </SelectField>
        <details className="advanced">
          <summary>
            금리·우대조건 필터 {count > 0 && `(${count})`}
            <Icon name="down" />
          </summary>
          {minimums.map(([k, t]) => (
            <SelectField
              key={k}
              label={t + " 하한"}
              value={f[k]}
              onChange={(v) => change(k, v)}
            >
              <option value="">전체</option>
              {Array.from({ length: 61 }, (_, i) => (
                <option key={i} value={i / 2}>
                  {i / 2}% 이상
                </option>
              ))}
            </SelectField>
          ))}
          <div className="fg">
            <span className="fieldtitle">우대조건 (하나 이상 포함)</span>
            <div className="checks">
              {Object.entries(categories).map(([k, t]) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={f.conditionCategory.includes(k)}
                    onChange={(e) =>
                      change(
                        "conditionCategory",
                        e.target.checked
                          ? [...f.conditionCategory, k]
                          : f.conditionCategory.filter((c) => c !== k),
                      )
                    }
                  />
                  {t}
                </label>
              ))}
            </div>
          </div>
        </details>
      </div>
    </>
  );
}
