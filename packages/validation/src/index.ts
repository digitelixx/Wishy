import { z } from 'zod';

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  status: z.string().trim().optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export const LoginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const SuperCategoryInputSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional(),
  section: z
    .enum(['invitations', 'greetings', 'wishes', 'business'])
    .optional()
    .default('invitations'),
  description: z.string().max(1000).optional().default(''),
  imageUrl: z.string().max(500).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

export const CategoryInputSchema = z.object({
  superCategoryId: z.coerce.number().int().positive().nullable().optional(),
  name: z.string().min(1, 'Name is required').max(120),
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional(),
  description: z.string().max(1000).optional().default(''),
  imageUrl: z.string().max(500).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isSolemn: z.boolean().optional().default(false),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  seoTitle: z.string().max(160).nullable().optional(),
  seoDescription: z.string().max(320).nullable().optional(),
});

export const TemplateInputSchema = z.object({
  title: z.string().min(1, 'Title is required').max(160),
  slug: z
    .string()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional(),
  description: z.string().max(2000).optional().default(''),
  categoryId: z.coerce.number().int().positive().nullable().optional(),
  previewUrl: z.string().max(500).nullable().optional(),
  originalAssetUrl: z.string().max(500).nullable().optional(),
  designJson: z.string().optional().default(''),
  htmlContent: z.string().nullable().optional(),
  cssContent: z.string().nullable().optional(),
  width: z.coerce.number().int().positive().default(1080),
  height: z.coerce.number().int().positive().default(1080),
  tier: z.enum(['free', 'premium']).default('free'),
  priceCents: z.coerce.number().int().min(0).default(0),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  changelog: z.string().max(500).optional(),
});

export const FontInputSchema = z.object({
  name: z.string().min(1).max(120),
  family: z.string().min(1).max(120),
  style: z.string().min(1).max(40).default('normal'),
  weight: z.string().min(1).max(20).default('400'),
  fileUrl: z.string().min(1).max(500),
  license: z.string().max(250).optional().default(''),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
});

export const MediaAssetInputSchema = z.object({
  name: z.string().min(1).max(160),
  type: z.enum(['sticker', 'illustration', 'background', 'decorative']),
  fileUrl: z.string().min(1).max(500),
  mimeType: z.string().min(1).max(100),
  fileSize: z.coerce.number().int().min(0).default(0),
  license: z.string().max(250).optional().default(''),
  usageRestrictions: z.string().max(500).optional().default(''),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
});

export const WebsiteSettingsInputSchema = z.object({
  siteName: z.string().min(1).max(160),
  logoUrl: z.string().max(500).nullable().optional(),
  faviconUrl: z.string().max(500).nullable().optional(),
  contactEmail: z.string().email().or(z.literal('')).optional().default(''),
  contactPhone: z.string().max(60).optional().default(''),
  contactAddress: z.string().max(300).optional().default(''),
  socialLinksJson: z.string().optional().default('{}'),
  seoTitle: z.string().max(160).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
});
