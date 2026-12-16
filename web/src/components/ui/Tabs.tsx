"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabItem = { id: string; label: ReactNode; content: ReactNode; icon?: ReactNode };

/** Accessible tabs with roving tabindex + arrow keys (direction-aware for RTL). */
export function Tabs({
  items,
  defaultTab,
  label,
  className = "",
  onChange,
}: {
  items: TabItem[];
  defaultTab?: string;
  label: string;
  className?: string;
  onChange?: (id: string) => void;
}) {
  const [active, setActive] = useState(defaultTab ?? items[0]?.id);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    const item = items[(i + items.length) % items.length];
    setActive(item.id);
    onChange?.(item.id);
    refs.current[(i + items.length) % items.length]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const rtl = document.documentElement.dir === "rtl";
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === next) { e.preventDefault(); select(i + 1); }
    else if (e.key === prev) { e.preventDefault(); select(i - 1); }
    else if (e.key === "Home") { e.preventDefault(); select(0); }
    else if (e.key === "End") { e.preventDefault(); select(items.length - 1); }
  };

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {items.map((item, i) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              ref={(el) => { refs.current[i] = el; }}
              role="tab"
              type="button"
              id={`${uid}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => { setActive(item.id); onChange?.(item.id); }}
              onKeyDown={(e) => onKey(e, i)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-300 ${
                selected
                  ? "border-nile bg-nile text-white shadow-[var(--shadow-lift)]"
                  : "border-sand bg-surface text-ink-2 hover:border-gold hover:text-nile"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${uid}-panel-${item.id}`}
          aria-labelledby={`${uid}-tab-${item.id}`}
          hidden={item.id !== active}
          tabIndex={0}
          className="mt-8 animate-fade-up focus-visible:outline-offset-4"
        >
          {item.id === active && item.content}
        </div>
      ))}
    </div>
  );
}

/** Filter pill group (radio semantics) used by gallery, news, calendar, directory. */
export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: ReactNode; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300 ${
              on ? "border-gold bg-gold-100 text-nile" : "border-sand bg-surface text-ink-2 hover:border-gold/60 hover:text-nile"
            }`}
          >
            {o.label}
            {typeof o.count === "number" && (
              <span className={`rounded-full px-1.5 text-xs ${on ? "bg-gold text-nile" : "bg-sand-50 text-ink-2"}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
