import { db } from '@/db';
import { products, categories } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { ProductCard } from '@/components/store/ProductCard';
import { PublicShell } from '@/components/store/PublicShell';
import { FolderTree, ChevronRight, PackageOpen } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface CategoryPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const found = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, params.slug))
    .limit(1);

  if (!found || found.length === 0) {
    return { title: 'Category Not Found' };
  }

  return {
    title: `${found[0].name} Digital Assets`,
    description: `Download verified ${found[0].name} digital assets, tools, and code templates.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const catResult = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, params.slug))
    .limit(1);

  if (!catResult || catResult.length === 0) {
    notFound();
  }

  const category = catResult[0];

  const productRows = await db
    .select({
      product: products,
      category: categories,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.categoryId, category.id))
    .orderBy(desc(products.createdAt));

  const published = productRows
    .filter((r: any) => r.product.status === 'published')
    .map((r: any) => ({
      ...r.product,
      category: r.category,
    }));

  return (
    <PublicShell>
      <Navbar />
      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-8 inline-flex items-center gap-2 rounded-full border border-line bg-bg-1/60 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-txt-2 backdrop-blur-md">
            <Link href="/" className="hover:text-lime transition-colors">
              Store
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span aria-current="page" className="text-txt-0">{category.name}</span>
          </nav>

          {/* Category Banner */}
          <div className="glass-panel border-gradient relative mb-12 overflow-hidden rounded-2xl p-8 sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-lime/10 blur-[80px]" />

            <div className="flex items-center gap-3 mb-2">
              <div className="rounded-xl border border-line bg-bg-2 p-2.5 text-lime">
                <FolderTree className="w-6 h-6" />
              </div>
              <h1 className="font-heading text-3xl font-bold tracking-display text-txt-0 sm:text-5xl">
                <span className="label-mono mb-1 block">Category</span>
                {category.name}
              </h1>
            </div>
            <p className="relative mt-3 font-mono text-xs text-txt-1">
              Curated collection of {published.length} digital artifact(s) in this sector.
            </p>
          </div>

          {/* Grid */}
          {published.length === 0 ? (
            <div className="py-20 text-center glass-panel rounded-2xl border border-line p-8 max-w-md mx-auto">
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-lime/10 border border-line flex items-center justify-center text-lime shadow-lime-sm">
                <PackageOpen className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-lg font-bold text-txt-0 mb-2">
                NO ARTIFACTS IN THIS SECTOR
              </h3>
              <p className="text-xs font-mono text-txt-1 leading-relaxed mb-6">
                No items have been assigned to this category yet.
              </p>
              <Link
                href="/"
                className="inline-flex h-10 items-center rounded-full bg-lime px-5 text-xs font-semibold uppercase tracking-wider text-bg-0 shadow-[0_8px_30px_-6px_rgb(var(--lime)/0.6)]"
              >
                Browse All Artifacts
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {published.map((p: any, idx: number) => (
                <ProductCard key={p.id} product={p} category={p.category} index={idx} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </PublicShell>
  );
}
