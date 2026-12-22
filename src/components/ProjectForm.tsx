'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Globe } from 'lucide-react';
import { PROJECT_CATEGORIES, getSafeThumbnailSrc } from '@/lib/site';
import { slugify } from '@/lib/validation';

export interface ProjectFormValues {
  id?: string;
  name: string;
  slug: string;
  websiteUrl: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  thumbnailUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
}

interface ProjectFormProps {
  mode: 'create' | 'edit';
  initialValues?: ProjectFormValues;
}

export function ProjectForm({ mode, initialValues }: ProjectFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialValues?.name ?? '');
  const [slug, setSlug] = useState(initialValues?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialValues?.slug));
  const [websiteUrl, setWebsiteUrl] = useState(initialValues?.websiteUrl ?? '');
  const [shortDescription, setShortDescription] = useState(
    initialValues?.shortDescription ?? ''
  );
  const [fullDescription, setFullDescription] = useState(
    initialValues?.fullDescription ?? ''
  );
  const [category, setCategory] = useState(
    initialValues?.category ?? PROJECT_CATEGORIES[0]
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(initialValues?.thumbnailUrl ?? '');
  const [isFeatured, setIsFeatured] = useState(initialValues?.isFeatured ?? false);
  const [isPublished, setIsPublished] = useState(initialValues?.isPublished ?? false);
  const [displayOrder, setDisplayOrder] = useState(
    String(initialValues?.displayOrder ?? 0)
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [previewError, setPreviewError] = useState(false);

  const previewSrc = getSafeThumbnailSrc(thumbnailUrl);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setFieldErrors({});

    const parsedOrder = Number.parseInt(displayOrder, 10);
    const payload = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      websiteUrl: websiteUrl.trim(),
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      category: category.trim(),
      thumbnailUrl: thumbnailUrl.trim(),
      isFeatured,
      isPublished,
      displayOrder: Number.isNaN(parsedOrder) ? 0 : parsedOrder,
    };

    try {
      const endpoint =
        mode === 'edit' && initialValues?.id
          ? `/api/admin/projects/${initialValues.id}`
          : '/api/admin/projects';
      const method = mode === 'edit' ? 'PATCH' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'Buildfolio',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/admin/login');
          return;
        }
        setErrorMessage(data.error ?? 'Could not save the project.');
        setFieldErrors(data.fieldErrors ?? {});
        setSubmitting(false);
        return;
      }

      setSuccessMessage(
        mode === 'edit'
          ? 'Project updated successfully.'
          : 'Project created successfully.'
      );
      router.refresh();
      setTimeout(() => {
        router.push('/admin/projects');
      }, 450);
    } catch {
      setErrorMessage('Network error while saving project. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="clay-card rounded-[32px] p-6 sm:p-8">
      {errorMessage ? (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[#c94a2a]/25 bg-[#fce7e0] px-4 py-3 text-sm font-medium text-[#8f2e17]"
        >
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="mb-6 flex items-center gap-2 rounded-2xl border border-[#2c7a4b]/25 bg-[#e5f5eb] px-4 py-3 text-sm font-medium text-[#1f5e39]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Project Name */}
        <div>
          <label
            htmlFor="project-name"
            className="mb-2 block text-sm font-semibold text-ink-dark"
          >
            Project Name
          </label>
          <input
            id="project-name"
            type="text"
            required
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Taskflow Studio"
            className="clay-input min-h-[46px] w-full rounded-2xl px-4 text-sm"
          />
          {fieldErrors.name ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">{fieldErrors.name}</p>
          ) : null}
        </div>

        {/* Project Slug */}
        <div>
          <label
            htmlFor="project-slug"
            className="mb-2 block text-sm font-semibold text-ink-dark"
          >
            Project Slug
          </label>
          <input
            id="project-slug"
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
            placeholder="taskflow-studio"
            className="clay-input min-h-[46px] w-full rounded-2xl px-4 font-mono text-sm"
          />
          {fieldErrors.slug ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">{fieldErrors.slug}</p>
          ) : null}
        </div>

        {/* Website URL */}
        <div className="md:col-span-2">
          <label
            htmlFor="website-url"
            className="mb-2 block text-sm font-semibold text-ink-dark"
          >
            Website URL
          </label>
          <input
            id="website-url"
            type="url"
            required
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://example.com"
            className="clay-input min-h-[46px] w-full rounded-2xl px-4 text-sm"
          />
          {fieldErrors.websiteUrl ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
              {fieldErrors.websiteUrl}
            </p>
          ) : null}
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="project-category"
            className="mb-2 block text-sm font-semibold text-ink-dark"
          >
            Project Category
          </label>
          <input
            id="project-category"
            list="buildfolio-categories"
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Web App"
            className="clay-input min-h-[46px] w-full rounded-2xl px-4 text-sm"
          />
          <datalist id="buildfolio-categories">
            {PROJECT_CATEGORIES.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          {fieldErrors.category ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
              {fieldErrors.category}
            </p>
          ) : null}
        </div>

        {/* Display Order */}
        <div>
          <label
            htmlFor="display-order"
            className="mb-2 block text-sm font-semibold text-ink-dark"
          >
            Display Order
          </label>
          <input
            id="display-order"
            type="number"
            min={0}
            max={100000}
            step={1}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="clay-input min-h-[46px] w-full rounded-2xl px-4 font-mono text-sm tabular-nums"
          />
          <p className="mt-1.5 text-xs text-ink-soft">
            Lower numbers appear first on the public showcase.
          </p>
          {fieldErrors.displayOrder ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
              {fieldErrors.displayOrder}
            </p>
          ) : null}
        </div>

        {/* Thumbnail URL */}
        <div className="md:col-span-2">
          <label
            htmlFor="thumbnail-url"
            className="mb-2 block text-sm font-semibold text-ink-dark"
          >
            Thumbnail Image URL
          </label>
          <input
            id="thumbnail-url"
            type="text"
            required
            value={thumbnailUrl}
            onChange={(e) => {
              setPreviewError(false);
              setThumbnailUrl(e.target.value);
            }}
            placeholder="https://cdn.example.com/preview.png"
            className="clay-input min-h-[46px] w-full rounded-2xl px-4 text-sm"
          />
          {fieldErrors.thumbnailUrl ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
              {fieldErrors.thumbnailUrl}
            </p>
          ) : null}

          {previewSrc && !previewError ? (
            <div className="relative mt-4 aspect-[16/10] max-w-sm overflow-hidden rounded-[20px] border border-white/70 bg-[#f4e4d2]">
              <Image
                src={previewSrc}
                alt="Thumbnail preview"
                fill
                sizes="(max-width: 640px) 100vw, 384px"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setPreviewError(true)}
                className="object-cover"
              />
            </div>
          ) : thumbnailUrl.trim() ? (
            <div className="clay-inset mt-3 inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs text-ink-soft">
              <Globe className="h-4 w-4 text-orange-secondary" />
              <span>Preview unavailable — enter a direct image URL.</span>
            </div>
          ) : null}
        </div>

        {/* Short Description */}
        <div className="md:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="short-description"
              className="text-sm font-semibold text-ink-dark"
            >
              Short Description
            </label>
            <span className="tabular-nums text-xs text-ink-soft">
              {shortDescription.length}/220
            </span>
          </div>
          <textarea
            id="short-description"
            required
            rows={2}
            maxLength={220}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="A crisp 1-2 sentence overview shown on the homepage project card."
            className="clay-input w-full rounded-2xl px-4 py-3 text-sm leading-relaxed"
          />
          {fieldErrors.shortDescription ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
              {fieldErrors.shortDescription}
            </p>
          ) : null}
        </div>

        {/* Full Description */}
        <div className="md:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="full-description"
              className="text-sm font-semibold text-ink-dark"
            >
              Full Description
            </label>
            <span className="tabular-nums text-xs text-ink-soft">
              {fullDescription.length}/4000
            </span>
          </div>
          <textarea
            id="full-description"
            required
            rows={5}
            maxLength={4000}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Share the story, problem solved, tech stack, and highlights of this build."
            className="clay-input w-full rounded-2xl px-4 py-3 text-sm leading-relaxed"
          />
          {fieldErrors.fullDescription ? (
            <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
              {fieldErrors.fullDescription}
            </p>
          ) : null}
        </div>

        {/* Toggles */}
        <label className="clay-soft flex min-h-[56px] cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-3">
          <div>
            <span className="block text-sm font-semibold text-ink-dark">
              Published Status
            </span>
            <span className="block text-xs text-ink-soft">
              {isPublished ? 'Visible on the public homepage' : 'Saved privately as a draft'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-5 w-5 accent-[#d96b24]"
          />
        </label>

        <label className="clay-soft flex min-h-[56px] cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-3">
          <div>
            <span className="block text-sm font-semibold text-ink-dark">
              Featured Project
            </span>
            <span className="block text-xs text-ink-soft">
              Highlight this project in your showcase
            </span>
          </div>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-5 w-5 accent-[#d96b24]"
          />
        </label>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#927f6d]/18 pt-6 sm:flex-row sm:justify-end">
        <Link
          href="/admin/projects"
          className="clay-button-secondary inline-flex min-h-[46px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="clay-button inline-flex min-h-[46px] items-center justify-center rounded-full px-7 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {submitting
            ? 'Saving...'
            : mode === 'edit'
              ? 'Save Changes'
              : 'Create Project'}
        </button>
      </div>
    </form>
  );
}
