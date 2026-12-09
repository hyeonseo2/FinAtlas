import { useEffect, useMemo, useState } from "react";
import { useCatalog, amounts } from "../lib/catalog";
import { filterAndSort } from "../lib/filters";
import { FilterPanel, initialFilters } from "../components/FilterPanel";
import { ProductTable } from "../components/ProductTable";
import { CompareDrawer } from "../components/CompareDrawer";
import { Modal, AmountInput, Icon } from "../components/Controls";
import { HomePage } from "./HomePage";
import { DetailPage } from "./DetailPage";
const storageKey = "finatlas:list:monthly:v1",
  pageSize = 20;
const sorting = {
  expected: "현실금리 높은순",
  interest: "세전 예상이자 높은순",
  max: "최고금리 높은순",
  base: "기본금리 높은순",
  easy: "우대조건 쉬운순",
  maturity: "만기예상액 높은순",
} as const;
function storedPayment() {
  try {
    const raw = localStorage.getItem(storageKey);
    const n = Number(raw);
    if (raw !== null && Number.isFinite(n) && n >= 0) return n;
  } catch {
    /* Storage is optional. */
  }
  return 500000;
}
function getRoute() {
  const [page, query] = location.hash.replace(/^#\/?/, "").split("?");
  return {
    page: ["detail", "compare", "guide", "filter"].includes(page) ? page : "",
    id: new URLSearchParams(query).get("option") ?? "",
  };
}
function Guide() {
  return (
    <>
      <h3>현실금리는 어떻게 계산하나요?</h3>
      <p>
        FinAtlas는 공시된 기본금리와 우대조건 문구를 바탕으로 적용 가능한 금리를
        추정합니다.
      </p>
      <div className="explain">
        <p>
          <b>
            기본금리에 조건별 예상 우대금리를 더하고, 공시 최고금리를 상한으로
            적용합니다.
          </b>
        </p>
      </div>
      <p>
        각 우대금리에 해당 조건의 추정 달성 확률을 곱합니다. 조건이 많거나
        문구가 불명확한 경우, 급여이체·카드 실적 조건이 겹치는 경우에는 추가로
        낮춰 계산합니다.
      </p>
      <h4>세전 예상이자</h4>
      <p>
        예금은 일시에 맡긴 금액, 적금은 매달 납입한 금액의 예치 기간을 반영해
        단리로 추정합니다. 상품별 납입 한도와 가입 자격은 상세의 공시 원문을
        확인하세요.
      </p>
    </>
  );
}
export function ListPage() {
  const { catalog, error, retry } = useCatalog();
  const [filters, setFilters] = useState(initialFilters),
    [sort, setSort] = useState<keyof typeof sorting>("expected");
  const [payment, setPayment] = useState(storedPayment),
    [page, setPage] = useState(1),
    [selected, setSelected] = useState<string[]>([]);
  const [route, setRoute] = useState(getRoute);
  useEffect(() => {
    const sync = () => setRoute(getRoute());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(payment));
    } catch {
      /* Browsing with blocked storage still works. */
    }
  }, [payment]);
  useEffect(() => setPage(1), [filters, sort]);
  function open(next: string) {
    const target = "#/" + next;
    if (location.hash === target) return;
    if (route.page) history.replaceState(history.state, "", target);
    else history.pushState({ finAtlasModal: true }, "", target);
    setRoute(getRoute());
  }
  function close() {
    if (history.state?.finAtlasModal) {
      history.back();
      return;
    }
    history.replaceState(null, "", "#/home");
    setRoute(getRoute());
  }
  const openDetail = (id: string) =>
    open("detail?option=" + encodeURIComponent(id));
  const reset = () => {
    setFilters(initialFilters);
    setSort("expected");
    setPage(1);
  };
  function toggle(id: string) {
    setSelected((ids) =>
      ids.includes(id)
        ? ids.filter((x) => x !== id)
        : ids.length < 4
          ? [...ids, id]
          : ids,
    );
  }
  const rows = useMemo(
    () =>
      (catalog?.options ?? []).map((r) => {
        const value = amounts(r, payment);
        return {
          ...r,
          estimated_interest_before_tax: value.interest,
          estimated_maturity_amount: value.maturity,
        };
      }),
    [catalog, payment],
  );
  const filtered = useMemo(
    () =>
      catalog
        ? filterAndSort(
            rows,
            filters,
            sort,
            "asc",
            catalog.categoryIndex,
            catalog.products,
          )
        : [],
    [rows, filters, sort, catalog],
  );
  const banks = useMemo(
    () =>
      [
        ...new Set(
          Object.values(catalog?.products ?? {})
            .filter((p) => !filters.group || p.fin_group_code === filters.group)
            .map((p) => p.company_name),
        ),
      ].sort((a, b) => a.localeCompare(b, "ko")),
    [catalog, filters.group],
  );
  const terms = useMemo(
    () =>
      [
        ...new Set(
          catalog ? catalog.options.map((o) => o.save_term_months) : [12],
        ),
      ].sort((a, b) => a - b),
    [catalog],
  );
  const selectedRows = selected.flatMap(
    (id) => rows.find((r) => r.option_id === id) ?? [],
  );
  const detail =
    route.page === "detail"
      ? rows.find((r) => r.option_id === route.id)
      : undefined;
  const variants = detail
    ? rows
        .filter((r) => r.product_id === detail.product_id)
        .sort((a, b) => a.save_term_months - b.save_term_months)
    : [];
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize)),
    current = Math.min(page, pages),
    start = (current - 1) * pageSize;
  const stamp = catalog?.metadata.last_success_at;
  const date = stamp
    ? new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
        .format(new Date(stamp))
        .replace(/-/g, ".")
    : "";
  const num = (v: number) => v.toLocaleString("ko-KR");
  const panel = (
    <FilterPanel
      filters={filters}
      setFilters={setFilters}
      terms={terms}
      banks={banks}
      reset={reset}
    />
  );
  const loading = (
    <div className="empty" role="status">
      {error ? (
        <>
          <strong>상품 정보를 불러오지 못했습니다.</strong>
          <button className="outline" onClick={retry}>
            다시 불러오기
          </button>
        </>
      ) : (
        <p>공시 데이터를 불러오는 중입니다.</p>
      )}
    </div>
  );
  const modalTitle =
    route.page === "compare"
      ? `선택 상품 비교 (${selected.length}/4)`
      : route.page === "detail"
        ? "상품 상세"
        : route.page === "filter"
          ? "검색 조건"
          : "현실금리 산정 기준";
  return (
    <>
      <HomePage
        catalog={catalog}
        date={date}
        count={selected.length}
        open={open}
      />
      <main className="wrap content" id="explore">
        <aside className="panel filters">{panel}</aside>
        <section className="list">
          <div className="listinghead">
            <h2>
              상품 목록{" "}
              <span className="num" aria-live="polite">
                {catalog ? num(filtered.length) + "개 옵션" : ""}
              </span>
            </h2>
            <div className="listcontrols">
              <AmountInput
                id="global-monthly"
                label={
                  filters.productType === "deposit"
                    ? "일시 납입금"
                    : filters.productType === "saving"
                      ? "월 납입금"
                      : "계산 납입금"
                }
                amount={payment}
                onChange={setPayment}
              />
              <button className="mobilefilter" onClick={() => open("filter")}>
                <Icon name="sliders" />
                검색 조건
              </button>
            </div>
          </div>
          <div className="panel resultbox" aria-busy={!catalog && !error}>
            <div className="resulthead">
              <div className="types" role="group" aria-label="상품 유형">
                {(
                  [
                    ["", "전체"],
                    ["saving", "적금"],
                    ["deposit", "예금"],
                  ] as const
                ).map(([value, text]) => (
                  <button
                    key={value}
                    aria-pressed={filters.productType === value}
                    onClick={() =>
                      setFilters((f) => ({ ...f, productType: value }))
                    }
                  >
                    {text}
                  </button>
                ))}
              </div>
              <div className="select ratebtn">
                <select
                  className="control"
                  aria-label="정렬 기준"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as keyof typeof sorting)
                  }
                >
                  {Object.entries(sorting).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <Icon name="down" />
              </div>
            </div>
            {!catalog ? (
              loading
            ) : filtered.length ? (
              <ProductTable
                rows={filtered.slice(start, start + pageSize)}
                selected={selected}
                toggle={toggle}
                open={openDetail}
              />
            ) : (
              <div className="empty">
                <strong>조건에 맞는 상품이 없습니다.</strong>
                <p>검색어나 필터를 조정해 보세요.</p>
                <button className="outline" onClick={reset}>
                  검색 조건 초기화
                </button>
              </div>
            )}
          </div>
          <div className="flowfoot">
            {filtered.length > 0 && (
              <div className="pages">
                <span className="secondary">
                  {num(start + 1)}–
                  {num(Math.min(start + pageSize, filtered.length))} /{" "}
                  {num(filtered.length)}개 옵션
                </span>
                <div className="pageleft">
                  <button
                    disabled={current === 1}
                    onClick={() => {
                      setPage(current - 1);
                      document.getElementById("explore")?.scrollIntoView();
                    }}
                  >
                    이전
                  </button>
                  <span>
                    {current} / {pages}
                  </span>
                  <button
                    disabled={current === pages}
                    onClick={() => {
                      setPage(current + 1);
                      document.getElementById("explore")?.scrollIntoView();
                    }}
                  >
                    다음
                  </button>
                </div>
              </div>
            )}
            <div className="hintline">
              <Icon name="info" />
              <span>
                현실금리는 공개된 우대조건을 반영한 추정치입니다. 예상이자는
                예금은 일시납, 적금은 월납 기준으로 계산합니다.{" "}
                <button className="linkish" onClick={() => open("guide")}>
                  산정 기준 보기
                </button>
              </span>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <b>FinAtlas</b>
          <span>
            금융감독원 금융상품통합비교공시 {date && "· " + date + " 기준"}
          </span>
        </div>
      </footer>
      {selected.length > 0 && !route.page && (
        <div className="comparebar">
          <span>{selected.length} / 4개 선택</span>
          <button onClick={() => open("compare")}>선택 상품 비교</button>
        </div>
      )}
      {route.page && (
        <Modal kind={route.page} title={modalTitle} onClose={close}>
          {route.page === "filter" && (
            <>
              {panel}
              <div className="dialogactions">
                <button className="outline" onClick={reset}>
                  초기화
                </button>
                <button className="primary" onClick={close}>
                  결과 보기
                </button>
              </div>
            </>
          )}
          {route.page === "compare" && (
            <CompareDrawer
              rows={selectedRows}
              payment={payment}
              catalog={catalog}
              remove={toggle}
              open={openDetail}
              close={close}
            />
          )}
          {route.page === "guide" && <Guide />}
          {route.page === "detail" &&
            (!catalog ? (
              loading
            ) : detail ? (
              <DetailPage
                row={detail}
                variants={variants}
                catalog={catalog}
                payment={payment}
                updatePayment={setPayment}
                open={openDetail}
                selected={selected}
                toggle={toggle}
              />
            ) : (
              <div className="empty">
                <strong>해당 상품 옵션을 찾을 수 없습니다.</strong>
                <button className="primary" onClick={close}>
                  상품 목록으로
                </button>
              </div>
            ))}
        </Modal>
      )}
    </>
  );
}
