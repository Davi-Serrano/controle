"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Texto do objeto com hover mostrando os itens (portal fixo — funciona dentro de tabelas com scroll).
 */
export function ObjectItemsTooltip({
  object,
  items,
  triggerClassName = "",
}: {
  object: string;
  items: string | null;
  /** Ex.: `block max-w-full truncate` na lista */
  triggerClassName?: string;
}) {
  const tip = items?.trim() ?? "";
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const GAP = 10;

  useEffect(() => setMounted(true), []);

  const readAnchor = useCallback(() => {
    const el = triggerRef.current;
    if (el) setAnchor(el.getBoundingClientRect());
  }, []);

  const show = useCallback(() => {
    if (!tip) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    readAnchor();
    setOpen(true);
  }, [tip, readAnchor]);

  const scheduleHide = useCallback(() => {
    closeTimer.current = setTimeout(() => {
      setOpen(false);
      setAnchor(null);
    }, 200);
  }, []);

  const cancelHide = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    if (!open) return;
    const sync = () => readAnchor();
    window.addEventListener("scroll", sync, true);
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
    };
  }, [open, readAnchor]);

  const popup =
    mounted &&
    open &&
    tip &&
    anchor &&
    createPortal(
      <>
        <div
          className="fixed z-[9998]"
          style={{
            top: anchor.bottom,
            left: anchor.left,
            width: Math.max(anchor.width, 80),
            height: GAP,
          }}
          onMouseEnter={cancelHide}
          onMouseLeave={scheduleHide}
        />
        <div
          className="fixed z-[9999] rounded-lg border border-slate-200 bg-white p-3 text-left text-xs leading-relaxed text-slate-800 shadow-2xl ring-1 ring-black/5"
          style={{
            top: anchor.bottom + GAP,
            left: Math.min(
              anchor.left,
              Math.max(12, window.innerWidth - 12 - 400),
            ),
            maxWidth: Math.min(400, window.innerWidth - 24),
          }}
          onMouseEnter={cancelHide}
          onMouseLeave={() => {
            setOpen(false);
            setAnchor(null);
          }}
        >
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Itens
          </p>
          <div className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words">
            {tip}
          </div>
        </div>
      </>,
      document.body,
    );

  const base =
    tip
      ? "cursor-help border-b border-dotted border-slate-500 text-slate-800 underline-offset-2 hover:border-slate-800"
      : "text-slate-700";

  return (
    <>
      <span
        ref={triggerRef}
        className={[base, triggerClassName].filter(Boolean).join(" ")}
        onMouseEnter={show}
        onMouseLeave={scheduleHide}
      >
        {object}
      </span>
      {popup}
    </>
  );
}
