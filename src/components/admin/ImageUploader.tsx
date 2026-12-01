'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { upload } from '@vercel/blob/client';
import { UploadCloud, X, Star, ArrowLeft, ArrowRight, Loader2, Image as ImageIcon, Link2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { formatImageUrl } from '@/lib/utils';

interface ImageUploaderProps {
  coverImageUrl: string;
  onCoverChange: (url: string) => void;
  images: string[];
  onImagesChange: (urls: string[]) => void;
}

export function ImageUploader({
  coverImageUrl,
  onCoverChange,
  images,
  onImagesChange,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    if (images.length >= 10) {
      toast.error('Maximum 10 images allowed per product');
      return;
    }

    const formatted = formatImageUrl(trimmed);
    const updated = [...images, formatted];
    onImagesChange(updated);
    if (!coverImageUrl) {
      onCoverChange(formatted);
    }
    setUrlInput('');
    toast.success('Image added successfully');
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    if (images.length + files.length > 10) {
      toast.error('Maximum 10 images allowed per product');
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    const uploadedUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds maximum allowed image size (5MB)`);
        continue;
      }

      // Validate type
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
        toast.error(`"${file.name}" is not a supported image format (JPG, PNG, WebP)`);
        continue;
      }

      try {
        // Direct client-side upload to Vercel Blob
        const blob = await upload(file.name, file, {
          access: 'public',
          handleUploadUrl: '/api/admin/upload',
          clientPayload: JSON.stringify({ uploadType: 'image' }),
        });

        uploadedUrls.push(blob.url);
        toast.success(`Uploaded ${file.name}`);
      } catch (err: any) {
        console.error('Image upload error:', err);
        toast.error(
          `Failed to upload ${file.name}. Please ensure Vercel Blob Storage is created in Vercel Storage tab, or add image using direct URL.`
        );
      }
    }

    if (uploadedUrls.length > 0) {
      const updatedImages = [...images, ...uploadedUrls];
      onImagesChange(updatedImages);

      // If no cover is set, set first image as cover
      if (!coverImageUrl) {
        onCoverChange(updatedImages[0]);
      }
    }

    setUploading(false);
    setUploadProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (urlToRemove: string) => {
    const updated = images.filter((u) => u !== urlToRemove);
    onImagesChange(updated);
    if (coverImageUrl === urlToRemove) {
      onCoverChange(updated[0] || '');
    }
  };

  const moveImage = (index: number, direction: 'left' | 'right') => {
    const targetIdx = direction === 'left' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;

    const reordered = [...images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    onImagesChange(reordered);
  };

  return (
    <div className="space-y-4">
      {/* Dropzone Container */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleFiles(e.dataTransfer.files);
        }}
        className="border-2 border-dashed border-line hover:border-lime/60 bg-bg-1/50 hover:bg-bg-2/80 rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 group"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-lime/10 border border-line flex items-center justify-center text-lime group-hover:scale-110 group-hover:shadow-lime-md transition-all">
            {uploading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <UploadCloud className="w-6 h-6" />
            )}
          </div>
          <div className="font-heading text-sm font-semibold text-txt-0">
            {uploading ? 'Processing Image Uploads...' : 'Click or Drag Images to Upload'}
          </div>
          <p className="text-xs text-txt-2 font-mono">
            JPG, PNG, WebP • Max 5MB per image • Up to 10 images
          </p>
        </div>
      </div>

      {/* Or Paste Direct Image URL */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-txt-2" />
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Or paste image URL / Google Drive image link..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bg-2/70 border border-line focus:border-lime/70 focus:ring-2 focus:ring-lime/20 hover:border-line-strong transition-[border-color,box-shadow] focus:outline-none text-xs font-mono text-txt-0 placeholder:text-txt-2/60"
          />
        </div>
        <button
          type="button"
          onClick={handleAddUrl}
          className="px-4 py-2.5 rounded-xl bg-lime-soft hover:bg-lime-soft text-bg-0 text-xs font-heading font-semibold flex items-center gap-1.5 transition-colors shadow-lime-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add URL</span>
        </button>
      </div>
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map((url, idx) => {
            const isCover = coverImageUrl === url;
            return (
              <div
                key={url + idx}
                className={`relative aspect-video rounded-xl overflow-hidden glass-panel border transition-all ${
                  isCover
                    ? 'border-lime shadow-lime-md ring-1 ring-lime'
                    : 'border-line'
                }`}
              >
                <Image
                  src={url}
                  alt={`Product image ${idx + 1}`}
                  fill
                  sizes="200px"
                  className="object-cover"
                />

                {/* Cover badge */}
                {isCover && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-lime text-bg-0 shadow-lime-md">
                    COVER
                  </div>
                )}

                {/* Action buttons overlay */}
                <div className="absolute inset-0 bg-bg-0/75 opacity-0 hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity">
                  {!isCover && (
                    <button
                      type="button"
                      onClick={() => onCoverChange(url)}
                      className="p-1.5 rounded-lg bg-bg-1 border border-line text-txt-1 hover:text-lime hover:border-lime"
                      title="Set as Cover Image"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}

                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 'left')}
                      className="p-1.5 rounded-lg bg-bg-1 border border-line text-txt-1 hover:text-lime hover:border-lime"
                      title="Move Left"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  )}

                  {idx < images.length - 1 && (
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 'right')}
                      className="p-1.5 rounded-lg bg-bg-1 border border-line text-txt-1 hover:text-lime hover:border-lime"
                      title="Move Right"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    className="p-1.5 rounded-lg bg-danger/20 border border-danger/40 text-danger hover:text-danger"
                    title="Remove Image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
