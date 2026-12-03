'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import {
  AlertTriangle,
  Copy,
  Edit,
  ExternalLink,
  FilePlus2,
  Loader2,
  Search,
  Trash2,
  Wand2,
} from 'lucide-react';
import { formatDate, formatImageUrl } from '@/lib/utils';
import { promptTypeLabel } from '@/lib/prompts';

interface PromptItem {
  id: string;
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
  copyCount: number;
  createdAt: string;
}

export default function AdminPromptsPage() {
  const [items, setItems] = useState<PromptItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [deleteTarget, setDeleteTarget] = useState<PromptItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [secretPath, setSecretPath] = useState('craftora-hq-7f3k9x');

  useEffect(() => {
    const first = window.location.pathname.split('/').filter(Boolean)[0];
    if (first) setSecretPath(first);
    (async () => {
      try {
        const res = await fetch('/api/admin/prompts');
        if (!res.ok) throw new Error();
        setItems(await res.json());
      } catch {
        toast.error('Failed to load prompts');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggleStatus = async (p: PromptItem) => {
    const newStatus = p.status === 'published' ? 'draft' : 'published';
    setItems((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: newStatus } : x)));
    try {
      const res = await fetch(`/api/admin/prompts/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: p.title,
          slug: p.slug,
          type: p.type,
          aiTool: p.aiTool,
          prompt: p.prompt,
          negativePrompt: p.negativePrompt,
          description: p.description,
          tags: p.tags || [],
          coverImageUrl: p.coverImageUrl,
          images: p.images || [],
          tutorialUrl: p.tutorialUrl,
          status: newStatus,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to update status');
      toast.success(newStatus === 'published' ? 'Prompt published' : 'Prompt moved to drafts');
    } catch (err: any) {
      setItems((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: p.status } : x)));
      toast.error(err.message || 'Status update failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/prompts/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete prompt');
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast.success(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.message || 'Deletion error');
    } finally {
      setDeleting(false);
    }
  };

  const q = search.toLowerCase();
  const filtered = items.filter(
    (p) =>
      (statusFilter === 'all' || p.status === statusFilter) &&
      (p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q) ||
        (p.aiTool || '').toLowerCase().includes(q))
  );

  const chip = (value: typeof statusFilter, label: string, active: string) => (
    <button
      type="button"
      onClick={() => setStatusFilter(value)}
      className={`rounded-lg px-3 py-1.5 uppercase tracking-wider transition-all ${
        statusFilter === value ? `${active} font-bold text-bg-0` : 'bg-bg-1 text-txt-1 hover:text-txt-0'
      }`}
    >
      {label} ({value === 'all' ? items.length : items.filter((p) => p.status === value).length})
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-display text-txt-0">
            PROMPT <span className="text-lime">LIBRARY</span>
          </h1>
          <p className="mt-1 font-mono text-xs uppercase tracking-wider text-txt-2">
            Prompts shared from your tutorials
          </p>
        </div>
        <Link
          href={`/${secretPath}/prompts/new`}
          className="flex items-center gap-2 rounded-xl bg-lime px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-bg-0 shadow-[0_8px_28px_-8px_rgb(var(--lime)/0.7)] transition-all hover:brightness-105"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>Add Prompt</span>
        </Link>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, prompt, tool..."
            className="w-full rounded-xl border border-line bg-bg-2/70 px-4 py-2 pl-9 font-mono text-xs text-txt-0 transition-[border-color,box-shadow] placeholder:text-txt-2 hover:border-line-strong focus:border-lime/70 focus:outline-none focus:ring-2 focus:ring-lime/20"
          />
          <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-txt-2" />
        </div>
        <div className="flex items-center gap-2 self-start font-mono text-xs sm:self-auto">
          {chip('all', 'All', 'bg-lime')}
          {chip('published', 'Published', 'bg-lime-soft')}
          {chip('draft', 'Drafts', 'bg-warning')}
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-2xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center text-txt-2">
            <Loader2 className="h-6 w-6 animate-spin text-lime" />
            <span className="font-mono text-xs">Loading prompts...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-txt-2">
            {items.length === 0 ? 'No prompts yet — add your first one.' : 'No prompts match the filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-line bg-bg-1/80 text-[10px] uppercase tracking-[0.14em] text-txt-2">
                  <th className="px-4 py-3.5 font-semibold">Preview</th>
                  <th className="px-4 py-3.5 font-semibold">Prompt / Slug</th>
                  <th className="px-4 py-3.5 font-semibold">Type & Tool</th>
                  <th className="px-4 py-3.5 font-semibold">Copies</th>
                  <th className="px-4 py-3.5 font-semibold">Added</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-txt-1">
                {filtered.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-bg-2/70">
                    <td className="px-4 py-3">
                      <div className="relative h-8 w-12 overflow-hidden rounded-lg border border-line bg-bg-0">
                        {p.coverImageUrl ? (
                          <Image src={formatImageUrl(p.coverImageUrl)} alt={p.title} fill sizes="48px" className="object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-txt-2">
                            <Wand2 className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-[260px] truncate font-semibold text-txt-0">{p.title}</div>
                      <div className="max-w-[260px] truncate text-[10px] text-txt-2">{p.prompt}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-txt-0">{promptTypeLabel(p.type, true)}</div>
                      <div className="text-[10px] text-txt-2">{p.aiTool || '—'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 font-bold text-txt-0">
                        <Copy className="h-3.5 w-3.5 text-lime" />
                        {p.copyCount}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px]">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStatus(p)}
                        title="Click to toggle Published / Draft"
                        className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase transition-all active:scale-95 ${
                          p.status === 'published'
                            ? 'border border-lime/30 bg-lime/10 text-lime'
                            : 'border border-warning/30 bg-warning/10 text-warning'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${p.status === 'published' ? 'bg-lime' : 'bg-warning'}`} />
                        {p.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/prompts/${p.slug}`}
                          target="_blank"
                          title="View on site"
                          className="rounded-lg border border-line bg-bg-1 p-1.5 text-txt-1 transition-colors hover:border-lime/60 hover:text-lime"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/${secretPath}/prompts/${p.id}/edit`}
                          title="Edit prompt"
                          className="rounded-lg border border-line bg-bg-1 p-1.5 text-txt-1 transition-colors hover:border-lime/60 hover:text-lime"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete prompt"
                          className="rounded-lg border border-danger/20 bg-danger/10 p-1.5 text-danger hover:bg-danger/20 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-danger/40 p-6">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-danger/30 bg-danger/10 text-danger">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-center font-heading text-xl font-bold text-txt-0">DELETE PROMPT</h3>
            <p className="mt-2 text-center font-mono text-xs leading-relaxed text-txt-1">
              Delete <span className="font-bold text-white">&quot;{deleteTarget.title}&quot;</span>? This removes it from the
              site and deletes its uploaded images. This cannot be undone.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-line bg-bg-1 py-2.5 font-mono text-xs text-txt-1 transition-all hover:text-txt-0 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-danger py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50"
              >
                {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
