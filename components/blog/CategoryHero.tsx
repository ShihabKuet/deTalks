// components/blog/CategoryHero.tsx
interface Props {
  category: {
    name: string;
    nameBn?: string | null;
    description?: string | null;
    color?: string | null;
    _count: { posts: number };
  };
}

export function CategoryHero({ category }: Props) {
  return (
    <section
      className="py-14 border-b border-gray-100 dark:border-zinc-800"
      style={{ background: category.color ? `${category.color}08` : undefined }}
    >
      <div className="container-narrow text-center">
        <div
          className="inline-block w-12 h-1.5 rounded-full mb-5"
          style={{ background: category.color ?? "#0ea5e9" }}
        />
        <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-zinc-50 mb-2">
          {category.name}
        </h1>
        {category.nameBn && (
          <p className="font-bengali text-xl text-gray-500 dark:text-zinc-400 mb-3">
            {category.nameBn}
          </p>
        )}
        {category.description && (
          <p className="text-gray-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
            {category.description}
          </p>
        )}
        <p className="text-sm text-gray-400 dark:text-zinc-500 mt-4">
          {category._count.posts} {category._count.posts === 1 ? "post" : "posts"}
        </p>
      </div>
    </section>
  );
}
