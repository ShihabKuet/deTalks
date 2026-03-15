// types/post.ts

export type PostStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
export type Language = "EN" | "BN" | "BOTH";

export interface PostListItem {
  id: string;
  title: string;
  titleBn?: string | null;
  slug: string;
  excerpt?: string | null;
  excerptBn?: string | null;
  coverImage?: string | null;
  language: Language;
  status: PostStatus;
  featured: boolean;
  readingTime?: number | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt?: string | null;
  author: {
    id: string;
    name?: string | null;
    image?: string | null;
  };
  category?: {
    id: string;
    name: string;
    nameBn?: string | null;
    slug: string;
    color?: string | null;
  } | null;
  tags: Array<{
    tag: { id: string; name: string; slug: string };
  }>;
}

export interface PostDetail extends PostListItem {
  content: string;
  contentBn?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  ogImage?: string | null;
  series?: {
    id: string;
    title: string;
    slug: string;
  } | null;
  seriesOrder?: number | null;
}

export interface Category {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  description?: string | null;
  color?: string | null;
  icon?: string | null;
  _count?: { posts: number };
}

export interface Tag {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  _count?: { posts: number };
}

export type PostSortBy = "latest" | "popular" | "trending" | "oldest";

export interface PostsFilter {
  category?: string;
  tag?: string;
  author?: string;
  language?: Language;
  search?: string;
  status?: PostStatus;
  sortBy?: PostSortBy;
  page?: number;
  limit?: number;
}
