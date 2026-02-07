import { http } from "./http";

export const patientsApi = {
  list: ({ token }) => http("/api/patients", { token }),
  me: ({ token }) => http("/api/patients/me", { token }),
  updateMe: ({ token, patch }) =>
    http("/api/patients/me", { method: "PATCH", body: patch, token }),
  create: ({ token, payload }) =>
    http("/api/patients", { method: "POST", body: payload, token }),
};
