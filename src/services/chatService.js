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

export const getMessages = (id) => httpRequest(`/conversations/${id}/messages`);

export const sendMessage = (id, content) =>
  httpRequest(`/conversations/${id}/messages`, {
    method: "POST",
    body: { content },
  });
