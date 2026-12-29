export const userEndpoints = {
  me: "/users/me",
  top: "/users/top",
  profilePicture: (id: string) => `/users/${id}/profile-picture`,
} as const;
