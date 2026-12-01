'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useReducedMotion, useMotionTemplate } from 'framer-motion';
import { Maximize2, X, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { formatImageUrl } from '@/lib/utils';

interface GalleryLightboxProps {
  coverImage: string;
  images: { id: string; url: string; sortOrder: number }[];
  title: string;
}

export function GalleryLightbox({ coverImage, images, title }: GalleryLightboxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isFinePointer, setIsFinePointer] = useState(false);

  // Clean valid image URLs (filter out broken/local blob: URLs and deduplicate)
  const validCover =
    coverImage && !coverImage.startsWith('blob:') ? formatImageUrl(coverImage) : null;
  const validImages = images
    .map((img) => formatImageUrl(img.url))
    .filter((url) => url && !url.startsWith('blob:'));

  const allImages = Array.from(
    new Set([
      ...(validCover ? [validCover] : []),
      ...validImages,
    ])
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Detect desktop mouse pointer
  useEffect(() => {
    setIsFinePointer(window.matchMedia('(pointer: fine)').matches);
  }, []);

  // Subtle 3D tilt for main preview on desktop
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { damping: 25, stiffness: 250 });
  const smoothY = useSpring(y, { damping: 25, stiffness: 250 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);
  const glareX = useTransform(smoothX, (v) => `${(v + 0.5) * 100}%`);
  const glareY = useTransform(smoothY, (v) => `${(v + 0.5) * 100}%`);
  const glare = useMotionTemplate`radial-gradient(520px circle at ${glareX} ${glareY}, rgb(255 255 255 / 0.12), rgb(var(--lime) / 0.06) 35%, transparent 65%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFinePointer || shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  // Lightbox keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % allImages.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, allImages.length]);

  return (
    <div className="space-y-4">
      {/* 3D Perspective Wrapper for Main Preview */}
      <div style={{ perspective: 1000 }} className="relative group">
        {/* Soft Reflected Glow Beneath Main Image */}
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-20 bg-lime/15 blur-3xl rounded-full opacity-50 group-hover:opacity-90 transition-opacity duration-700 pointer-events-none" />

        {/* Primary Preview Frame with Gradient Border & Inner Glow */}
        <motion.div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={
            isFinePointer && !shouldReduceMotion
              ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
              : undefined
          }
          className="glass-panel border-gradient relative aspect-video w-full rounded-2xl overflow-hidden shadow-lift group transition-shadow duration-500 hover:shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95),0_0_50px_-12px_rgb(var(--lime)/0.35)]"
        >
          {isFinePointer && !shouldReduceMotion && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100 mix-blend-screen"
              style={{ background: glare }}
            />
          )}

          {/* Crossfade Image Switcher */}
          <AnimatePresence mode="wait">
            {allImages[activeIndex] ? (
              <motion.div
                key={allImages[activeIndex]}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="absolute inset-0 w-full h-full"
              >
                <Image
                  src={allImages[activeIndex]}
                  alt={`${title} preview ${activeIndex + 1}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </motion.div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-txt-2 bg-bg-2">
                <Layers className="w-16 h-16 stroke-[1]" />
              </div>
            )}
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-t from-bg-0/70 via-transparent to-transparent pointer-events-none z-10" />

          {/* Expand / Lightbox Button */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setLightboxOpen(true)}
            type="button"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-bg-0/70 text-txt-0 hover:text-lime border border-line hover:border-lime/60 backdrop-blur-md transition-all z-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
            title="Open Fullscreen Lightbox"
            aria-label="Open Fullscreen Lightbox"
          >
            <Maximize2 className="w-4 h-4" />
          </motion.button>

          {/* Image index counter as a glass pill */}
          {allImages.length > 1 && (
            <div className="absolute bottom-4 left-4 px-3.5 py-1 rounded-full bg-bg-1/85 text-lime text-xs font-mono font-medium border border-line backdrop-blur-md z-20 shadow-lime-sm">
              {activeIndex + 1} / {allImages.length}
            </div>
          )}
        </motion.div>
      </div>

      {/* Floating Glass Thumbnails Tile List */}
      {allImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {allImages.map((img, idx) => {
            const isActive = activeIndex === idx;
            return (
              <motion.button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                type="button"
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className={`relative aspect-video rounded-xl overflow-hidden border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime ${
                  isActive
                    ? 'border-lime shadow-lime-sm ring-2 ring-lime/60 opacity-100 scale-[1.02]'
                    : 'border-line hover:border-lime/40 opacity-60 hover:opacity-100'
                }`}
              >
                <Image
                  src={img}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal with Smooth Scale & Blur Fade Transition */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-2xl p-4 sm:p-8"
          >
            {/* Close button */}
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setLightboxOpen(false)}
              type="button"
              className="absolute top-6 right-6 p-3 rounded-full bg-bg-2/90 text-txt-0 hover:text-lime border border-lime/40 transition-all shadow-lime-sm z-50"
              aria-label="Close fullscreen lightbox"
            >
              <X className="w-6 h-6" />
            </motion.button>

            {/* Navigation arrows */}
            {allImages.length > 1 && (
              <>
                <motion.button
                  whileHover={{ scale: 1.1, x: -3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + allImages.length) % allImages.length)
                  }
                  type="button"
                  className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 sm:p-4 rounded-full bg-bg-2/85 text-lime hover:text-white border border-lime/40 hover:border-lime transition-all shadow-lime-sm z-50"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1, x: 3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % allImages.length)
                  }
                  type="button"
                  className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 sm:p-4 rounded-full bg-bg-2/85 text-lime hover:text-white border border-lime/40 hover:border-lime transition-all shadow-lime-sm z-50"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6" />
                </motion.button>
              </>
            )}

            {/* Lightbox Image Preview Frame */}
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative max-w-5xl max-h-[85vh] w-full h-full flex items-center justify-center p-2"
            >
              <Image
                src={allImages[activeIndex]}
                alt={`${title} fullscreen`}
                fill
                className="object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
