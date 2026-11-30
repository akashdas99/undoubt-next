/**
 * Query key factory for centralized, type-safe React Query key management.
 * Use these functions to generate consistent query keys across the app.
 */

export const queryKeys = {
  questions: {
    all: () => ["questions"] as const,
    lists: () => [...queryKeys.questions.all(), "list"] as const,
    list: (keyword: string = "", userId?: string | null) =>
      [...queryKeys.questions.lists(), keyword, userId] as const,
    search: (keyword: string) =>
      [...queryKeys.questions.all(), "search", keyword] as const,
    details: () => [...queryKeys.questions.all(), "detail"] as const,
    detail: (slug: string) => [...queryKeys.questions.details(), slug] as const,
    stats: (slug: string) =>
      [...queryKeys.questions.all(), "stats", slug] as const,
  },

  answers: {
    all: () => ["answers"] as const,
    list: (slug: string) => [...queryKeys.answers.all(), "list", slug] as const,
  },

  users: {
    all: () => ["users"] as const,
    // Session profile for useProfile / SSR hydrate (no userId param)
    profile: () => [...queryKeys.users.all(), "profile"] as const,
  },
} as const;
