"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import EmptyState from "./EmptyState";
import api from "@/services/api";
import { getSocket } from "@/socket";
import useAuthStore from "@/store/authStore";
import useChatStore from "@/store/chatStore";

const ChatWindow = () => {

    const user = useAuthStore((s) => s.user);

    const chats = useChatStore((s) => s.chats);
    const activeChatId = useChatStore((s) => s.activeChatId);
    const messagesByChat = useChatStore((s) => s.messagesByChat);
    const onlineUsers = useChatStore((s) => s.onlineUsers);
    const typingUsers = useChatStore((s) => s.typingUsers);
    const loadingMessages = useChatStore((s) => s.loadingMessages);
    const setMessagesForChat = useChatStore(
        (s) => s.setMessagesForChat
    );
    const setLoadingMessages = useChatStore(
        (s) => s.setLoadingMessages
    );
    const markChatRead = useChatStore((s) => s.markChatRead);
    const editDraft = useChatStore((s) => s.editDraft);

    const activeChat = chats.find((c) => c._id === activeChatId);

    useEffect(() => {

        if (!activeChatId || !user?._id) return;

        const socket = getSocket();
        socket.emit("join_chat", activeChatId);
        socket.emit("chat_seen", {
            chatId: activeChatId,
            userId: user._id
        });
        markChatRead(activeChatId);

        let cancelled = false;

        const loadMessages = async () => {

            setLoadingMessages(true);
            try {
                const { data } = await api.get(
                    `/api/message/${activeChatId}`
                );
                if (cancelled) return;
                setMessagesForChat(activeChatId, data || []);
            } catch (err) {
                if (cancelled) return;
                toast.error(
                    err?.response?.data?.message ||
                        "Failed to load messages"
                );
            } finally {
                if (!cancelled) setLoadingMessages(false);
            }
        };

        loadMessages();

        return () => {
            cancelled = true;
            getSocket().emit("leave_chat", activeChatId);
        };
    }, [
        activeChatId,
        user?._id,
        setMessagesForChat,
        setLoadingMessages,
        markChatRead
    ]);

    if (!user) return null;

    if (!activeChat) {
        return <EmptyState />;
    }

    const messages = messagesByChat[activeChat._id] || [];
    const typingUser = typingUsers[activeChat._id];

    return (
        <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-gradient-to-br from-slate-50 to-indigo-50/50 dark:from-slate-950 dark:to-slate-900">
            <ChatHeader
                chat={activeChat}
                currentUserId={user._id}
                onlineUsers={onlineUsers}
                typingUser={typingUser}
            />
            <MessageList
                messages={messages}
                loading={loadingMessages}
                currentUserId={user._id}
                isGroup={!!activeChat.isGroup}
                typingUser={typingUser}
                chatMembers={activeChat.members}
            />
            <MessageInput
                key={`${activeChat._id}-${editDraft?._id || "compose"}`}
                chatId={activeChat._id}
                user={user}
            />
        </section>
    );
};

export default ChatWindow;
