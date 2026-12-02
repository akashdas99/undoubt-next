export const answerEndpoints = {
  list: (slug: string) => `/questions/${encodeURIComponent(slug)}/answers`,
  create: (slug: string) => `/questions/${encodeURIComponent(slug)}/answers`,
  update: (id: string) => `/answers/${id}`,
  delete: (id: string) => `/answers/${id}`,
} as const;
