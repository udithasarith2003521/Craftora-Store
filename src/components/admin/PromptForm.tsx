'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Save, Sparkles, Tag, Image as ImageIcon, PlayCircle, Cpu } from 'lucide-react';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { slugify } from '@/lib/utils';
import { PROMPT_TYPE_LABELS } from '@/lib/prompts';

export interface PromptFormData {
  id?: string;
  title: string;
  slug: string;
  type: string;
  aiTool: string | null;
  prompt: string;
  negativePrompt: string | null;
  description: string | null;
  tags: string[] | null;
  coverImageUrl: string | null;
  images: string[] | null;
  tutorialUrl: string | null;
  status: 'published' | 'draft';
}

interface PromptFormProps {
  initialData?: PromptFormData;
  mode: 'create' | 'edit';
  secretPath: string;
}

const AI_TOOL_SUGGESTIONS = [
  'Nano Banana Pro',
  'Nano Banana',
  'Google Flow',
  'Veo 3.1',
  'Gemini',
  'ChatGPT Images',
  'Midjourney',
  'Leonardo AI',
  'Kling AI',
  'Runway',
  'Sora',
  'Stable Diffusion',
];

const inputClass =
  'w-full px-4 py-3 rounded-xl bg-bg-2/70 border border-line focus:border-lime/70 focus:ring-2 focus:ring-lime/20 hover:border-line-strong transition-[border-color,box-shadow] focus:outline-none text-txt-0';
const labelClass = 'block label-mono mb-2 transition-colors group-focus-within/field:text-lime';

