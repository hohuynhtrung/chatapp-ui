import httpRequest from "@/utils/httpRequest";
import { clearSession } from "@/utils/tokenManager";

// mode là "login" hoặc "register"
export const authenticate = async (mode, body) => {
  const data = await httpRequest(`/auth/${mode}`, { method: "POST", body });
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
};

export const getMe = () => httpRequest("/auth/me");

export const logout = () => {
  fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  }).catch(() => {});
  clearSession();
};

const saveUser = (user) => {
  localStorage.setItem("user", JSON.stringify(user));
  return user;
};

export const updateProfile = (name) =>
  httpRequest("/users/me", { method: "PATCH", body: { name } }).then(saveUser);

export const changePassword = (currentPassword, newPassword) =>
  httpRequest("/users/me/password", {
    method: "PATCH",
    body: { currentPassword, newPassword },
  });

export const uploadAvatar = (file) => {
  const body = new FormData();
  body.append("avatar", file);
  return httpRequest("/users/me/avatar", { method: "POST", body }).then(
    saveUser,
  );
};
