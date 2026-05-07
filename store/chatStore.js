import { create } from "zustand";

const useChatStore = create((set, get) => ({

    chats: [],
    users: [],
    activeChatId: null,
    messagesByChat: {},
    onlineUsers: [],
    typingUsers: {},
    unreadCounts: {},
    loadingMessages: false,
    sound: true,
    replyDraft: null,
    editDraft: null,

    setChats: (chats) => set({ chats }),

    upsertChat: (chat) =>
        set((state) => {

            const idx = state.chats.findIndex(
                (c) => c._id === chat._id
            );
            if (idx === -1) {
                return { chats: [chat, ...state.chats] };
            }
            const next = [...state.chats];
            next[idx] = { ...next[idx], ...chat };
            return { chats: next };
        }),

    setUsers: (users) => set({ users }),

    addUser: (newUser) =>
        set((state) => {

            if (!newUser?._id) return state;
            if (state.users.some((u) => u._id === newUser._id)) {
                return state;
            }
            return { users: [newUser, ...state.users] };
        }),

    setActiveChatId: (id) =>
        set((state) => ({
            activeChatId: id,
            unreadCounts: id
                ? { ...state.unreadCounts, [id]: 0 }
                : state.unreadCounts,
            replyDraft: null,
            editDraft: null
        })),

    setMessagesForChat: (chatId, messages) =>
        set((state) => ({
            messagesByChat: {
                ...state.messagesByChat,
                [chatId]: messages
            }
        })),

    setLoadingMessages: (v) =>
        set({ loadingMessages: v }),

    appendMessage: (message) =>
        set((state) => {

            const chatId = message.chatId;
            const existing =
                state.messagesByChat[chatId] || [];

            if (existing.some((m) => m._id === message._id)) {
                return state;
            }

            const nextMessages = [...existing, message];

            const updatedChats = state.chats
                .map((c) =>
                    c._id === chatId
                        ? {
                            ...c,
                            lastMessage: message,
                            updatedAt: message.createdAt
                        }
                        : c
                )
                .sort(
                    (a, b) =>
                        new Date(b.updatedAt || 0) -
                        new Date(a.updatedAt || 0)
                );

            const isActive = state.activeChatId === chatId;
            const senderId =
                typeof message.sender === "object"
                    ? message.sender?._id
                    : message.sender;

            const isOwn =
                senderId === message.__currentUserId;

            const unread =
                !isActive && !isOwn
                    ? {
                        ...state.unreadCounts,
                        [chatId]:
                            (state.unreadCounts[chatId] || 0) + 1
                    }
                    : state.unreadCounts;

            return {
                messagesByChat: {
                    ...state.messagesByChat,
                    [chatId]: nextMessages
                },
                chats: updatedChats,
                unreadCounts: unread
            };
        }),

    updateMessage: (updated) =>
        set((state) => {

            const chatId = updated.chatId;
            const existing = state.messagesByChat[chatId];
            if (!existing) return state;

            const nextMessages = existing.map((m) =>
                m._id === updated._id ? { ...m, ...updated } : m
            );

            const isLast =
                existing[existing.length - 1]?._id === updated._id;

            const updatedChats = isLast
                ? state.chats.map((c) =>
                    c._id === chatId
                        ? { ...c, lastMessage: updated }
                        : c
                )
                : state.chats;

            return {
                messagesByChat: {
                    ...state.messagesByChat,
                    [chatId]: nextMessages
                },
                chats: updatedChats
            };
        }),

    updateUserEverywhere: (updatedUser) =>
        set((state) => {

            if (!updatedUser?._id) return state;

            const userId = updatedUser._id;

            const users = state.users.map((u) =>
                u._id === userId ? { ...u, ...updatedUser } : u
            );

            const chats = state.chats.map((c) => {

                let changed = false;
                const members = c.members?.map((m) => {
                    if (m._id === userId) {
                        changed = true;
                        return { ...m, ...updatedUser };
                    }
                    return m;
                });
                if (!changed) return c;
                return { ...c, members };
            });

            const messagesByChat = { ...state.messagesByChat };
            Object.keys(messagesByChat).forEach((chatId) => {
                messagesByChat[chatId] = messagesByChat[chatId].map(
                    (m) => {
                        const senderId =
                            typeof m.sender === "object"
                                ? m.sender?._id
                                : m.sender;
                        if (senderId === userId && typeof m.sender === "object") {
                            return {
                                ...m,
                                sender: { ...m.sender, ...updatedUser }
                            };
                        }
                        return m;
                    }
                );
            });

            return { users, chats, messagesByChat };
        }),

    setOnlineUsers: (ids) => set({ onlineUsers: ids || [] }),

    setTyping: (chatId, user) =>
        set((state) => ({
            typingUsers: {
                ...state.typingUsers,
                [chatId]: user
            }
        })),

    clearTyping: (chatId) =>
        set((state) => {
            const next = { ...state.typingUsers };
            delete next[chatId];
            return { typingUsers: next };
        }),

    markChatRead: (chatId) =>
        set((state) => ({
            unreadCounts: {
                ...state.unreadCounts,
                [chatId]: 0
            }
        })),

    markChatSeenBy: (chatId, userId) =>
        set((state) => {

            const list = state.messagesByChat[chatId];
            if (!list) return state;
            return {
                messagesByChat: {
                    ...state.messagesByChat,
                    [chatId]: list.map((m) =>
                        m.seenBy?.includes(userId)
                            ? m
                            : {
                                ...m,
                                seenBy: [
                                    ...(m.seenBy || []),
                                    userId
                                ]
                            }
                    )
                }
            };
        }),

    toggleSound: () => set((s) => ({ sound: !s.sound })),

    setReplyDraft: (message) => set({ replyDraft: message, editDraft: null }),

    clearReplyDraft: () => set({ replyDraft: null }),

    setEditDraft: (message) => set({ editDraft: message, replyDraft: null }),

    clearEditDraft: () => set({ editDraft: null }),

    reset: () =>
        set({
            chats: [],
            users: [],
            activeChatId: null,
            messagesByChat: {},
            onlineUsers: [],
            typingUsers: {},
            unreadCounts: {},
            replyDraft: null,
            editDraft: null
        }),

    activeChat: () => {

        const { chats, activeChatId } = get();
        return chats.find((c) => c._id === activeChatId) || null;
    }
}));

export default useChatStore;
