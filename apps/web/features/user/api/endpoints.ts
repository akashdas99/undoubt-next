export const userEndpoints = {
  session: "/auth/session",
  top: "/contributors",
  byUserName: (userName: string) => `/users/${encodeURIComponent(userName)}`,
  profilePicture: (id: string) => `/users/${id}/profile-picture`,
} as const;
