export const userKeys = {
  all: () => ["users"] as const,
  // Session profile for useProfile / SSR hydrate (no userId param)
  profile: () => [...userKeys.all(), "profile"] as const,
} as const;
