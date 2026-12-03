import type { PromptType } from '@/lib/validations';

export const PROMPT_TYPE_LABELS: Record<PromptType, string> = {
  image: 'Image Generation',
  edit: 'Image Editing',
  video: 'Video Generation',
  other: 'Other',
};

export const PROMPT_TYPE_SHORT: Record<PromptType, string> = {
  image: 'Image',
  edit: 'Edit',
  video: 'Video',
  other: 'Other',
};

export function promptTypeLabel(type: string, short = false): string {
  const map = short ? PROMPT_TYPE_SHORT : PROMPT_TYPE_LABELS;
  return (map as Record<string, string>)[type] || type;
}

/** Returns a privacy-friendly embed URL for YouTube links, or null for anything else. */
export function getYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (host === 'youtube.com' || host === 'music.youtube.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else {
        const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/);
        if (m) id = m[1];
      }
    }
    return id && /^[\w-]{6,}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}
