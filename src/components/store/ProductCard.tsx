'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Download, FileBox, Layers } from 'lucide-react';
import { formatBytes, formatImageUrl } from '@/lib/utils';
import { TiltCard } from '@/components/store/TiltCard';
import type { Product, Category } from '@/db/schema';

interface ProductCardProps {
  product: Product;
  category?: Category | null;
  index?: number;
}

export function ProductCard({ product, category, index = 0 }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const rawUrl =
    product.coverImageUrl && !product.coverImageUrl.startsWith('blob:')
      ? product.coverImageUrl
      : null;
  const imageUrl = formatImageUrl(rawUrl || '');

  return (
    <motion.div
      layout
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 50, rotateX: 14 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        duration: 0.75,
        delay: Math.min((index % 6) * 0.07, 0.35),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ transformPerspective: 1000 }}
      className="w-full"
    >
      <TiltCard className="rounded-2xl">
        <article className="group glass-panel relative flex h-full flex-col overflow-hidden rounded-2xl transition-[box-shadow,border-color] duration-500 hover:border-lime/40 hover:shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95),0_0_40px_-10px_rgb(var(--lime)/0.35)]">
          {/* top lime edge appears on hover */}
          <div className="absolute inset-x-6 top-0 z-20 h-px bg-gradient-to-r from-transparent via-lime to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          {/* Cover */}
          <Link
            href={`/product/${product.slug}`}
            className="relative block aspect-video w-full overflow-hidden bg-bg-2"
            tabIndex={-1}
            aria-hidden
          >
            {imageUrl && !imgError ? (
              <Image
                src={imageUrl}
                alt={product.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-[900ms] ease-expo group-hover:scale-[1.08]"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-bg-2 text-txt-2">
                <Layers className="h-12 w-12 stroke-[1.2]" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-bg-1 via-bg-1/10 to-transparent" />

            {category && (
              <span className="absolute left-3 top-3 z-10 rounded-full border border-line bg-bg-0/75 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-txt-0 backdrop-blur-md">
                {category.name}
              </span>
            )}
            {product.version && (
              <span className="absolute right-3 top-3 z-10 rounded-full border border-line bg-bg-0/75 px-2 py-1 font-mono text-[10px] text-lime backdrop-blur-md">
                v{product.version}
              </span>
            )}
          </Link>

          {/* Body */}
          <div className="relative z-10 flex flex-1 flex-col justify-between p-5">
            <div>
              <Link
                href={`/product/${product.slug}`}
                className="focus:outline-none after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-lime"
              >
                <h3 className="line-clamp-1 font-heading text-lg font-semibold tracking-tight text-txt-0 transition-colors group-hover:text-lime sm:text-xl">
                  {product.title}
                </h3>
              </Link>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-txt-1">{product.description}</p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <div className="flex items-center gap-3 font-mono text-[11px] text-txt-2">
                <span className="flex items-center gap-1" title="File Size">
                  <FileBox className="h-3.5 w-3.5 text-lime" />
                  {formatBytes(product.fileSize)}
                </span>
                <span className="uppercase">{product.fileType.split('/')[1] || product.fileType}</span>
                <span className="flex items-center gap-1" title="Downloads">
                  <Download className="h-3.5 w-3.5" />
                  {product.downloadCount}
                </span>
              </div>

              {/* CTA slides in on hover (always visible on touch) */}
              <span
                aria-hidden
                className="pointer-events-none relative z-10 inline-flex items-center gap-1 rounded-full bg-lime px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-bg-0 shadow-[0_0_22px_-4px_rgb(var(--lime)/0.8)] transition-all duration-500 ease-expo [@media(hover:hover)]:translate-x-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:opacity-100"
              >
                View <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </article>
      </TiltCard>
    </motion.div>
  );
}
