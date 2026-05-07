"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import {
    connectSocket,
    disconnectSocket,
    getSocket
} from "@/socket";
import useAuthStore from "@/store/authStore";
import useChatStore from "@/store/chatStore";
import { chatDisplayName, truncate } from "@/lib/utils";

const playPing = () => {

    if (typeof window === "undefined") return;
    try {
        const Ctx =
            window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(880, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(
            440,
            ctx.currentTime + 0.15
        );
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(
            0.05,
            ctx.currentTime + 0.02
        );
        g.gain.exponentialRampToValueAtTime(
            0.0001,
            ctx.currentTime + 0.2
        );
        o.connect(g);
        g.connect(ctx.destination);
        o.start(ctx.currentTime);
        o.stop(ctx.currentTime + 0.2);
    } catch {
        // ignore
    }
};

const showBrowserNotification = (title, body) => {

    if (
        typeof window === "undefined" ||
        typeof Notification === "undefined"
    ) {
        return;
    }
    if (Notification.permission !== "granted") return;
    if (!document.hidden) return;

    try {
        new Notification(title, {
            body,
            icon: "/favicon.ico"
        });
    } catch {
        // ignore
    }
};

const useChatSocket = () => {

    const user = useAuthStore((s) => s.user);
    const handlersRef = useRef(null);

    const patchAuthUser = useAuthStore((s) => s.patchUser);

    const {
        appendMessage,
        setOnlineUsers,
        setTyping,
        clearTyping,
        markChatSeenBy,
        upsertChat,
        addUser,
        updateMessage,
        updateUserEverywhere
    } = useChatStore();

    useEffect(() => {

        if (!user?._id) return;

        const socket = connectSocket(user._id);

        const handleOnline = (ids) => setOnlineUsers(ids);

        const handleReceive = (raw) => {

            const message = {
                ...raw,
                __currentUserId: user._id
            };

            const senderId =
                typeof raw.sender === "object"
                    ? raw.sender?._id
                    : raw.sender;
            const isOwn = senderId === user._id;

            appendMessage(message);

            if (isOwn) return;

            const state = useChatStore.getState();
            const isActive = state.activeChatId === raw.chatId;
            const chat = state.chats.find(
                (c) => c._id === raw.chatId
            );
            const senderName =
                typeof raw.sender === "object"
                    ? raw.sender?.name
                    : "Someone";
            const chatTitle = chat
                ? chatDisplayName(chat, user._id)
                : "New message";
            const preview = raw.deleted
                ? "Message deleted"
                : raw.text
                ? truncate(raw.text, 60)
                : raw.image
                ? "📷 Photo"
                : "New message";

            if (!isActive) {

                if (state.sound) playPing();

                toast.custom(
                    (t) => (
                        <button
                            type="button"
                            onClick={() => toast.dismiss(t.id)}
                            className={`pointer-events-auto bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex flex-col items-start gap-0.5 max-w-xs ${
                                t.visible ? "animate-in" : "animate-out"
                            }`}
                        >
                            <span className="text-xs text-indigo-300 font-semibold">
                                {chatTitle}
                                {chat?.isGroup ? ` · ${senderName}` : ""}
                            </span>
                            <span className="text-sm text-left">
                                {preview}
                            </span>
                        </button>
                    ),
                    { duration: 3500 }
                );

                showBrowserNotification(
                    chat?.isGroup
                        ? `${chatTitle} · ${senderName}`
                        : chatTitle,
                    preview
                );
            }
        };

        const handleTyping = ({ chatId, user: u }) => {

            if (u?._id === user._id) return;
            setTyping(chatId, u);
        };

        const handleStopTyping = ({ chatId }) => {

            clearTyping(chatId);
        };

        const handleSeen = ({ chatId, userId }) => {

            if (userId === user._id) return;
            markChatSeenBy(chatId, userId);
        };

        const handleChatCreated = (chat) => {

            upsertChat(chat);
        };

        const handleUserRegistered = (newUser) => {

            if (!newUser?._id) return;
            if (newUser._id === user._id) return;
            addUser(newUser);
        };

        const handleMessageUpdated = (updated) => {

            if (!updated?._id) return;
            updateMessage(updated);
        };

        const handleUserUpdated = (updatedUser) => {

            if (!updatedUser?._id) return;

            if (updatedUser._id === user._id) {
                patchAuthUser(updatedUser);
            }
            updateUserEverywhere(updatedUser);
        };

        socket.on("online_users", handleOnline);
        socket.on("receive_message", handleReceive);
        socket.on("typing", handleTyping);
        socket.on("stop_typing", handleStopTyping);
        socket.on("chat_seen", handleSeen);
        socket.on("chat_created", handleChatCreated);
        socket.on("user_registered", handleUserRegistered);
        socket.on("message_updated", handleMessageUpdated);
        socket.on("user_updated", handleUserUpdated);

        handlersRef.current = {
            handleOnline,
            handleReceive,
            handleTyping,
            handleStopTyping,
            handleSeen,
            handleChatCreated,
            handleUserRegistered,
            handleMessageUpdated,
            handleUserUpdated
        };

        return () => {
            socket.off("online_users", handleOnline);
            socket.off("receive_message", handleReceive);
            socket.off("typing", handleTyping);
            socket.off("stop_typing", handleStopTyping);
            socket.off("chat_seen", handleSeen);
            socket.off("chat_created", handleChatCreated);
            socket.off("user_registered", handleUserRegistered);
            socket.off("message_updated", handleMessageUpdated);
            socket.off("user_updated", handleUserUpdated);
        };
    }, [
        user?._id,
        appendMessage,
        setOnlineUsers,
        setTyping,
        clearTyping,
        markChatSeenBy,
        upsertChat,
        addUser,
        updateMessage,
        updateUserEverywhere,
        patchAuthUser
    ]);

    useEffect(() => {
        return () => disconnectSocket();
    }, []);

    return getSocket;
};

export default useChatSocket;
