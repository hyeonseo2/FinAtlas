import type { ReactNode } from "react";
import {
  bankLabel,
  clearConditions,
  productType,
  type Catalog,
  type Option,
} from "../lib/catalog";
import { difficultyLabel, toDisplayDifficulty } from "../lib/difficulty";
import { fmtRate, fmtMoney } from "../lib/format";
export function CompareDrawer({
  rows,
  catalog,
  payment,
  remove,
  open,
  close,
}: {
  rows: Option[];
  catalog: Catalog | null;
  payment: number;
  remove: (id: string) => void;
  open: (id: string) => void;
  close: () => void;
}) {
  if (!rows.length)
    return (
      <div className="empty">
        <strong>비교할 상품을 선택하세요.</strong>
        <p>상품 목록에서 최대 4개 옵션을 담을 수 있어요.</p>
        <button className="primary" onClick={close}>
          상품 탐색하기
        </button>
      </div>
    );
  const fields: [string, (r: Option) => ReactNode][] = [
    [
      "가입 옵션",
      (r) =>
        productType(r.product) +
        " · " +
        r.save_term_months +
        "개월 · " +
        r.rate_type,
    ],
    ["현실금리", (r) => fmtRate(r.expected_rate)],
    ["기본금리", (r) => fmtRate(r.base_rate)],
    ["최고금리", (r) => fmtRate(r.max_rate)],
    [
      "조건 난이도",
      (r) => difficultyLabel(toDisplayDifficulty(r.difficulty_score)),
    ],
    [
      "분류된 우대조건",
      (r) =>
        clearConditions(catalog?.conditions[r.product_id] ?? []).length + "개",
    ],
    ["세전 예상이자", (r) => fmtMoney(r.estimated_interest_before_tax)],
    ["만기 예상액", (r) => fmtMoney(r.estimated_maturity_amount)],
    [
      "선택 관리",
      (r) => (
        <button className="linkish" onClick={() => remove(r.option_id)}>
          제외
        </button>
      ),
    ],
  ];
  return (
    <>
      <p className="secondary">
        납입금 {fmtMoney(payment)} 기준 · 예금 일시납 / 적금 월납
      </p>
      <div className="cmpwrap">
        <table className="cmptable">
          <thead>
            <tr>
              <th scope="col" className="ctitle">
                비교 항목
              </th>
              {rows.map((r) => (
                <th scope="col" key={r.option_id}>
                  <span className="secondary">{bankLabel(r.product)}</span>
                  <button className="linkish" onClick={() => open(r.option_id)}>
                    {r.product.product_name}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map(([name, fn]) => (
              <tr key={name} className={name === "현실금리" ? "rate-row" : ""}>
                <th className="ctitle" scope="row">
                  {name}
                </th>
                {rows.map((r) => (
                  <td key={r.option_id}>{fn(r)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
