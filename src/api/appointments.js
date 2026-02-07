import { http } from "./http";

export const appointmentsApi = {
  list: ({ token }) => http("/api/appointments", { token }),
  create: ({ token, payload }) =>
    http("/api/appointments", { method: "POST", body: payload, token }),
  update: ({ token, id, patch }) =>
    http(`/api/appointments/${id}`, { method: "PATCH", body: patch, token }),
};
