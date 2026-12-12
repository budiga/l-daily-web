import { useCallback, useEffect, useState } from "react";
import { DiaryCover } from "./components/DiaryCover";
import { Icon } from "./components/Icon";
import { DiaryList } from "./components/DiaryList";
import { DiaryEditor } from "./components/DiaryEditor";
import { BackupActions } from "./components/BackupActions";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { PwaControls } from "./components/PwaControls";
import { useManualSave } from "./hooks/useManualSave";
import { importEntries, listEntries } from "./storage/diaryRepository";
import { isBlank, sortEntries, type DiaryEntry } from "./types/diary";
import { createBackup, parseBackup } from "./utils/backup";
import { localDate } from "./utils/date";
import { uuid } from "./utils/uuid";
import { parseTheme } from "./utils/theme";

const brand = (
  <div className="brand">
    <svg aria-hidden="true" viewBox="0 0 48 44" className="w-8 md:w-11">
      <path
        fill="currentColor"
        d="M22.8 9C18 5 11 4 5 4v29c7 0 13 1 17.8 5ZM25.2 9C30 5 37 4 43 4v29c-7 0-13 1-17.8 5Z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        d="M1.5 9v28q12-1 20 4h5q8-5 20-4V9"
      />
      <path fill="#d8aa62" d="M32 5v16l3-3 3 2V4Z" />
    </svg>
    <div>
      <h1 className="font-serif text-lg font-bold tracking-widest md:text-2xl">
        我的记事本
      </h1>
      <p className="mt-1 hidden text-xs tracking-[0.16em] text-[var(--diary-muted)] md:block">
        留一点时间给自己
      </p>
    </div>
  </div>
);

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return parseTheme(localStorage.getItem("diary-theme:v1"));
    } catch {
      return parseTheme(null);
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("diary-theme:v1", theme);
    } catch {
      // 存储不可用时仍允许在当前页面切换主题。
    }
  }, [theme]);
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [entry, setEntry] = useState<DiaryEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [showCreatedToast, setShowCreatedToast] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const committed = useCallback((saved: DiaryEntry) => {
    setEntries((previous) =>
      sortEntries([
        ...previous.filter((e) => e.id !== saved.id),
        ...(isBlank(saved) ? [] : [saved]),
      ]),
    );
  }, []);
  const { controller } = useManualSave(committed);
  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setEntries(await listEntries());
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!showCreatedToast) return;
    const timer = setTimeout(() => setShowCreatedToast(false), 3000);
    return () => clearTimeout(timer);
  }, [showCreatedToast]);
  async function action(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await work();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "操作失败，请重试；当前输入仍保留。",
      );
    } finally {
      setBusy(false);
    }
  }
  function select(next: DiaryEntry | null) {
    void action(async () => {
      if (
        controller.dirty &&
        !window.confirm("当前日记尚未保存，确定放弃修改吗？")
      )
        return;
      controller.select(next);
      setEntry(next);
    });
  }
  function create() {
    const now = new Date().toISOString();
    select({
      id: uuid(),
      date: localDate(),
      title: "",
      content: "",
      createdAt: now,
      updatedAt: now,
    });
  }
  function change(patch: Partial<DiaryEntry>) {
    if (!entry || busy) return;
    if (entries.some((saved) => saved.id === entry.id)) return;
    const next = {
      ...entry,
      ...patch,
      date: patch.date ?? entry.date,
      updatedAt: new Date().toISOString(),
    };
    setEntry(next);
    controller.edit(next);
  }
  function save() {
    if (entry && entries.some((saved) => saved.id === entry.id)) return;
    if (!entry || isBlank(entry)) {
      setMessage("请先填写标题或正文。");
      return;
    }
    void action(async () => {
      await controller.flush();
      controller.select(null);
      setEntry(null);
      setShowCreatedToast(true);
    });
  }
  function exportBackup() {
    void action(async () => {
      const all = await listEntries();
      if (!all.length) {
        setMessage("暂无可导出内容。");
        return;
      }
      const url = URL.createObjectURL(
        new Blob([createBackup(all)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `diary-backup-${localDate()}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("备份已导出，请妥善保管。");
    });
  }
  function importBackup(file: File) {
    void action(async () => {
      const imported = parseBackup(await file.text());
      const result = await importEntries(imported);
      setEntries(await listEntries());
      setMessage(
        `导入完成：新增 ${result.added} 篇，重复跳过 ${result.duplicate} 篇，冲突跳过 ${result.conflict} 篇。冲突项保留了本地版本。`,
      );
    });
  }
  function remove() {
    void action(async () => {
      const id = entry?.id;
      try {
        await controller.deleteCurrent();
        setEntries((previous) => previous.filter((e) => e.id !== id));
        setEntry(null);
        setConfirm(false);
      } catch (error) {
        setConfirm(false);
        throw error;
      }
    });
  }
  const unavailable = busy || loading || loadError;
  const showMobileCover = !entry && !entries.length && !loading && !loadError;
  return (
    <div className="app-shell">
      <header className="diary-header">
        {brand}
        <div className="toolbar">
          <PwaControls
            canReload={() => !controller.dirty && !busy && !loading}
            blocked={controller.dirty || busy || loading}
          />
          <label className="theme-picker">
            <span className="size-3.5 rounded-full bg-[var(--diary-primary)]" />
            <span>主题</span>
            <Icon name="down" size={14} />
            <select
              id="theme-select"
              aria-label="主题"
              value={theme}
              onChange={(event) => setTheme(parseTheme(event.target.value))}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            >
              <option value="original">原色</option>
              <option value="green">绿色</option>
              <option value="red">红色</option>
            </select>
          </label>
        </div>
      </header>
      <div className="diary-frame">
        <aside
          className={`${entry ? "hidden md:flex" : "flex"} sidebar flex-col`}
        >
          <div
            className={`${showMobileCover ? "hidden md:block" : ""} px-6 pb-6 pt-2 md:pt-7`}
          >
            <button
              disabled={unavailable}
              onClick={create}
              className="primary-action w-full"
            >
              <Icon name="plus" size={20} />
              写日记
            </button>
          </div>
          {showMobileCover && (
            <div className="md:hidden">
              <DiaryCover first disabled={busy} onCreate={create} />
            </div>
          )}
          {loading ? (
            <p
              role="status"
              className="flex-1 px-7 text-sm text-[var(--diary-muted)]"
            >
              正在打开日记本…
            </p>
          ) : loadError ? (
            <div role="alert" className="flex-1 px-7 text-sm text-red-700">
              无法读取本地数据库。
              <button onClick={() => void load()} className="ml-2 underline">
                重试
              </button>
            </div>
          ) : (
            <DiaryList
              entries={entries}
              selected={entry?.id}
              disabled={busy}
              onSelect={select}
            />
          )}
          <BackupActions
            disabled={unavailable}
            onExport={exportBackup}
            onImport={importBackup}
          />
        </aside>
        <main
          className={`${entry ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col overflow-y-auto`}
        >
          {message && (
            <div
              role="status"
              className="flex items-start justify-between gap-3 border-b border-[var(--diary-border)] bg-[var(--diary-notice)] px-5 py-3 text-sm leading-6"
            >
              <span>{message}</span>
              <button aria-label="关闭提示" onClick={() => setMessage("")}>
                ×
              </button>
            </div>
          )}
          {entry ? (
            <DiaryEditor
              entry={entry}
              dateLocked={entries.some((saved) => saved.id === entry.id)}
              onSave={save}
              disabled={busy}
              onChange={change}
              onBack={() => select(null)}
              onDelete={() => setConfirm(true)}
            />
          ) : (
            <DiaryCover
              first={!entries.length}
              disabled={unavailable}
              onCreate={create}
            />
          )}
        </main>
      </div>
      {showCreatedToast && (
        <div
          role="status"
          className="fixed top-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[var(--diary-accent-border)] bg-[var(--diary-notice)] px-5 py-3 text-sm text-[var(--diary-primary)] shadow-md"
        >
          日记创建成功
        </div>
      )}
      {!entry && message && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-5 rounded-lg border border-[var(--diary-border)] bg-white p-4 text-sm shadow-md md:hidden"
        >
          {message}
          <button
            aria-label="关闭提示"
            onClick={() => setMessage("")}
            className="float-right"
          >
            ×
          </button>
        </div>
      )}
      <ConfirmDialog
        open={confirm}
        busy={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={remove}
      />
    </div>
  );
}
