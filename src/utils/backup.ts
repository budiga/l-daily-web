import type { DiaryEntry } from "../types/diary";
import { validDate } from "./date";

const backupApp = "simple-diary";
const currentBackupVersion = 2;

export function createBackup(entries: DiaryEntry[]) {
  return JSON.stringify(
    {
      应用标识: backupApp,
      备份版本: currentBackupVersion,
      导出时间: new Date().toISOString(),
      日记列表: entries.map((entry) => ({
        "文章 ID": entry.id,
        文章标题: entry.title,
        文章内容: entry.content,
        文章日期: entry.date,
        创建时间: entry.createdAt,
        更新时间: entry.updatedAt,
      })),
    },
    null,
    2,
  );
}
const validTime = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString() === value;
export function parseBackup(text: string): DiaryEntry[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("备份不是有效的 JSON 文件");
  }
  if (!data || typeof data !== "object")
    throw new Error("备份格式或版本不受支持");

  const backup = data as Record<string, unknown>;
  const legacy = backup.app === backupApp && backup.schemaVersion === 1;
  const current =
    backup["应用标识"] === backupApp &&
    backup["备份版本"] === currentBackupVersion;
  const exportedAt = legacy ? backup.exportedAt : backup["导出时间"];
  const entries = legacy ? backup.entries : backup["日记列表"];
  if ((!legacy && !current) || !validTime(exportedAt) || !Array.isArray(entries))
    throw new Error("备份格式或版本不受支持");

  const ids = new Set<string>();
  return entries.map((item: unknown) => {
    if (!item || typeof item !== "object") throw new Error("备份包含无效日记");
    const fields = item as Record<string, unknown>;
    const e = legacy
      ? fields
      : {
          id: fields["文章 ID"],
          title: fields["文章标题"],
          content: fields["文章内容"],
          date: fields["文章日期"],
          createdAt: fields["创建时间"],
          updatedAt: fields["更新时间"],
        };
    if (
      typeof e.id !== "string" ||
      !e.id.trim() ||
      typeof e.date !== "string" ||
      !validDate(e.date) ||
      typeof e.title !== "string" ||
      typeof e.content !== "string" ||
      !validTime(e.createdAt) ||
      !validTime(e.updatedAt)
    )
      throw new Error("备份包含无效字段、日期或时间");
    if (ids.has(e.id)) throw new Error("备份包含重复 ID");
    ids.add(e.id);
    return {
      id: e.id,
      date: e.date,
      title: e.title,
      content: e.content,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  });
}
