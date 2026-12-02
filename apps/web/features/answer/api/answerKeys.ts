export const answerKeys = {
  all: () => ["answers"] as const,
  list: (slug: string) => [...answerKeys.all(), "list", slug] as const,
} as const;
