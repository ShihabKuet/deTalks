// types/user.ts

export type Role = "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "AUTHOR" | "READER";

export interface UserProfile {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  bio?: string | null;
  website?: string | null;
  twitter?: string | null;
  github?: string | null;
  role: Role;
  locale: string;
  createdAt: string;
  _count?: {
    posts: number;
    comments: number;
  };
}

export interface SessionUser {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  role: Role;
}
