import type { Catalog } from "../lib/catalog";
import { Icon } from "../components/Controls";
import logo from "../assets/atlas.svg";
import contours from "../assets/contours.svg";
export function HomePage({
  catalog,
  date,
  count,
  open,
}: {
  catalog: Catalog | null;
  date: string;
  count: number;
  open: (route: string) => void;
}) {
  return (
    <>
      <header className="top">
        <div className="wrap topin">
          <a className="brand" href="#/home">
            <img src={logo} alt="" width="34" height="34" />
            FinAtlas
          </a>
          <nav className="nav" aria-label="메인 메뉴">
            <button
              className="current"
              onClick={() =>
                document.getElementById("explore")?.scrollIntoView()
              }
            >
              상품 탐색
            </button>
            <button onClick={() => open("compare")}>
              비교함 <span className="count">{count}</span>
            </button>
            <button className="guidenav" onClick={() => open("guide")}>
              현실금리 안내
            </button>
          </nav>
          <div className="source">
            <Icon name="clock" />
            {date && (
              <time dateTime={catalog?.metadata.last_success_at}>
                {date} 업데이트
              </time>
            )}
          </div>
        </div>
      </header>
      <div className="hero">
        <div className="mapart" aria-hidden="true">
          <img src={contours} alt="" />
        </div>
        <div className="wrap heroin">
          <div className="eyeline">
            <Icon name="bank" />
            금융감독원 금융상품통합비교공시
          </div>
          <h1>예·적금 금리 비교</h1>
          <p>우대조건으로 추정한 현실금리와 세전 예상이자를 비교하세요.</p>
          <div className="coverage">
            <span>
              등록 상품{" "}
              <b>
                {catalog?.metadata.normalized_product_count.toLocaleString(
                  "ko-KR",
                ) ?? "—"}
                개
              </b>
            </span>
            <span>
              금리 옵션{" "}
              <b>
                {catalog?.metadata.normalized_option_count.toLocaleString(
                  "ko-KR",
                ) ?? "—"}
                개
              </b>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
