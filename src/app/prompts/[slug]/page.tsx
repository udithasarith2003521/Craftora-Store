import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, ensurePromptsTable } from '@/db';
import { prompts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { PublicShell } from '@/components/store/PublicShell';
import { GalleryLightbox } from '@/components/store/GalleryLightbox';
import { CopyPromptButton } from '@/components/store/CopyPromptButton';
import { PromptCard } from '@/components/store/PromptCard';
import { promptTypeLabel, getYouTubeEmbedUrl } from '@/lib/prompts';
import { formatDate } from '@/lib/utils';
import { ChevronRight, Copy, Calendar, Cpu, PlayCircle, Ban, Info, Sparkles } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PromptPageProps {
  params: { slug: string };
}

async function getPublishedPrompt(slug: string) {
  await ensurePromptsTable();
  const found = await db.select().from(prompts).where(eq(prompts.slug, slug)).limit(1);
  const prompt = found[0];
  return prompt && prompt.status === 'published' ? prompt : null;
}

export async function generateMetadata({ params }: PromptPageProps): Promise<Metadata> {
  const prompt = await getPublishedPrompt(params.slug).catch(() => null);
  if (!prompt) return { title: 'Prompt Not Found' };
  const description = (prompt.description || prompt.prompt).slice(0, 160);
  return {
    title: `${prompt.title} — AI Prompt`,
    description,
    openGraph: {
      title: `${prompt.title} | Craftora Prompt Library`,
      description,
      images: prompt.coverImageUrl ? [{ url: prompt.coverImageUrl }] : [],
    },
  };
}

export default async function PromptPage({ params }: PromptPageProps) {
  const prompt = await getPublishedPrompt(params.slug);
  if (!prompt) notFound();

  const related = (
    await db.select().from(prompts).where(eq(prompts.status, 'published'))
  )
    .filter((p: any) => p.id !== prompt.id)
    .sort((a: any, b: any) => Number(b.type === prompt.type) - Number(a.type === prompt.type))
    .slice(0, 3);

  const embedUrl = getYouTubeEmbedUrl(prompt.tutorialUrl);
  const gallery = (prompt.images || []).map((url: string, i: number) => ({
    id: `${prompt.id}-${i}`,
    url,
    sortOrder: i,
  }));
  const hasImages = Boolean(prompt.coverImageUrl) || gallery.length > 0;

  return (
    <PublicShell>
      <Navbar />
      <main className="flex-1 pb-16 pt-8 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-bg-1/60 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-txt-2 backdrop-blur-md"
          >
            <Link href="/prompts" className="transition-colors hover:text-lime">
              Prompts
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span aria-current="page" className="max-w-[12rem] truncate font-semibold text-txt-0 sm:max-w-xs">
              {prompt.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Main: prompt text */}
            <div className={`space-y-6 ${hasImages ? 'lg:col-span-7' : 'lg:col-span-8'}`}>
              <div>
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-lime">
                  <Sparkles className="h-3 w-3" />
                  {promptTypeLabel(prompt.type)}
                </span>
                <h1 className="font-heading text-3xl font-semibold tracking-display text-txt-0 sm:text-4xl">
                  {prompt.title}
                </h1>
              </div>

              <div className="glass-panel overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-line bg-bg-1/70 px-5 py-3">
                  <span className="label-mono text-txt-1">Prompt</span>
                  <CopyPromptButton promptId={prompt.id} text={prompt.prompt} size="sm" />
                </div>
                <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap break-words p-5 font-mono text-[13px] leading-relaxed text-txt-0 sm:p-6 sm:text-sm">
                  {prompt.prompt}
                </pre>
              </div>

              {prompt.negativePrompt && (
                <div className="glass-panel overflow-hidden rounded-2xl">
                  <div className="flex items-center justify-between gap-3 border-b border-line bg-bg-1/70 px-5 py-3">
                    <span className="label-mono flex items-center gap-1.5 text-txt-1">
                      <Ban className="h-3.5 w-3.5 text-danger" />
                      Negative prompt
                    </span>
                    <CopyPromptButton
                      promptId={prompt.id}
                      text={prompt.negativePrompt}
                      label="Copy"
                      size="sm"
                      track={false}
                      className="!bg-bg-3 !text-txt-0 !shadow-none ring-1 ring-line-strong hover:!text-lime"
                    />
                  </div>
                  <pre className="whitespace-pre-wrap break-words p-5 font-mono text-[13px] leading-relaxed text-txt-1">
                    {prompt.negativePrompt}
                  </pre>
                </div>
              )}

              {prompt.description && (
                <div className="glass-panel space-y-3 rounded-2xl p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-txt-0">
                    <Info className="h-4 w-4 text-lime" />
                    How to use
                  </h2>
                  <div className="whitespace-pre-line text-[15px] leading-relaxed text-txt-1">
                    {prompt.description}
                  </div>
                </div>
              )}

              {embedUrl ? (
                <div className="glass-panel overflow-hidden rounded-2xl">
                  <div className="flex items-center gap-2 border-b border-line bg-bg-1/70 px-5 py-3">
                    <PlayCircle className="h-4 w-4 text-lime" />
                    <span className="label-mono text-txt-1">Watch the tutorial</span>
                  </div>
                  <div className="relative aspect-video w-full bg-bg-0">
                    <iframe
                      src={embedUrl}
                      title={`${prompt.title} tutorial`}
                      loading="lazy"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full"
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Side: example output + details */}
            <div className={`space-y-6 ${hasImages ? 'lg:col-span-5' : 'lg:col-span-4'}`}>
              {hasImages && (
                <div className="space-y-3">
                  <span className="label-mono text-txt-1">Example result</span>
                  <GalleryLightbox
                    coverImage={prompt.coverImageUrl || ''}
                    images={gallery}
                    title={prompt.title}
                  />
                </div>
              )}

              <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
                <dl className="space-y-3 font-mono text-xs">
                  {prompt.aiTool && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="flex items-center gap-2 text-txt-2">
                        <Cpu className="h-3.5 w-3.5 text-lime" /> AI tool
                      </dt>
                      <dd className="text-right font-semibold text-txt-0">{prompt.aiTool}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-txt-2">
                      <Copy className="h-3.5 w-3.5 text-lime" /> Copied
                    </dt>
                    <dd className="font-semibold text-txt-0">{prompt.copyCount} times</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-txt-2">
                      <Calendar className="h-3.5 w-3.5 text-lime" /> Added
                    </dt>
                    <dd className="font-semibold text-txt-0">{formatDate(prompt.createdAt)}</dd>
                  </div>
                </dl>

                {prompt.tutorialUrl && !embedUrl && (
                  <a
                    href={prompt.tutorialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-bg-2 text-xs font-semibold uppercase tracking-wider text-txt-0 transition-colors hover:border-lime/60 hover:text-lime"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Watch the tutorial
                  </a>
                )}

                {prompt.tags && prompt.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                    {prompt.tags.map((t: string) => (
                      <span
                        key={t}
                        className="rounded-full border border-line bg-bg-2 px-3 py-1 font-mono text-xs text-txt-1"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-24 border-t border-line pt-12">
              <h2 className="mb-6 flex items-center gap-2.5 font-heading text-2xl font-semibold tracking-tight text-txt-0">
                <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-lime-sm" />
                More prompts
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((p: any, i: number) => (
                  <PromptCard key={p.id} prompt={p} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </PublicShell>
  );
}
