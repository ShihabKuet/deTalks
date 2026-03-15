// config/site.ts
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "My Blog",
  nameBn: process.env.NEXT_PUBLIC_APP_NAME_BN ?? "আমার ব্লগ",
  description: process.env.NEXT_PUBLIC_APP_DESCRIPTION ?? "Technical writings, tutorials, literature & daily affairs",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/og-default.jpg",
  links: {
    twitter: "https://twitter.com/yourblog",
    github: "https://github.com/yourblog",
  },
  categories: [
    { name: "Technical Writing",   nameBn: "প্রযুক্তি লেখা",   slug: "technical-writing",  color: "#6366f1", icon: "Code2" },
    { name: "Coding Tutorial",     nameBn: "কোডিং টিউটোরিয়াল", slug: "coding-tutorial",    color: "#0ea5e9", icon: "Terminal" },
    { name: "Daily Affairs",       nameBn: "দৈনন্দিন বিষয়",    slug: "daily-affairs",      color: "#f59e0b", icon: "Sun" },
    { name: "Personal Writing",    nameBn: "ব্যক্তিগত লেখা",   slug: "personal-writing",   color: "#ec4899", icon: "PenLine" },
    { name: "Articles",            nameBn: "প্রবন্ধ",           slug: "articles",           color: "#10b981", icon: "FileText" },
    { name: "Literature",          nameBn: "সাহিত্য",           slug: "literature",         color: "#8b5cf6", icon: "BookOpen" },
  ],
  locales: ["en", "bn"] as const,
  defaultLocale: "en" as const,
  postsPerPage: 12,
  featuredPostsCount: 5,
};

export type SiteConfig = typeof siteConfig;
