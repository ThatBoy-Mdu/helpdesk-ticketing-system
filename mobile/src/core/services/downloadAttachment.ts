// SDK 54's expo-file-system replaced the string-path API (cacheDirectory,
// downloadAsync) with a new File/Directory-object API at the default import;
// the old shape we use here still exists, unchanged, under /legacy.
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import { baseUrl } from '../api/apiSlice';

/**
 * Downloads through `FileSystem.downloadAsync` rather than `fetch()` + a
 * Blob — React Native has no straightforward way to write a Blob to disk,
 * while `downloadAsync` streams straight to a file and still accepts a
 * custom Authorization header.
 */
export async function downloadAndShareAttachment(
  ticketId: string,
  attachmentId: string,
  fileName: string,
  accessToken: string | null,
): Promise<void> {
  const localUri = `${FileSystem.cacheDirectory}${fileName}`;

  const result = await FileSystem.downloadAsync(
    `${baseUrl}/tickets/${ticketId}/attachments/${attachmentId}/download`,
    localUri,
    accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
  );

  if (result.status !== 200) {
    throw new Error(`Download failed with status ${result.status}`);
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(result.uri);
  }
}
