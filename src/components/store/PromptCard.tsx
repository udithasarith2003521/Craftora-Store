'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Copy, ImageIcon, Video, Wand2, Sparkles } from 'lucide-react';
import { formatImageUrl } from '@/lib/utils';
import { promptTypeLabel } from '@/lib/prompts';
import { CopyPromptButton } from '@/components/store/CopyPromptButton';
import type { Prompt } from '@/db/schema';

export const PROMPT_TYPE_ICONS: Record<string, typeof ImageIcon> = {
  image: ImageIcon,
  edit: Wand2,
  video: Video,
  other: Sparkles,
};

interface PromptCardProps {
  prompt: Prompt;
  index?: number;
}

export function PromptCard({ prompt, index = 0 }: PromptCardProps) {
  const [imgError, setImgError] = useState(false);
  const [copies, setCopies] = useState(prompt.copyCount || 0);
  const shouldReduceMotion = useReducedMotion();
  const Icon = PROMPT_TYPE_ICONS[prompt.type] || Sparkles;
  const imageUrl = prompt.coverImageUrl ? formatImageUrl(prompt.coverImageUrl) : '';

  return (
    <motion.div
      layout
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: Math.min((index % 6) * 0.06, 0.3), ease: [0.22, 1, 0.36, 1] }}
      className="w-full"
    >
      <article className="group glass-panel relative flex h-full flex-col overflow-hidden rounded-2xl transition-[box-shadow,border-color,transform] duration-500 hover:-translate-y-1 hover:border-lime/40 hover:shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95),0_0_40px_-10px_rgb(var(--lime)/0.35)]">
        <div className="absolute inset-x-6 top-0 z-20 h-px bg-gradient-to-r from-transparent via-lime to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {/* Preview */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg-2">
          {imageUrl && !imgError ? (
            <Image
              src={imageUrl}
              alt={prompt.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-[900ms] ease-expo group-hover:scale-[1.06]"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgb(var(--lime)/0.12),transparent_60%)] text-txt-2">
              <Icon className="h-12 w-12 stroke-[1.2]" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-bg-1 via-bg-1/10 to-transparent" />

          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-line bg-bg-0/75 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-txt-0 backdrop-blur-md">
            <Icon className="h-3 w-3 text-lime" />
            {promptTypeLabel(prompt.type, true)}
          </span>
          {prompt.aiTool && (
            <span className="absolute right-3 top-3 z-10 max-w-[50%] truncate rounded-full border border-line bg-bg-0/75 px-2.5 py-1 font-mono text-[10px] text-lime backdrop-blur-md">
              {prompt.aiTool}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="relative flex flex-1 flex-col p-5">
          <Link
            href={`/prompts/${prompt.slug}`}
            className="focus:outline-none after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-lime"
          >
            <h3 className="line-clamp-1 font-heading text-lg font-semibold tracking-tight text-txt-0 transition-colors group-hover:text-lime">
              {prompt.title}
            </h3>
          </Link>

          <p className="mt-3 line-clamp-3 flex-1 rounded-xl border border-line bg-bg-0/60 p-3 font-mono text-[12px] leading-relaxed text-txt-1">
            {prompt.prompt}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-txt-2" title="Times copied">
              <Copy className="h-3.5 w-3.5 text-lime" />
              {copies} copies
            </span>
            <CopyPromptButton
              promptId={prompt.id}
              text={prompt.prompt}
              label="Copy"
              size="sm"
              onCopied={() => setCopies((c) => c + 1)}
            />
          </div>
        </div>
      </article>
    </motion.div>
  );
}
