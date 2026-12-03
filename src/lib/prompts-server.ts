import { del } from '@vercel/blob';
import type { PromptInput } from '@/lib/validations';

/** Drop local blob: previews and make sure the cover is one of the gallery images. */
export function sanitizePromptImages(data: Pick<PromptInput, 'coverImageUrl' | 'images'>) {
  const images = Array.from(new Set((data.images || []).filter((u) => !u.startsWith('blob:'))));
  let cover = data.coverImageUrl && !data.coverImageUrl.startsWith('blob:') ? data.coverImageUrl : null;
  if (images.length > 0 && (!cover || !images.includes(cover))) cover = images[0];
  if (images.length === 0) cover = null;
  return { coverImageUrl: cover, images };
}

function isBlobStorageUrl(url: string | null | undefined): url is string {
  return Boolean(url && url.includes('.public.blob.vercel-storage.com'));
}

/** Best-effort removal of Vercel Blob files that are no longer referenced. */
export async function deleteUnusedBlobs(urls: (string | null | undefined)[]) {
  const toDelete = Array.from(new Set(urls.filter(isBlobStorageUrl)));
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (toDelete.length === 0 || !token || token.startsWith('vercel_blob_rw_xxx')) return;
  try {
    await del(toDelete);
  } catch (err) {
    console.error('Error cleaning up prompt images:', err);
  }
}
