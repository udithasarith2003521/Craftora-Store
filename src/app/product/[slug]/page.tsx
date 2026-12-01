import { db } from '@/db';
import { products, productImages, categories } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { GalleryLightbox } from '@/components/store/GalleryLightbox';
import { DownloadCard } from '@/components/store/DownloadCard';
import { PublicShell } from '@/components/store/PublicShell';
import { formatBytes, formatDate } from '@/lib/utils';
import {
  Download,
  FileBox,
  Calendar,
  Layers,
  ShieldCheck,
  Zap,
  Sparkles,
  ChevronRight,
  HardDrive,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const found = await db
    .select()
    .from(products)
    .where(eq(products.slug, params.slug))
    .limit(1);

  if (!found || found.length === 0 || found[0].status !== 'published') {
    return {
      title: 'Product Not Found',
    };
  }

  const product = found[0];
  return {
    title: product.title,
    description: product.description.slice(0, 160),
    openGraph: {
      title: `${product.title} | Craftora Store`,
      description: product.description.slice(0, 160),
      images: product.coverImageUrl ? [{ url: product.coverImageUrl }] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const productRows = await db
    .select({
      product: products,
      category: categories,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.slug, params.slug))
    .limit(1);

  if (!productRows || productRows.length === 0 || productRows[0].product.status !== 'published') {
    notFound();
  }

  const { product, category } = productRows[0];

  // Fetch gallery images
  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, product.id))
    .orderBy(productImages.sortOrder);

  // Fetch 3 related products in same category or latest
  const related = await db
    .select()
    .from(products)
    .where(eq(products.status, 'published'))
    .limit(4);

  const relatedFiltered = related.filter((p: any) => p.id !== product.id).slice(0, 3);

  return (
    <PublicShell>
      <Navbar />
      <main className="flex-1 pb-16 pt-8 sm:pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-8 inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-bg-1/60 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-txt-2 backdrop-blur-md">
            <Link href="/" className="hover:text-lime transition-colors">
              Store
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            {category && (
              <>
                <Link
                  href={`/category/${category.slug}`}
                  className="hover:text-lime transition-colors"
                >
                  {category.name}
                </Link>
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            )}
            <span aria-current="page" className="max-w-[12rem] truncate font-semibold text-txt-0 sm:max-w-xs">{product.title}</span>
          </nav>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Gallery & Details (7 cols) */}
            <div className="lg:col-span-7 space-y-8">
              {/* Image Gallery with Lightbox */}
              <GalleryLightbox
                coverImage={product.coverImageUrl}
                images={images}
                title={product.title}
              />

              {/* Description Block */}
              <div className="glass-panel relative space-y-5 overflow-hidden rounded-2xl p-6 sm:p-8">

                <h2 className="flex items-center gap-2.5 font-heading text-xl font-semibold tracking-tight text-txt-0">
                  <Sparkles className="h-4 w-4 text-lime" />
                  Artifact Overview & Specs
                </h2>
                <div className="max-w-none whitespace-pre-line text-[15px] leading-relaxed text-txt-1">
                  {product.description}
                </div>

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="pt-6 border-t border-line flex flex-wrap gap-2">
                    {product.tags.map((t: string) => (
                      <span
                        key={t}
                        className="rounded-full border border-line bg-bg-2 px-3 py-1 font-mono text-xs text-txt-1 transition-colors hover:border-lime/50 hover:text-lime"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Download & Specs Card (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <DownloadCard product={product} category={category} />
            </div>
          </div>

          {/* Related products */}
          {relatedFiltered.length > 0 && (
            <div className="mt-24 border-t border-line pt-12">
              <h3 className="mb-6 flex items-center gap-2.5 font-heading text-2xl font-semibold tracking-tight text-txt-0">
                <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-lime-sm" />
                Similar artifacts
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedFiltered.map((rel: any) => (
                  <Link
                    key={rel.id}
                    href={`/product/${rel.slug}`}
                    className="glass-panel group flex items-center gap-4 rounded-2xl p-4 transition-all duration-500 hover:-translate-y-1 hover:border-lime/40 hover:shadow-[0_24px_50px_-24px_rgb(0_0_0/0.9),0_0_30px_-12px_rgb(var(--lime)/0.4)]"
                  >
                    <div className="relative w-16 h-12 rounded-lg overflow-hidden bg-bg-2 shrink-0 border border-line">
                      {rel.coverImageUrl && (
                        <Image
                          src={rel.coverImageUrl}
                          alt={rel.title}
                          fill
                          sizes="64px"
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      )}
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="truncate font-heading text-sm font-semibold text-txt-0 transition-colors group-hover:text-lime">
                        {rel.title}
                      </h4>
                      <p className="mt-1 font-mono text-[11px] text-txt-2">
                        {formatBytes(rel.fileSize)} • {rel.downloadCount} downloads
                      </p>
                    </div>
                  </Link>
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
