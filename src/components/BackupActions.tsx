import { Icon } from "./Icon";
import { useRef } from "react";
export function BackupActions({
  disabled,
  onExport,
  onImport,
}: {
  disabled: boolean;
  onExport: () => void;
  onImport: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="mx-6 border-t border-[var(--diary-border)] py-6">
      <div className="mb-4 flex gap-3">
        <button
          disabled={disabled}
          onClick={onExport}
          className="backup-button"
        >
          <Icon name="download" size={16} /> 导出备份
        </button>
        <button
          disabled={disabled}
          onClick={() => input.current?.click()}
          className="backup-button"
        >
          <Icon name="upload" size={16} /> 导入备份
        </button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          aria-label="选择日记备份"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onImport(file);
          }}
        />
      </div>
      <p className="flex gap-2 text-xs leading-5 text-[var(--diary-subtle)]">
        <span className="mt-0.5">
          <Icon name="lock" size={14} />
        </span>
        日记仅保存在此浏览器。清理数据会丢失日记，请定期导出备份。
      </p>
    </div>
  );
}
