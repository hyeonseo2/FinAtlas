import {
  bankLabel,
  categories,
  clearConditions,
  productType,
  type Catalog,
  type Option,
} from "../lib/catalog";
import { fmtMoney, fmtRate } from "../lib/format";
import { difficultyLabel, toDisplayDifficulty } from "../lib/difficulty";
import { Icon, AmountInput } from "../components/Controls";
export function DetailPage({
  row,
  variants,
  catalog,
  payment,
  updatePayment,
  open,
  selected,
  toggle,
}: {
  row: Option;
  variants: Option[];
  catalog: Catalog;
  payment: number;
  updatePayment: (v: number) => void;
  open: (id: string) => void;
  selected: string[];
  toggle: (id: string) => void;
}) {
  const p = row.product,
    conditions = catalog.conditions[p.product_id] ?? [],
    known = clearConditions(conditions);
  const maxInterest = Math.max(
    1,
    ...variants.map((v) => v.estimated_interest_before_tax),
  );
  const already = selected.includes(row.option_id);
  return (
    <>
      <span className="secondary">
        {bankLabel(p)} · {productType(p)} · {row.rate_type}
      </span>
      <h3>{p.product_name}</h3>
      <label className="title" htmlFor="variant">
        가입 옵션
      </label>
      <div className="select">
        <select
          id="variant"
          className="control"
          value={row.option_id}
          onChange={(e) => open(e.target.value)}
        >
          {variants.map((v) => (
            <option key={v.option_id} value={v.option_id}>
              {v.save_term_months}개월 · {v.rate_type}
            </option>
          ))}
        </select>
        <Icon name="down" />
      </div>
      <div className="dialogstats">
        {[
          ["현실금리", row.expected_rate],
          ["기본금리", row.base_rate],
          ["최고금리", row.max_rate],
        ].map(([label, value]) => (
          <div className="metric" key={String(label)}>
            <span className="secondary">{label}</span>
            <strong>{fmtRate(value as number | null)}</strong>
          </div>
        ))}
      </div>
      <h4>세전 예상 수익</h4>
      <AmountInput
        id="detail-payment"
        amount={payment}
        label={p.product_type === "deposit" ? "일시 납입금" : "월 납입금"}
        onChange={updatePayment}
      />
      <div className="explain">
        <p>
          {row.save_term_months}개월 예상 이자{" "}
          <b>{fmtMoney(row.estimated_interest_before_tax)}</b>
          <br />
          만기 예상액 <b>{fmtMoney(row.estimated_maturity_amount)}</b>
        </p>
      </div>
      <h4>우대조건</h4>
      <p>
        추정 난이도{" "}
        <b>{difficultyLabel(toDisplayDifficulty(row.difficulty_score))}</b> ·
        예상 우대금리 {fmtRate(row.expected_bonus_rate)}p
      </p>
      {known.length ? (
        <ul className="condlist">
          {known.map((c) => (
            <li key={c.condition_id}>
              <strong>
                {categories[c.condition_category] ?? c.condition_category}
              </strong>{" "}
              · {c.condition_text}
            </li>
          ))}
        </ul>
      ) : (
        <p className="secondary">자동 분류된 우대조건이 없습니다.</p>
      )}
      <details className="raw">
        <summary>
          공시 우대조건 원문
          <Icon name="down" />
        </summary>
        <p className="raw-text">
          {p.special_condition_text ||
            conditions.map((c) => c.condition_text).join("\n") ||
            "수록된 원문이 없습니다."}
        </p>
      </details>
      {p.etc_note_text && (
        <details className="raw">
          <summary>
            납입 한도·가입 유의사항
            <Icon name="down" />
          </summary>
          <p className="raw-text">{p.etc_note_text}</p>
        </details>
      )}
      {variants.length > 1 && (
        <details className="raw">
          <summary>
            기간별 금리와 세전 예상이자
            <Icon name="down" />
          </summary>
          <div className="cmpwrap">
            <table className="cmptable">
              <thead>
                <tr>
                  {[
                    "기간 · 방식",
                    "기본 / 최고",
                    "현실금리",
                    "세전 예상이자",
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => (
                  <tr key={v.option_id}>
                    <th>
                      {v.save_term_months}개월 · {v.rate_type}
                    </th>
                    <td>
                      {fmtRate(v.base_rate)} / {fmtRate(v.max_rate)}
                    </td>
                    <td>{fmtRate(v.expected_rate)}</td>
                    <td>
                      {fmtMoney(v.estimated_interest_before_tax)}
                      <div className="chart-track" aria-hidden="true">
                        <span
                          style={{
                            width:
                              (v.estimated_interest_before_tax / maxInterest) *
                                100 +
                              "%",
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
      <p className="secondary">
        현실금리와 이자는 추정치이며 실제 가입 조건에 따라 달라질 수 있습니다.
      </p>
      <div className="dialogactions">
        <button
          className="primary"
          disabled={!already && selected.length >= 4}
          onClick={() => toggle(row.option_id)}
        >
          {already
            ? "비교함에서 제외"
            : selected.length >= 4
              ? "최대 4개 선택됨"
              : "비교함에 추가"}
        </button>
      </div>
    </>
  );
}
