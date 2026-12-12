import { localDate } from "../utils/date";
import { Icon } from "./Icon";

const calendar = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function DiaryCover({
  first,
  disabled,
  onCreate,
}: {
  first: boolean;
  disabled: boolean;
  onCreate: () => void;
}) {
  const today = new Date();
  return (
    <div className="diary-cover">
      <time dateTime={localDate(today)} className="cover-date">
        {calendar.format(today)} · 星期{"日一二三四五六"[today.getDay()]}
      </time>
      <h2 className="font-serif font-semibold tracking-[0.08em]">
        今天，想记下什么？
      </h2>
      <p className="text-sm tracking-[0.15em] text-[var(--diary-secondary)] md:text-base">
        一点小事，也值得记录。
      </p>
      <button className="primary-action" disabled={disabled} onClick={onCreate}>
        <Icon name="feather" size={20} />
        {first ? "写下第一篇日记" : "写一篇新日记"}
      </button>
    </div>
  );
}
