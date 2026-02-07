import { http } from "./http";

export const doctorsApi = {
  list: ({ token }) => http("/api/doctors", { token }),
  me: ({ token }) => http("/api/doctors/me", { token }),
  updateMe: ({ token, patch }) =>
    http("/api/doctors/me", { method: "PATCH", body: patch, token }),
  create: ({ token, payload }) =>
    http("/api/doctors", { method: "POST", body: payload, token }),
};
