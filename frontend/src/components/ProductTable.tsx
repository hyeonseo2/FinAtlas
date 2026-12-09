import type { CSSProperties } from "react";
import { bankLabel, productType, type Option } from "../lib/catalog";
import { fmtRate, fmtMoney } from "../lib/format";
import { Icon } from "./Controls";
const banks = [
  ["카카오", "K", "#ffed96", "#564219"],
  ["경남", "BNK", "#f8e8e5", "#a63d35"],
  ["부산", "BNK", "#f8e8e5", "#a63d35"],
  ["전북", "JB", "#e4eee5", "#265d42"],
  ["광주", "JB", "#e4eee5", "#265d42"],
  ["산업", "KDB", "#e4eafa", "#355ba0"],
  ["농협", "NH", "#e5f1e4", "#327041"],
  ["신한", "SH", "#e4ecfb", "#335a9d"],
  ["우리", "W", "#e1f1f6", "#257294"],
  ["국민", "KB", "#f7edcf", "#76611c"],
  ["기업", "IBK", "#e5eefb", "#345d91"],
  ["제주", "제주", "#e2eee6", "#346c4a"],
  ["토스", "T", "#e4edfb", "#345f9a"],
  ["하나", "H", "#dff0e9", "#267051"],
];
function Name({ row, open }: { row: Option; open: (id: string) => void }) {
  const name = bankLabel(row.product);
  const match = banks.find(([k]) => name.includes(k));
  const style = match
    ? ({ "--mc": match[2], "--mi": match[3] } as CSSProperties)
    : undefined;
  return (
    <button className="rowname" onClick={() => open(row.option_id)}>
      <span aria-hidden="true" className="bankmark" style={style}>
        {match?.[1] ?? name.slice(0, 2)}
      </span>
      <span>
        <strong className="producttitle">{row.product.product_name}</strong>
        <span className="secondary">
          {name} · {productType(row.product)} · {row.save_term_months}개월
        </span>
      </span>
    </button>
  );
}
function Rate({ row }: { row: Option }) {
  return (
    <span className="real val">
      {row.expected_rate.toFixed(2)}
      <small>%</small>
    </span>
  );
}
export function ProductTable({
  rows,
  selected,
  toggle,
  open,
}: {
  rows: Option[];
  selected: string[];
  toggle: (id: string) => void;
  open: (id: string) => void;
}) {
  const checkbox = (r: Option) => (
    <input
      className="cb"
      type="checkbox"
      aria-label={
        r.product.product_name + " " + r.save_term_months + "개월 비교"
      }
      checked={selected.includes(r.option_id)}
      disabled={selected.length >= 4 && !selected.includes(r.option_id)}
      onChange={() => toggle(r.option_id)}
    />
  );
  return (
    <>
      <table className="table">
        <thead>
          <tr>
            <th className="selcol">
              <span className="sr">비교 선택</span>
            </th>
            <th className="namecol">상품명 · 금융사</th>
            <th>현실금리</th>
            <th>기본 / 최고금리</th>
            <th>세전 예상이자</th>
            <th className="morecol">
              <span className="sr">상세 보기</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.option_id}
              className={selected.includes(r.option_id) ? "chosen" : ""}
            >
              <td className="selcol">{checkbox(r)}</td>
              <td className="namecol">
                <Name row={r} open={open} />
              </td>
              <td>
                <Rate row={r} />
              </td>
              <td className="rangelabel val">
                {fmtRate(r.base_rate)} / {fmtRate(r.max_rate)}
              </td>
              <td className="val cash">
                {fmtMoney(r.estimated_interest_before_tax)}
              </td>
              <td className="morecol">
                <button
                  className="more"
                  onClick={() => open(r.option_id)}
                  aria-label={r.product.product_name + " 상세 보기"}
                >
                  <Icon name="right" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mcard">
        {rows.map((r) => (
          <article
            key={r.option_id}
            className={
              "mobile-row " + (selected.includes(r.option_id) ? "chosen" : "")
            }
          >
            <div className="mhead">
              <Name row={r} open={open} />
              {checkbox(r)}
            </div>
            <div className="mstats">
              <div>
                <span className="secondary">현실금리</span>
                <Rate row={r} />
              </div>
              <div>
                <span className="secondary">세전 예상이자</span>
                <span className="cash val">
                  {fmtMoney(r.estimated_interest_before_tax)}
                </span>
              </div>
            </div>
            <p className="mrates">
              기본 {fmtRate(r.base_rate)} · 최고 {fmtRate(r.max_rate)}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
