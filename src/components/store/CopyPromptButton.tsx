'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface CopyPromptButtonProps {
  promptId: string;
  text: string;
  label?: string;
  /** Only the main prompt counts towards the copy counter. */
  track?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  onCopied?: () => void;
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Fallback for older mobile browsers / non-secure contexts
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (!ok) throw new Error('Copy failed');
  }
}

export function CopyPromptButton({
  promptId,
  text,
  label = 'Copy prompt',
  track = true,
  size = 'md',
  className,
  onCopied,
}: CopyPromptButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await writeClipboard(text);
      setCopied(true);
      toast.success('Prompt copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
      onCopied?.();
      if (track) {
        fetch(`/api/prompts/${promptId}/copy`, { method: 'POST', keepalive: true }).catch(() => {});
      }
    } catch {
      toast.error('Could not copy — please select the text and copy it manually');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied' : label}
      className={cn(
        'relative z-10 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-semibold uppercase tracking-wider transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0 active:scale-95',
        size === 'sm' ? 'h-8 px-3 text-[11px]' : 'h-11 px-5 text-xs',
        copied
          ? 'bg-lime-soft text-bg-0'
          : 'bg-lime text-bg-0 shadow-[0_6px_24px_-6px_rgb(var(--lime)/0.7)] hover:shadow-[0_8px_34px_-4px_rgb(var(--lime)/0.9)]',
        className
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}
