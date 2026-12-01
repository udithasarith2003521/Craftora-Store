'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  PlusCircle,
  Edit,
  Trash2,
  ExternalLink,
  Download,
  FileBox,
  Check,
  X,
  AlertTriangle,
  Loader2,
  Layers,
} from 'lucide-react';
import { formatBytes, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

interface ProductItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImageUrl: string;
  fileSize: number;
  fileType: string;
  status: 'published' | 'draft';
  downloadCount: number;
  createdAt: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Secret admin path
  const [secretPath, setSecretPath] = useState('craftora-hq-7f3k9x');

  useEffect(() => {
    const current = window.location.pathname;
    const parts = current.split('/').filter(Boolean);
    if (parts.length > 0) {
      setSecretPath(parts[0]);
    }
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      } else {
        toast.error('Failed to load products');
      }
    } catch {
      toast.error('Network error loading products');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (product: ProductItem) => {
    const newStatus = product.status === 'published' ? 'draft' : 'published';
    try {
      // Optimistic update
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, status: newStatus } : p))
      );

      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...product,
          status: newStatus,
          categoryId: product.category?.id || null,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to update status');
      }

      toast.success(`Product ${newStatus === 'published' ? 'published' : 'moved to drafts'}`);
    } catch (err: any) {
      // Rollback
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, status: product.status } : p))
      );
      toast.error(err.message || 'Status update failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete product');
      }

      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(`Deleted "${deleteTarget.title}" and purged storage`);
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.message || 'Deletion error');
    } finally {
      setDeleting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase()) ||
      (p.category?.name && p.category.name.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' ? true : p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-display text-txt-0">
            MANAGE <span className="text-lime">ARTIFACTS</span>
          </h1>
          <p className="text-xs font-mono text-txt-2 mt-1 uppercase tracking-wider">
            Catalog Inventory & Storage Control
          </p>
        </div>

        <Link
          href={`/${secretPath}/products/new`}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lime hover:brightness-105 text-bg-0 text-xs font-mono font-bold uppercase tracking-wider shadow-[0_8px_28px_-8px_rgb(var(--lime)/0.7)] hover:shadow-[0_10px_36px_-6px_rgb(var(--lime)/0.9)] transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Upload Product</span>
        </Link>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="w-full sm:w-80 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, slug, category..."
            className="w-full px-4 py-2 pl-9 rounded-xl bg-bg-2/70 border border-line focus:border-lime/70 focus:ring-2 focus:ring-lime/20 hover:border-line-strong transition-[border-color,box-shadow] text-xs font-mono focus:outline-none text-txt-0 placeholder:text-txt-2"
          />
          <Search className="w-3.5 h-3.5 text-txt-2 absolute left-3 top-3" />
        </div>

        {/* Status filter chips */}
        <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all ${
              statusFilter === 'all'
                ? 'bg-lime text-bg-0 font-bold'
                : 'bg-bg-1 text-txt-1 hover:text-txt-0'
            }`}
          >
            All ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('published')}
            className={`px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all ${
              statusFilter === 'published'
                ? 'bg-lime-soft text-bg-0 font-bold'
                : 'bg-bg-1 text-txt-1 hover:text-txt-0'
            }`}
          >
            Published ({products.filter((p) => p.status === 'published').length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('draft')}
            className={`px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all ${
              statusFilter === 'draft'
                ? 'bg-warning text-bg-0 font-bold'
                : 'bg-bg-1 text-txt-1 hover:text-txt-0'
            }`}
          >
            Drafts ({products.filter((p) => p.status === 'draft').length})
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl glass-panel overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-txt-2 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-lime" />
            <span className="font-mono text-xs">Retrieving inventory matrix...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-txt-2 font-mono text-xs">
            No artifacts found matching filter parameters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-line bg-bg-1/80 text-[10px] uppercase tracking-[0.14em] text-txt-2">
                  <th className="py-3.5 px-4 font-semibold">Visual</th>
                  <th className="py-3.5 px-4 font-semibold">Artifact / Slug</th>
                  <th className="py-3.5 px-4 font-semibold">Category</th>
                  <th className="py-3.5 px-4 font-semibold">File & Size</th>
                  <th className="py-3.5 px-4 font-semibold">Downloads</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-txt-1">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="group transition-colors duration-200 hover:bg-bg-2/70">
                    {/* Visual */}
                    <td className="py-3 px-4">
                      <div className="relative w-12 h-8 rounded-lg overflow-hidden bg-bg-0 border border-line">
                        {p.coverImageUrl ? (
                          <Image
                            src={p.coverImageUrl}
                            alt={p.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-txt-2">
                            <Layers className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Title & Slug */}
                    <td className="py-3 px-4 font-medium text-txt-0">
                      <div className="truncate max-w-[220px] font-semibold">{p.title}</div>
                      <div className="text-[10px] text-txt-2 truncate max-w-[220px]">
                        /product/{p.slug}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      {p.category ? (
                        <span className="rounded-full border border-line bg-bg-2 px-2.5 py-0.5 text-[10px] text-txt-0">
                          {p.category.name}
                        </span>
                      ) : (
                        <span className="text-txt-2 text-[10px]">Unassigned</span>
                      )}
                    </td>

                    {/* File info */}
                    <td className="py-3 px-4">
                      <div className="uppercase text-txt-0 font-semibold">
                        {p.fileType.split('/')[1] || p.fileType}
                      </div>
                      <div className="text-[10px] text-txt-2">{formatBytes(p.fileSize)}</div>
                    </td>

                    {/* Downloads */}
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1 text-txt-0 font-bold">
                        <Download className="w-3.5 h-3.5 text-lime" />
                        {p.downloadCount}
                      </span>
                    </td>

                    {/* Status Toggle Button */}
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(p)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase transition-all duration-300 active:scale-95 flex items-center gap-1.5 ${
                          p.status === 'published'
                            ? 'bg-lime/10 text-lime border border-lime/30 hover:bg-warning/10 hover:text-warning hover:border-warning/30'
                            : 'bg-warning/10 text-warning border border-warning/30 hover:bg-lime-soft/10 hover:text-lime-soft hover:border-lime-soft/30'
                        }`}
                        title="Click to toggle Published / Draft"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.status === 'published' ? 'bg-lime motion-safe:animate-pulse' : 'bg-warning'
                          }`}
                        />
                        <span>{p.status}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/product/${p.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-lg bg-bg-1 border border-line hover:border-lime/60 text-txt-1 hover:text-lime transition-colors"
                          title="View on Store"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>

                        <Link
                          href={`/${secretPath}/products/${p.id}/edit`}
                          className="p-1.5 rounded-lg bg-bg-1 border border-line hover:border-lime/60 text-txt-1 hover:text-lime transition-colors"
                          title="Edit Product"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="p-1.5 rounded-lg bg-danger/10 border border-danger/20 text-danger hover:bg-danger/20 hover:text-white"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="max-w-md w-full p-6 rounded-2xl glass-panel border border-danger/40 shadow-lime-sm">
            <div className="w-12 h-12 rounded-xl bg-danger/10 border border-danger/30 flex items-center justify-center text-danger mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="font-heading text-xl font-bold text-txt-0 text-center">
              PERMANENT ARTIFACT DELETION
            </h3>
            <p className="mt-2 text-xs font-mono text-txt-1 text-center leading-relaxed">
              Are you sure you want to delete <span className="text-white font-bold">&quot;{deleteTarget.title}&quot;</span>?
              This will irreversibly remove the database entry and purge all associated digital files from Vercel Blob storage.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl bg-bg-1 border border-line hover:border-txt-1 text-xs font-mono text-txt-1 hover:text-txt-0 transition-all disabled:opacity-50"
              >
                Abort
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl bg-danger hover:bg-danger text-white text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Purging...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
