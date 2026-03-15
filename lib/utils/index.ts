// lib/utils/index.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import slugify from "slugify";
import { formatDistanceToNow, format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
    locale: "en",
  });
}

export function formatDate(date: Date | string, locale = "en"): string {
  const d = new Date(date);
  return format(d, "MMMM d, yyyy");
}

export function formatRelativeDate(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatViews(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export function truncate(text: string, length = 120): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + "…";
}

export function generateExcerpt(html: string, length = 160): string {
  // Strip HTML tags
  const stripped = html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return truncate(stripped, length);
}

export function getReadingTime(content: string): number {
  const wordsPerMinute = 200;
  const stripped = content.replace(/<[^>]*>/g, "");
  const wordCount = stripped.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function buildOgImageUrl(title: string, author?: string): string {
  const params = new URLSearchParams({
    title,
    ...(author && { author }),
  });
  return `/api/og?${params.toString()}`;
}
