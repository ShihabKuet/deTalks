// lib/validations/index.ts
import { z } from "zod";

// ─── Post ──────────────────────────────────────────────────────────────────

export const createPostSchema = z.object({
  title:          z.string().min(1, "Title is required").max(200),
  titleBn:        z.string().max(200).optional(),
  slug:           z.string().min(1).max(220).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, hyphens only"),
  excerpt:        z.string().max(400).optional(),
  excerptBn:      z.string().max(400).optional(),
  content:        z.string().min(1, "Content is required"),
  contentBn:      z.string().optional(),
  coverImage:     z.string().url().optional().or(z.literal("")),
  language:       z.enum(["EN", "BN", "BOTH"]).default("EN"),
  status:         z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).default("DRAFT"),
  featured:       z.boolean().default(false),
  categoryId:     z.string().cuid().optional().nullable(),
  seoTitle:       z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  seoKeywords:    z.string().max(300).optional(),
  tags:           z.array(z.string().cuid()).default([]),
  publishedAt:    z.string().datetime().optional().nullable(),
  seriesId:       z.string().cuid().optional().nullable(),
  seriesOrder:    z.number().int().positive().optional().nullable(),
});

export const updatePostSchema = createPostSchema.partial();

// ─── Comment ───────────────────────────────────────────────────────────────

export const createCommentSchema = z.object({
  postId:     z.string().cuid(),
  parentId:   z.string().cuid().optional(),
  content:    z.string().min(1, "Comment cannot be empty").max(2000),
  guestName:  z.string().min(1).max(80).optional(),
  guestEmail: z.string().email().optional().or(z.literal("")),
});

// ─── Auth / User ───────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  name:    z.string().min(1).max(80).optional(),
  bio:     z.string().max(400).optional(),
  website: z.string().url().optional().or(z.literal("")),
  twitter: z.string().max(50).optional(),
  github:  z.string().max(50).optional(),
  locale:  z.enum(["en", "bn"]).optional(),
});

// ─── Newsletter ────────────────────────────────────────────────────────────

export const newsletterSchema = z.object({
  email:  z.string().email("Invalid email address"),
  name:   z.string().max(80).optional(),
  locale: z.enum(["en", "bn"]).default("en"),
});

// ─── Category ──────────────────────────────────────────────────────────────

export const categorySchema = z.object({
  name:        z.string().min(1).max(80),
  nameBn:      z.string().max(80).optional().nullable(),
  slug:        z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(400).optional().nullable(),
  color:       z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().nullable(),
  icon:        z.string().max(40).optional().nullable(),
  order:       z.number().int().default(0),
});

// ─── Tag ───────────────────────────────────────────────────────────────────

export const tagSchema = z.object({
  name:   z.string().min(1).max(60),
  nameBn: z.string().max(60).optional().nullable(),
  slug:   z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
});

// ─── Search ────────────────────────────────────────────────────────────────

export const searchQuerySchema = z.object({
  q:        z.string().min(2).max(200),
  page:     z.coerce.number().int().positive().default(1),
  limit:    z.coerce.number().int().min(1).max(50).default(12),
  category: z.string().optional(),
  language: z.enum(["EN", "BN", "BOTH"]).optional(),
  sortBy:   z.enum(["latest", "oldest", "popular", "trending"]).default("latest"),
});

// ─── Media ─────────────────────────────────────────────────────────────────

export const mediaSchema = z.object({
  alt:     z.string().max(200).optional(),
  caption: z.string().max(400).optional(),
});

// ─── Settings ──────────────────────────────────────────────────────────────

export const siteSettingsSchema = z.record(z.string(), z.string());

// Type exports
export type CreatePostInput     = z.infer<typeof createPostSchema>;
export type UpdatePostInput     = z.infer<typeof updatePostSchema>;
export type CreateCommentInput  = z.infer<typeof createCommentSchema>;
export type UpdateProfileInput  = z.infer<typeof updateProfileSchema>;
export type NewsletterInput     = z.infer<typeof newsletterSchema>;
export type CategoryInput       = z.infer<typeof categorySchema>;
export type TagInput            = z.infer<typeof tagSchema>;
export type SearchQueryInput    = z.infer<typeof searchQuerySchema>;
