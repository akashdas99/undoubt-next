export const questionKeys = {
  all: () => ["questions"] as const,
  lists: () => [...questionKeys.all(), "list"] as const,
  search: (keyword: string) =>
    [...questionKeys.all(), "search", keyword] as const,
  details: () => [...questionKeys.all(), "detail"] as const,
  detail: (slug: string) => [...questionKeys.details(), slug] as const,
  edits: () => [...questionKeys.all(), "edit"] as const,
  edit: (slug: string) => [...questionKeys.edits(), slug] as const,
  stats: (slug: string) => [...questionKeys.all(), "stats", slug] as const,
} as const;
