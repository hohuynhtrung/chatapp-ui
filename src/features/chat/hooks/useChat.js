import { useEffect, useRef, useState } from "react";
import * as api from "@/services/chatService";
import { createPusher } from "@/services/pusher";

const addMessage = (thread, message) =>
  thread.id !== message.conversationId ||
  thread.items.some((m) => m.id === message.id)
    ? thread
    : { ...thread, items: [...thread.items, message] };

// cập nhật tin bị sửa hoặc thu hồi, và đoạn trích ở các tin trả lời nó
const updateMessage = (thread, message) =>
  thread.id !== message.conversationId
    ? thread
    : {
        ...thread,
        items: thread.items.map((m) => {
          if (m.id === message.id) return message;
          if (m.replyTo?.id !== message.id) return m;
          return {
            ...m,
            replyTo: {
              ...m.replyTo,
              content: message.content,
              fileName: message.fileName,
              deletedAt: message.deletedAt,
            },
          };
        }),
      };

export default function useChat() {
  const [me] = useState(() => JSON.parse(localStorage.getItem("user")));
  const [list, setList] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState({ id: null, items: [], hasMore: false });
  const [error, setError] = useState("");
  const [typing, setTyping] = useState({});
  const [online, setOnline] = useState(() => new Set());
  const activeRef = useRef(null);

  const showError = (err) => setError(err.message);
  const reload = () => api.getConversations().then(setList).catch(showError);

  useEffect(() => {
    reload();
    const pusher = createPusher();
    const channel = pusher.subscribe(`private-user-${me.id}`);
    const presence = pusher.subscribe("presence-online");
    const timers = {};

    const stopTyping = (key) => {
      clearTimeout(timers[key]);
      delete timers[key];
      setTyping((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
    };

    channel.bind("message:new", async (message) => {
      stopTyping(`${message.conversationId}:${message.senderId}`);
      setThread((prev) => addMessage(prev, message));
      if (message.conversationId === activeRef.current) {
        await api.markRead(message.conversationId).catch(showError);
      }
      reload();
    });
    channel.bind("message:updated", (message) => {
      setThread((prev) => updateMessage(prev, message));
      reload();
    });
    channel.bind("conversation:changed", reload);

    channel.bind(
      "conversation:read",
      ({ conversationId, userId, messageId }) => {
        setList((prev) =>
          prev.map((c) =>
            c.id !== conversationId
              ? c
              : {
                  ...c,
                  members: c.members.map((u) =>
                    u.id === userId
                      ? { ...u, lastReadMessageId: messageId }
                      : u,
                  ),
                },
          ),
        );
      },
    );

    channel.bind("typing", ({ conversationId, userId }) => {
      const key = `${conversationId}:${userId}`;
      clearTimeout(timers[key]);
      setTyping((prev) => ({ ...prev, [key]: true }));
      timers[key] = setTimeout(() => stopTyping(key), 3000);
    });

    presence.bind("pusher:subscription_succeeded", (members) => {
      const ids = new Set();
      members.each((m) => ids.add(Number(m.id)));
      setOnline(ids);
    });
    presence.bind("pusher:member_added", (m) =>
      setOnline((prev) => new Set(prev).add(Number(m.id))),
    );
    presence.bind("pusher:member_removed", (m) =>
      setOnline((prev) => {
        const next = new Set(prev);
        next.delete(Number(m.id));
        return next;
      }),
    );

    return () => {
      Object.values(timers).forEach(clearTimeout);
      pusher.disconnect();
    };
  }, [me.id]);

  useEffect(() => {
    activeRef.current = activeId;
    if (!activeId) return;
    let ignore = false;
    api
      .getMessages(activeId)
      .then(async (data) => {
        if (ignore) return;
        setThread({ id: activeId, ...data });
        await api.markRead(activeId);
        reload();
      })
      .catch(showError);
    return () => {
      ignore = true;
    };
  }, [activeId]);

  const found = list.find((c) => c.id === activeId);
  const loaded = thread.id === activeId;
  const active = found && {
    ...found,
    messages: loaded ? thread.items : [],
    hasMore: loaded && thread.hasMore,
  };

  const getPeer = (c) => c.members.find((u) => u.id !== me.id);
  const getTitle = (c) =>
    c.type === "GROUP" ? c.name : (getPeer(c)?.name ?? "");
  const contacts = list
    .filter((c) => c.type === "DIRECT" && c.lastMessage)
    .map(getPeer);

  const loadMore = async () => {
    const { id, items } = thread;
    try {
      const data = await api.getMessages(id, items[0].id);
      setThread((prev) =>
        prev.id === id && prev.items[0]?.id === items[0].id
          ? { id, items: [...data.items, ...prev.items], hasMore: data.hasMore }
          : prev,
      );
    } catch (err) {
      showError(err);
    }
  };

  const open = (c) => {
    setList((prev) => [c, ...prev.filter((x) => x.id !== c.id)]);
    setActiveId(c.id);
    setError("");
  };
  const openDirect = (userId) =>
    api.createDirect(userId).then(open).catch(showError);
  const createGroup = (name, ids) => api.createGroup(name, ids).then(open);
  const addMembers = (id, ids) => api.addMembers(id, ids).then(reload);
  const renameGroup = (id, name) =>
    api.renameGroup(id, name).then(reload).catch(showError);
  const removeMember = (id, userId) =>
    api.removeMember(id, userId).then(reload).catch(showError);
  const leaveGroup = (id) =>
    api
      .removeMember(id, me.id)
      .then(() => {
        setActiveId(null);
        reload();
      })
      .catch(showError);

  const notifyTyping = () =>
    activeRef.current && api.sendTyping(activeRef.current).catch(() => {});

  // payload: { content, file, replyToId }
  const sendMessage = async (payload) => {
    try {
      const message = await api.sendMessage(found.id, payload);
      setThread((prev) => addMessage(prev, message));
      setError("");
      reload();
    } catch (err) {
      showError(err);
      throw err;
    }
  };

  const editMessage = async (messageId, content) => {
    try {
      const message = await api.editMessage(found.id, messageId, content);
      setThread((prev) => updateMessage(prev, message));
      setError("");
      reload();
    } catch (err) {
      showError(err);
      throw err;
    }
  };

  const deleteMessage = (messageId) =>
    api
      .deleteMessage(found.id, messageId)
      .then((message) => {
        setThread((prev) => updateMessage(prev, message));
        reload();
      })
      .catch(showError);

  return {
    me,
    list,
    active,
    error,
    contacts,
    typing,
    online,
    setActiveId,
    getTitle,
    getPeer,
    loadMore,
    sendMessage,
    editMessage,
    deleteMessage,
    notifyTyping,
    openDirect,
    createGroup,
    addMembers,
    renameGroup,
    removeMember,
    leaveGroup,
  };
}
