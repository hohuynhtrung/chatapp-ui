import httpRequest from "@/utils/httpRequest";

export const getUserByCode = (code) => httpRequest(`/users/${code}`);

export const getConversations = () => httpRequest("/conversations");

export const createDirect = (userId) =>
  httpRequest("/conversations/direct", { method: "POST", body: { userId } });

export const createGroup = (name, memberIds) =>
  httpRequest("/conversations/group", {
    method: "POST",
    body: { name, memberIds },
  });

export const addMembers = (id, memberIds) =>
  httpRequest(`/conversations/${id}/members`, {
    method: "POST",
    body: { memberIds },
  });

export const getMessages = (id, before) =>
  httpRequest(
    `/conversations/${id}/messages${before ? `?before=${before}` : ""}`,
  );

export const sendMessage = (id, content) =>
  httpRequest(`/conversations/${id}/messages`, {
    method: "POST",
    body: { content },
  });

export const markRead = (id) =>
  httpRequest(`/conversations/${id}/read`, { method: "POST" });

export const renameGroup = (id, name) =>
  httpRequest(`/conversations/${id}`, { method: "PATCH", body: { name } });

export const removeMember = (id, userId) =>
  httpRequest(`/conversations/${id}/members/${userId}`, { method: "DELETE" });

export const sendTyping = (id) =>
  httpRequest(`/conversations/${id}/typing`, { method: "POST" });
