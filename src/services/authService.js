import httpRequest from "@/utils/httpRequest";

// mode là "login" hoặc "register"
export const authenticate = async (mode, body) => {
  const data = await httpRequest(`/auth/${mode}`, { method: "POST", body });
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
};

export const getMe = () => httpRequest("/auth/me");

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
