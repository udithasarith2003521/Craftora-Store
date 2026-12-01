import { db } from '@/db';
import { products, categories } from '@/db/schema';
import { desc, sql } from 'drizzle-orm';
import Link from 'next/link';
import {
  Package,
  Download,
  HardDrive,
  FolderTree,
  PlusCircle,
  ExternalLink,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { formatBytes, formatDate } from '@/lib/utils';
import { KpiCard } from '@/components/admin/KpiCard';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const secretPath = process.env.ADMIN_SECRET_PATH || 'craftora-hq-7f3k9x';

  // Fetch overview statistics
  const allProducts = await db.select().from(products).orderBy(desc(products.createdAt));
  const allCategories = await db.select().from(categories);

  const totalProducts = allProducts.length;
  const publishedCount = allProducts.filter((p: any) => p.status === 'published').length;
  const draftCount = allProducts.filter((p: any) => p.status === 'draft').length;

  const totalDownloads = allProducts.reduce((acc: number, p: any) => acc + (p.downloadCount || 0), 0);
  const totalStorageBytes = allProducts.reduce((acc: number, p: any) => acc + Number(p.fileSize || 0), 0);

  const recentProducts = allProducts.slice(0, 5);

  // Display-only series for the KPI micro charts (derived from the data above)
  const chronological = [...allProducts].reverse().slice(-14);
  let runCount = 0;
  let runBytes = 0;
  const sparkCatalog = chronological.map(() => ++runCount);
  const sparkDownloads = chronological.map((p: any) => p.downloadCount || 0);
  const sparkStorage = chronological.map((p: any) => (runBytes += Number(p.fileSize || 0)));
  const sparkCategories = allCategories.map(
    (c: any) => allProducts.filter((p: any) => p.categoryId === c.id).length
  );

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col items-start justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="label-mono">Operational overview</span>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-display text-txt-0 sm:text-4xl">
            Dashboard
          </h1>
        </div>

        <Link
          href={`/${secretPath}/products/new`}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-lime px-4 text-sm font-semibold text-bg-0 shadow-[0_8px_28px_-8px_rgb(var(--lime)/0.7)] transition-shadow hover:shadow-[0_10px_36px_-6px_rgb(var(--lime)/0.9)]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          index={0}
          label="Total Catalog"
          icon={<Package className="h-4 w-4" />}
          value={totalProducts}
          spark={sparkCatalog}
          footer={
            <>
              <span className="text-lime">{publishedCount} live</span> · <span className="text-warning">{draftCount} drafts</span>
            </>
          }
        />
        <KpiCard
          index={1}
          accent
          label="Total Downloads"
          icon={<Download className="h-4 w-4" />}
          value={totalDownloads}
          spark={sparkDownloads}
          footer="Cumulative across all products"
        />
        <KpiCard
          index={2}
          label="Storage Deployed"
          icon={<HardDrive className="h-4 w-4" />}
          display={formatBytes(totalStorageBytes)}
          spark={sparkStorage}
          footer="Vercel Blob Storage Active"
        />
        <KpiCard
          index={3}
          label="Categories"
          icon={<FolderTree className="h-4 w-4" />}
          value={allCategories.length}
          spark={sparkCategories}
          footer="Active taxonomy tags"
        />
      </div>

      {/* Recent Uploads Table */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-lime" />
            <h2 className="font-heading text-lg font-semibold tracking-tight text-txt-0">
              Recent Artifact Deployments
            </h2>
          </div>

          <Link
            href={`/${secretPath}/products`}
            className="group flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs text-txt-1 transition-colors hover:border-lime/50 hover:text-lime"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentProducts.length === 0 ? (
          <div className="text-center py-10 text-txt-2 font-mono text-xs">
            No products found in system. Click &quot;Add New Product&quot; to initialize store catalog.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-txt-2">
                  <th className="pb-3 font-semibold">Artifact</th>
                  <th className="pb-3 font-semibold">Format & Size</th>
                  <th className="pb-3 font-semibold">Downloads</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-txt-1">
                {recentProducts.map((p: any) => (
                  <tr key={p.id} className="group transition-colors hover:bg-bg-2/70">
                    <td className="py-3.5 font-medium text-txt-0">
                      <div className="truncate max-w-[200px]">{p.title}</div>
                      <div className="text-[10px] text-txt-2 truncate max-w-[200px]">
                        /{p.slug}
                      </div>
                    </td>
                    <td className="py-3.5">
                      <span className="font-mono text-xs uppercase text-txt-0">{p.fileType.split('/')[1] || p.fileType}</span>
                      <span className="text-txt-2"> • {formatBytes(p.fileSize)}</span>
                    </td>
                    <td className="py-3.5 text-txt-0">{p.downloadCount}</td>
                    <td className="py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          p.status === 'published'
                            ? 'border border-lime/30 bg-lime/10 text-lime'
                            : 'border border-warning/30 bg-warning/10 text-warning'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${p.status === 'published' ? 'bg-lime motion-safe:animate-pulse' : 'bg-warning'}`} />
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-txt-2">{formatDate(p.createdAt)}</td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/${secretPath}/products/${p.id}/edit`}
                        className="rounded-lg border border-line bg-bg-1 px-3 py-1.5 text-xs text-txt-0 transition-colors hover:border-lime/60 hover:text-lime"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
