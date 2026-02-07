import { http } from "./http";

export const authApi = {
  login: ({ email, password }) =>
    http("/api/auth/login", { method: "POST", body: { email, password } }),
  register: ({ name, email, password, role }) =>
    http("/api/auth/register", { method: "POST", body: { name, email, password, role } }),
  bootstrapAdmin: ({ name, email, password }) =>
    http("/api/auth/bootstrap-admin", { method: "POST", body: { name, email, password } }),
};
