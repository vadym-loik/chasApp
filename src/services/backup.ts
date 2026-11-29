import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { makeBackup, readBackup, type Backup } from '../models/backup';
import { today } from '../utils/counter';
import { getCounters, getSettings } from './storage';

// expo-file-system does not support web.
export const backupAvailable = Platform.OS !== 'web';

/** Saves all counters and the settings to a JSON file, then opens the share sheet, so the user can keep the file. */
export async function exportBackup(dialogTitle: string): Promise<void> {
  const now = today();
  const file = new File(Paths.cache, `chas-backup-${now}.json`);
  file.create({ overwrite: true });
  const [items, settings] = await Promise.all([getCounters(), getSettings()]);
  await file.write(makeBackup(items, settings, now));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle });
}

/**
 * Asks the user for a backup file and gives its content. `undefined` if the user cancels.
 * Throws if the file is not a Chas backup or has no counters.
 */
export async function pickBackup(): Promise<Backup | undefined> {
  // Any file type: file managers often do not mark a .json file as JSON. readBackup() checks the content.
  const picked = await File.pickFileAsync();
  if (picked.canceled) return undefined;
  const backup = readBackup(await picked.result.text(), today());
  if (!backup?.counters.length) throw new Error('The file is not a Chas backup');
  return backup;
}
