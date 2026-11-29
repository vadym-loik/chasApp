import { toCounter, type CounterItem } from './counter.ts';
import { sanitizeSettings, type Settings } from './settings.ts';

const BACKUP_APP = 'chas';
// Increase it when the file format changes, so a newer app can read old files.
// 1: counters. 2: counters and settings.
const BACKUP_VERSION = 2;

export interface Backup {
  counters: CounterItem[];
  settings?: Settings; // missing in files of version 1
}

/** The text of a backup file. `now` is today, as YYYY-MM-DD. */
export function makeBackup(items: CounterItem[], settings: Settings, now: string): string {
  return JSON.stringify({ app: BACKUP_APP, version: BACKUP_VERSION, date: now, counters: items, settings }, null, 2);
}

/** The counters and the settings in a backup file. `undefined` if the text is not a Chas backup. */
export function readBackup(text: string, now: string): Backup | undefined {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return undefined;
  }
  const backup = data as { app?: unknown; counters?: unknown; settings?: unknown } | null;
  if (backup?.app !== BACKUP_APP || !Array.isArray(backup.counters)) return undefined;
  const counters = backup.counters.map((raw) => toCounter(raw, now)).filter((c) => c !== undefined);
  // Damaged settings values get the defaults, like the saved settings in the app.
  return backup.settings ? { counters, settings: sanitizeSettings(backup.settings) } : { counters };
}

/**
 * Adds the counters from a backup. Import never deletes a counter.
 * A counter that is already in the app gets the version from the backup, and keeps its place.
 */
export function mergeCounters(current: CounterItem[], imported: CounterItem[]): CounterItem[] {
  const importedById = new Map(imported.map((c) => [c.id, c]));
  const currentIds = new Set(current.map((c) => c.id));
  return [...current.map((c) => importedById.get(c.id) ?? c), ...imported.filter((c) => !currentIds.has(c.id))];
}
