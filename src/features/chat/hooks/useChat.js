import { useEffect, useState } from "react";
import * as api from "@/services/chatService";
import { createPusher } from "@/services/pusher";

export default function useChat() {
  const [me] = useState(() => JSON.parse(localStorage.getItem("user")));
  const [users, setUsers] = useState([]);
  const [list, setList] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState({ id: null, items: [] });
  const [error, setError] = useState("");

  const showError = (err) => setError(err.message);
  const putOnTop = (c) =>
    setList((prev) => [c, ...prev.filter((x) => x.id !== c.id)]);

  useEffect(() => {
    api.getConversations().then(setList).catch(showError);
  }, [me.id]);

  useEffect(() => {
    const pusher = createPusher();
    const channel = pusher.subscribe(`private-user-${me.id}`);
    const reload = () => api.getConversations().then(setList).catch(showError);

    channel.bind("message:new", (message) => {
      setThread((prev) => addMessage(prev, message));
      reload();
    });
    channel.bind("conversation:new", reload);

    return () => pusher.disconnect();
  }, [me.id]);

  useEffect(() => {
    if (!activeId) return;
    let ignore = false;
    api
      .getMessages(activeId)
      .then((items) => !ignore && setThread({ id: activeId, items }))
      .catch(showError);
    return () => {
      ignore = true;
    };
  }, [activeId]);

  const addMessage = (thread, message) =>
    thread.id !== message.conversationId ||
    thread.items.some((m) => m.id === message.id)
      ? thread
      : { ...thread, items: [...thread.items, message] };

  const found = list.find((c) => c.id === activeId);
  const active = found && {
    ...found,
    messages: thread.id === activeId ? thread.items : [],
  };

  const getPeer = (c) => c.members.find((u) => u.id !== me.id);
  const contacts = list
    .filter((c) => c.type === "DIRECT" && c.lastMessage)
    .map(getPeer);
  const getTitle = (c) =>
    c.type === "GROUP" ? c.name : (getPeer(c)?.name ?? "");

  const open = (c) => {
    putOnTop(c);
    setActiveId(c.id);
    setError("");
  };
  const openDirect = (userId) =>
    api.createDirect(userId).then(open).catch(showError);

  const createGroup = (name, ids) => api.createGroup(name, ids).then(open);

  const addMembers = (id, ids) => api.addMembers(id, ids).then(putOnTop);

  const sendMessage = async (content) => {
    try {
      const message = await api.sendMessage(found.id, content);
      setThread((prev) => addMessage(prev, message));
      putOnTop({ ...found, lastMessage: message });
      setError("");
    } catch (err) {
      showError(err);
      throw err;
    }
  };

  return {
    me,
    contacts,
    users,
    list,
    active,
    error,
    setActiveId,
    getTitle,
    openDirect,
    createGroup,
    addMembers,
    sendMessage,
  };
}
