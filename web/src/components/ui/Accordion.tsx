"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export type AccordionItem = { id: string; title: ReactNode; content: ReactNode; meta?: ReactNode };

/**
 * Accessible accordion (WAI-ARIA disclosure pattern) with spring-eased
 * height animation via CSS grid-rows trick. Logical properties only.
 */
export function Accordion({
  items,
  allowMultiple = false,
  defaultOpen = [],
  className = "",
  tone = "light",
}: {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpen?: string[];
  className?: string;
  tone?: "light" | "plain";
}) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const uid = useId();

  const toggle = (id: string) =>
    setOpen((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : allowMultiple ? [...prev, id] : [id],
    );

  return (
    <div className={`${tone === "light" ? "card divide-y divide-sand overflow-hidden" : "divide-y divide-sand"} ${className}`}>
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        const btnId = `${uid}-${item.id}-btn`;
        const panelId = `${uid}-${item.id}-panel`;
        return (
          <div key={item.id}>
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center gap-4 px-5 py-5 text-start font-semibold text-nile transition-colors hover:bg-sand-50 md:px-6"
              >
                <span className="flex-1 text-[1.02rem] leading-snug">{item.title}</span>
                {item.meta && <span className="hidden text-sm font-normal text-ink-2 sm:inline">{item.meta}</span>}
                <ChevronDown
                  aria-hidden
                  className={`size-5 shrink-0 text-gold transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <div className="px-5 pb-6 text-ink-2 leading-relaxed md:px-6">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
