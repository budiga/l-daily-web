import { Icon } from "./Icon";
import { useState } from "react";
import { displayDate, localDate } from "../utils/date";
import type { DiaryEntry } from "../types/diary";
interface Props {
  entries: DiaryEntry[];
  selected?: string;
  disabled: boolean;
  onSelect: (entry: DiaryEntry) => void;
}
const emptyList = (
  <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center text-sm text-[var(--diary-muted)] md:pb-16">
    <svg
      aria-hidden="true"
      viewBox="0 0 100 82"
      className="mb-2 hidden w-24 text-[var(--diary-icon)] md:block"
    >
      <path
        d="M26 73Q56 54 66 14M47 55Q35 43 37 25M55 42Q68 34 83 35M37 64Q56 64 69 57"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <g fill="currentColor">
        <path d="M62 28Q58 9 78 4Q79 20 62 28Z" />
        <path
          opacity=".6"
          d="M43 50Q22 42 37 17Q48 33 43 50ZM60 39Q72 22 92 34Q76 44 60 39Z"
        />
        <path
          opacity=".85"
          d="M47 63Q57 50 81 55Q69 69 47 63ZM34 65Q10 63 9 45Q28 47 34 65Z"
        />
      </g>
      <path
        fill="#d4a356"
        d="M19 20q0 6 6 7-6 1-6 7-1-6-6-7 5-1 6-7Zm62 42q1 5 5 5-4 1-5 6-1-5-5-6 4 0 5-5Z"
      />
    </svg>
    <p>还没有日记</p>
    <p className="text-xs tracking-wider text-[var(--diary-subtle)]">
      写下的日记会出现在这里
    </p>
  </div>
);

export function DiaryList({ entries, selected, disabled, onSelect }: Props) {
  const [expandedDates, setExpandedDates] = useState<Set<string>>(
    () => new Set([localDate()]),
  );
  const groups = new Map<string, DiaryEntry[]>();
  for (const entry of entries) {
    const group = groups.get(entry.date) ?? [];
    group.push(entry);
    groups.set(entry.date, group);
  }

  function toggleDate(date: string) {
    setExpandedDates((previous) => {
      const next = new Set(previous);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  return (
    <nav
      aria-label="历史日记"
      className="flex min-h-36 flex-1 flex-col overflow-y-auto px-4 md:pt-2"
    >
      <div className="mx-2 mb-2 flex items-center gap-2 border-b border-[var(--diary-border)] pb-4 text-sm font-medium tracking-wider">
        <Icon name="book" />
        所有日记
        <span className="ml-auto rounded-full bg-[var(--diary-soft)] px-2.5 py-1 text-xs text-[var(--diary-secondary)]">
          {entries.length} 篇
        </span>
      </div>
      {!entries.length && emptyList}
      {Array.from(groups, ([date, dateEntries]) => (
        <section key={date} className="mb-2 shrink-0">
          <button
            type="button"
            aria-expanded={expandedDates.has(date)}
            aria-controls={`diary-date-${date}`}
            onClick={() => toggleDate(date)}
            className="flex w-full items-center gap-2 rounded-xl px-2 py-3 text-left text-xs text-[var(--diary-muted)] transition-colors hover:bg-[var(--diary-hover)]"
          >
            <span
              aria-hidden="true"
              className={expandedDates.has(date) ? "" : "-rotate-90"}
            >
              <Icon name="down" size={15} />
            </span>
            <span className="flex-1">
              {displayDate(date)} · {date.slice(0, 4)}
            </span>
            <span className="shrink-0 text-[var(--diary-subtle)]">
              {dateEntries.length} 篇
            </span>
          </button>
          <div id={`diary-date-${date}`} hidden={!expandedDates.has(date)}>
            {dateEntries.map((entry) => (
              <button
                type="button"
                key={entry.id}
                disabled={disabled}
                onClick={() => onSelect(entry)}
                aria-current={selected === entry.id ? "page" : undefined}
                className={`mb-2 w-full rounded-xl border p-4 text-left transition-colors ${selected === entry.id ? "border-[var(--diary-selected-border)] bg-[var(--diary-selected)]" : "border-transparent hover:bg-[var(--diary-hover)]"}`}
              >
                <h2 className="truncate text-sm font-semibold text-[var(--diary-text)]">
                  {entry.title.trim() || entry.date}
                </h2>
                <p className="mt-2 truncate text-xs leading-6 text-[var(--diary-muted)]">
                  {entry.content.replace(/\s*\n\s*/g, " ").slice(0, 80) ||
                    "只有标题的一天"}
                </p>
              </button>
            ))}
          </div>
        </section>
      ))}
    </nav>
  );
}
