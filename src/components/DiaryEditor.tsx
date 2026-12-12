import { useEffect, useRef } from "react";
import { Icon } from "./Icon";
import type { DiaryEntry } from "../types/diary";
import { displayDate, validDate } from "../utils/date";
interface Props {
  entry: DiaryEntry;
  disabled: boolean;
  dateLocked: boolean;
  onChange: (patch: Partial<DiaryEntry>) => void;
  onBack: () => void;
  onDelete: () => void;
  onSave: () => void;
}
export function DiaryEditor({
  entry,
  disabled,
  dateLocked,
  onChange,
  onBack,
  onDelete,
  onSave,
}: Props) {
  const titleRef = useRef<HTMLInputElement>(null);
  const focusedEntryId = useRef<string | null>(null);

  useEffect(() => {
    if (!disabled && !dateLocked && focusedEntryId.current !== entry.id) {
      titleRef.current?.focus();
      focusedEntryId.current = entry.id;
    }
  }, [entry.id, disabled, dateLocked]);

  return (
    <section aria-label="日记编辑区" className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-6 pt-2 md:px-12 md:pt-6">
        <button
          className="mb-4 flex items-center gap-2 self-start py-2 text-sm text-[var(--diary-secondary)] md:hidden"
          onClick={onBack}
          disabled={disabled}
        >
          <Icon name="back" /> 返回列表
        </button>
        <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-[var(--diary-muted)]">
          <label htmlFor="diary-date" className="sr-only">
            日记日期
          </label>
          <input
            id="diary-date"
            type="date"
            value={entry.date}
            disabled={disabled || dateLocked}
            title={dateLocked ? "已创建的日记不能修改日期" : undefined}
            onChange={(event) => {
              if (validDate(event.target.value))
                onChange({ date: event.target.value });
            }}
            className="rounded-lg border border-[var(--diary-border)] bg-transparent px-2 py-1.5 disabled:border-transparent disabled:px-0 disabled:text-current"
          />
          <span>{displayDate(entry.date).split("日")[1]}</span>
          {dateLocked && (
            <button
              onClick={onDelete}
              disabled={disabled}
              className="ml-auto flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-[var(--diary-muted)] hover:bg-red-50 hover:text-red-700"
            >
              <Icon name="trash" size={16} /> 删除日记
            </button>
          )}
        </div>
        <label className="sr-only" htmlFor="diary-title">
          标题（选填）
        </label>
        <input
          id="diary-title"
          ref={titleRef}
          readOnly={dateLocked}
          value={entry.title}
          disabled={disabled}
          onChange={(event) => onChange({ title: event.target.value })}
          placeholder="给今天起个名字"
          className="mb-4 w-full bg-transparent pb-5 font-serif text-3xl font-semibold leading-normal text-[var(--diary-text)] placeholder:text-[var(--diary-placeholder)] md:text-4xl"
        />
        <label className="sr-only" htmlFor="diary-content">
          日记正文
        </label>
        <textarea
          id="diary-content"
          readOnly={dateLocked}
          value={entry.content}
          disabled={disabled}
          onChange={(event) => onChange({ content: event.target.value })}
          placeholder="今天，有什么想留下的？"
          className="min-h-60 w-full flex-1 resize-none bg-transparent text-base tracking-wide text-[var(--diary-body)] placeholder:text-[var(--diary-muted)] md:text-lg"
        />
        <footer className="flex items-center gap-4 py-6 text-xs text-[var(--diary-subtle)]">
          <span>{Array.from(entry.content).length} 字</span>
          <span className="hidden sm:inline">只为自己，慢慢写。</span>
          {!dateLocked && (
            <button
              type="button"
              onClick={onSave}
              disabled={disabled}
              className="primary-action ml-auto"
            >
              确定创建
            </button>
          )}
        </footer>
      </div>
    </section>
  );
}
