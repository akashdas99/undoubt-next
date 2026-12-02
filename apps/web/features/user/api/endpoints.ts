export const userEndpoints = {
  me: "/users/me",
  byId: (id: string) => `/users/${id}`,
  top: "/users/top",
  profilePicture: (id: string) => `/users/${id}/profile-picture`,
} as const;
