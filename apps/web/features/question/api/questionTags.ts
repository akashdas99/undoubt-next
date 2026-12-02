export const questionTags = {
  content: (slug: string) => `questionContent:${slug}` as const,
} as const;
