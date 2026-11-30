export const questionEndpoints = {
  list: "/questions",
  slugs: "/questions/slugs",
  bySlug: (slug: string) => `/questions/${encodeURIComponent(slug)}`,
  content: (slug: string) => `/questions/${encodeURIComponent(slug)}/content`,
  stats: (slug: string) => `/questions/${encodeURIComponent(slug)}/stats`,
  create: "/questions",
  update: (id: string) => `/questions/${id}`,
  delete: (id: string) => `/questions/${id}`,
  vote: (id: string) => `/questions/${id}/vote`,
} as const;
