import { z } from 'zod';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidUuid(id: string): boolean {
  return UUID_REGEX.test(id);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function isHttpOrHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      Boolean(parsed.hostname) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

function isSafeThumbnailUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.length <= 500;
  }
  return isHttpOrHttpsUrl(trimmed);
}

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(5, 'Email is required.')
    .max(254, 'Email is too long.')
    .regex(EMAIL_REGEX, 'Enter a valid email address.'),
  password: z
    .string()
    .min(1, 'Password is required.')
    .max(200, 'Password is too long.'),
});

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters.')
    .max(100, 'Project name must be 100 characters or fewer.'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, 'Slug must be at least 2 characters.')
    .max(80, 'Slug must be 80 characters or fewer.')
    .regex(
      SLUG_REGEX,
      'Slug may only contain lowercase letters, numbers, and single hyphens.'
    ),
  websiteUrl: z
    .string()
    .trim()
    .min(1, 'Website URL is required.')
    .max(2048, 'Website URL is too long.')
    .refine(isHttpOrHttpsUrl, 'Website URL must start with http:// or https://.'),
  shortDescription: z
    .string()
    .trim()
    .min(10, 'Short description must be at least 10 characters.')
    .max(220, 'Short description must be 220 characters or fewer.'),
  fullDescription: z
    .string()
    .trim()
    .min(20, 'Full description must be at least 20 characters.')
    .max(4000, 'Full description must be 4000 characters or fewer.'),
  category: z
    .string()
    .trim()
    .min(2, 'Category is required.')
    .max(50, 'Category must be 50 characters or fewer.'),
  thumbnailUrl: z
    .string()
    .trim()
    .min(1, 'Thumbnail image URL is required.')
    .max(2048, 'Thumbnail image URL is too long.')
    .refine(
      isSafeThumbnailUrl,
      'Thumbnail URL must be a valid http(s):// image URL or a relative /path.'
    ),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  displayOrder: z
    .number()
    .int('Display order must be a whole number.')
    .min(0, 'Display order cannot be negative.')
    .max(100000, 'Display order is too large.')
    .default(0),
});

export const projectPatchSchema = projectSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided for update.'
);

export const claimAdminSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(5, 'Email is required.')
      .max(254, 'Email is too long.')
      .regex(EMAIL_REGEX, 'Enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(200, 'Password is too long.'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password.')
      .max(200, 'Password is too long.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password and confirmation do not match.',
    path: ['confirmPassword'],
  });

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.').max(200),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.')
      .max(200, 'New password is too long.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.').max(200),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirmation do not match.',
    path: ['confirmPassword'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type ClaimAdminInput = z.infer<typeof claimAdminSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type ProjectPatchInput = z.infer<typeof projectPatchSchema>;
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : 'form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
