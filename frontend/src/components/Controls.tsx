import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
const paths = {
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.3 2" />
    </>
  ),
  bank: <path d="m3 8 9-5 9 5v1H3zM5 19h14m-16 2h18M6 11v6m6-6v6m6-6v6" />,
  sliders: (
    <>
      <path d="M3 6h5m5 0h8M3 12h10m5 0h3M3 18h2m5 0h11" />
      <circle cx="10.5" cy="6" r="2.4" />
      <circle cx="15.5" cy="12" r="2.4" />
      <circle cx="7.5" cy="18" r="2.4" />
    </>
  ),
  reset: <path d="M4 11a8 8 0 1 1 1.5 6M4 5v6h6" />,
  search: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 5.2 5.2" />
    </>
  ),
  down: <path d="m6 9 6 6 6-6" />,
  right: <path d="m9 5 7 7-7 7" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5m0-9v.1" />
    </>
  ),
  close: <path d="m6 6 12 12m0-12L6 18" />,
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
export function AmountInput({
  amount,
  onChange,
  label,
  id,
}: {
  amount: number;
  onChange: (v: number) => void;
  label: string;
  id: string;
}) {
  return (
    <div className="moneybox">
      <label htmlFor={id}>{label}</label>
      <div className="moneyinput">
        <input
          id={id}
          inputMode="numeric"
          value={amount ? amount.toLocaleString("ko-KR") : ""}
          placeholder="0"
          onChange={(e) =>
            onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 13)))
          }
        />
        <span>원</span>
      </div>
    </div>
  );
}
export function Modal({
  title,
  kind,
  children,
  onClose,
}: {
  title: string;
  kind: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={
        kind === "compare"
          ? "comparemodal"
          : kind === "filter"
            ? "modalfilter"
            : ""
      }
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current!.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="dialoghead">
        <h2 id="modal-title">{title}</h2>
        <button type="button" aria-label="닫기" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <div className="dialogbody">{children}</div>
    </dialog>
  );
}
