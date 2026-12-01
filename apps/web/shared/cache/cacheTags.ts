/**
 * Cache tag factory for centralized, type-safe Next.js cache tag management.
 * Use these with cacheTag() / revalidateTag().
 */

export const cacheTags = {
  users: {
    profile: () => "users:profile" as const,
  },
  questions: {
    content: (slug: string) => `questionContent:${slug}` as const,
  },
} as const;
