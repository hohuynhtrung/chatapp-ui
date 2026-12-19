import httpRequest from "@/utils/httpRequest";

export const getChats = () => httpRequest("/chatbot/chats");
export const createChat = () =>
  httpRequest("/chatbot/chats", { method: "POST" });
export const getMessages = (id) => httpRequest(`/chatbot/chats/${id}/messages`);
export const sendMessage = (id, content) =>
  httpRequest(`/chatbot/chats/${id}/messages`, {
    method: "POST",
    body: { content },
  });
export const updateChat = (id, data) =>
  httpRequest(`/chatbot/chats/${id}`, { method: "PATCH", body: data });
export const deleteChat = (id) =>
  httpRequest(`/chatbot/chats/${id}`, { method: "DELETE" });