export function PromptForm({ initialData, mode, secretPath }: PromptFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [isSlugManual, setIsSlugManual] = useState(Boolean(initialData?.slug));
  const [type, setType] = useState(initialData?.type || 'image');
  const [aiTool, setAiTool] = useState(initialData?.aiTool || '');
  const [prompt, setPrompt] = useState(initialData?.prompt || '');
  const [negativePrompt, setNegativePrompt] = useState(initialData?.negativePrompt || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [tutorialUrl, setTutorialUrl] = useState(initialData?.tutorialUrl || '');
  const [status, setStatus] = useState<'published' | 'draft'>(initialData?.status || 'published');
  const [coverImageUrl, setCoverImageUrl] = useState(initialData?.coverImageUrl || '');
  const [images, setImages] = useState<string[]>(() => {
    const list = initialData?.images || [];
    const cover = initialData?.coverImageUrl;
    return cover && !list.includes(cover) ? [cover, ...list] : list;
  });
  const [submitting, setSubmitting] = useState(false);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isSlugManual) setSlug(slugify(val));
  };

  const addTag = () => {
    const trimmed = tagInput.trim().replace(/^,+|,+$/g, '');
    if (trimmed && !tags.includes(trimmed)) setTags([...tags, trimmed]);
    setTagInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Prompt title is required');
    if (!slug.trim()) return toast.error('URL slug is required');
    if (!prompt.trim()) return toast.error('Prompt text is required');

    setSubmitting(true);
    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      type,
      aiTool: aiTool.trim() || null,
      prompt: prompt.trim(),
      negativePrompt: negativePrompt.trim() || null,
      description: description.trim() || null,
      tags,
      coverImageUrl: coverImageUrl || null,
      images,
      tutorialUrl: tutorialUrl.trim() || null,
      status,
    };

    try {
      const res = await fetch(
        mode === 'create' ? '/api/admin/prompts' : `/api/admin/prompts/${initialData?.id}`,
        {
          method: mode === 'create' ? 'POST' : 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save prompt');

      toast.success(mode === 'create' ? 'Prompt published!' : 'Prompt updated!');
      router.push(`/${secretPath}/prompts`);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || 'Error saving prompt');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={`/${secretPath}/prompts`}
            className="rounded-xl border border-line bg-bg-1 p-2 text-txt-1 transition-all hover:border-lime hover:text-lime"
            title="Back to prompts"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-display text-txt-0">
              {mode === 'create' ? 'NEW PROMPT' : 'EDIT PROMPT'}
            </h1>
            <p className="font-mono text-xs text-txt-2">
              {mode === 'create' ? 'Share a prompt from your tutorial' : `Editing: ${title}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl border border-line bg-bg-1 p-1 font-mono text-xs">
            {(['published', 'draft'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`rounded-lg px-3 py-1.5 capitalize transition-all ${
                  status === s
                    ? `${s === 'published' ? 'bg-lime-soft' : 'bg-warning'} font-bold text-bg-0`
                    : 'text-txt-2 hover:text-txt-0'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-lime px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-bg-0 shadow-[0_8px_28px_-8px_rgb(var(--lime)/0.7)] transition-all hover:brightness-105 hover:shadow-[0_10px_36px_-6px_rgb(var(--lime)/0.9)] disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{submitting ? 'Saving...' : mode === 'create' ? 'Publish Prompt' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left */}
        <div className="space-y-6 lg:col-span-2">
          <div className="glass-panel space-y-5 rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold tracking-tight text-txt-0">
              <Sparkles className="h-4 w-4 text-lime" />
              <span>Prompt</span>
            </h2>

            <div className="group/field">
              <label className={labelClass}>Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Cinematic Neon Street Portrait"
                required
                className={`${inputClass} font-sans text-sm`}
              />
            </div>

            <div className="group/field">
              <label className={`${labelClass} flex items-center justify-between`}>
                <span>URL Slug *</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSlugManual(false);
                    setSlug(slugify(title));
                  }}
                  className="font-mono text-[10px] text-lime hover:underline"
                >
                  Auto-generate
                </button>
              </label>
              <div className="flex items-center rounded-xl border border-line bg-bg-1 px-3 focus-within:border-lime">
                <span className="font-mono text-xs text-txt-2">/prompts/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setIsSlugManual(true);
                    setSlug(slugify(e.target.value));
                  }}
                  required
                  className="w-full bg-transparent px-1 py-3 font-mono text-xs text-txt-0 focus:outline-none"
                />
              </div>
            </div>

            <div className="group/field">
              <label className={labelClass}>Prompt text *</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={8}
                required
                placeholder="Paste the exact prompt you used in the tutorial..."
                className={`${inputClass} font-mono text-[13px] leading-relaxed`}
              />
              <p className="mt-1.5 font-mono text-[10px] text-txt-2">{prompt.length} characters</p>
            </div>

            <div className="group/field">
              <label className={labelClass}>Negative prompt (optional)</label>
              <textarea
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                rows={3}
                placeholder="blurry, watermark, extra fingers..."
                className={`${inputClass} font-mono text-[13px] leading-relaxed`}
              />
            </div>

            <div className="group/field">
              <label className={labelClass}>How to use / notes (optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Steps, settings, aspect ratio, what to change for your own version..."
                className={`${inputClass} font-sans text-sm leading-relaxed`}
              />
            </div>
          </div>

          <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold tracking-tight text-txt-0">
              <ImageIcon className="h-4 w-4 text-lime" />
              <span>Example results (optional, max 10 images)</span>
            </h2>
            <p className="font-mono text-[11px] text-txt-2">
              Add the image this prompt produced. For image editing, add the before &amp; after images. The starred image is shown on the card.
            </p>
            <ImageUploader
              coverImageUrl={coverImageUrl}
              onCoverChange={setCoverImageUrl}
              images={images}
              onImagesChange={(urls) => {
                setImages(urls);
                if (!urls.includes(coverImageUrl)) setCoverImageUrl(urls[0] || '');
              }}
            />
          </div>
        </div>

        {/* Right */}
        <div className="space-y-6">
          <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-txt-0">Prompt type</h2>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(PROMPT_TYPE_LABELS).map(([value, label]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 font-mono text-xs transition-colors ${
                    type === value
                      ? 'border-lime/60 bg-lime/10 text-lime'
                      : 'border-line bg-bg-2/60 text-txt-1 hover:border-line-strong hover:text-txt-0'
                  }`}
                >
                  <input
                    type="radio"
                    name="prompt-type"
                    value={value}
                    checked={type === value}
                    onChange={() => setType(value)}
                    className="accent-[rgb(var(--lime))]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-txt-0">
              <Cpu className="h-3.5 w-3.5 text-lime" />
              <span>AI tool</span>
            </h2>
            <input
              type="text"
              list="ai-tool-suggestions"
              value={aiTool}
              onChange={(e) => setAiTool(e.target.value)}
              placeholder="e.g. Nano Banana Pro"
              maxLength={100}
              className={`${inputClass} py-2.5 font-mono text-xs`}
            />
            <datalist id="ai-tool-suggestions">
              {AI_TOOL_SUGGESTIONS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>

          <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-txt-0">
              <PlayCircle className="h-3.5 w-3.5 text-lime" />
              <span>Tutorial video link</span>
            </h2>
            <input
              type="url"
              value={tutorialUrl}
              onChange={(e) => setTutorialUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className={`${inputClass} py-2.5 font-mono text-xs`}
            />
            <p className="font-mono text-[10px] text-txt-2">YouTube links are embedded on the prompt page.</p>
          </div>

          <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-txt-0">
              <Tag className="h-3.5 w-3.5 text-lime" />
              <span>Tags</span>
            </h2>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addTag();
                }
              }}
              onBlur={addTag}
              placeholder="Type tag and press Enter..."
              className={`${inputClass} py-2.5 font-mono text-xs`}
            />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-bg-2 px-2.5 py-1 font-mono text-[11px] text-lime"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => setTags(tags.filter((x) => x !== t))}
                      className="text-txt-2 hover:text-danger"
                      aria-label={`Remove tag ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
