export const cn = (...classes) =>
    classes.filter(Boolean).join(" ");

export const formatTime = (iso) => {

    if (!iso) return "";
    try {
        const d = new Date(iso);
        return d.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    } catch {
        return "";
    }
};

export const formatRelative = (iso) => {

    if (!iso) return "";
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now - d;
    const minutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "now";
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return d.toLocaleDateString();
};

export const initialsOf = (name = "") => {

    return (
        name
            .trim()
            .split(/\s+/)
            .map((p) => p[0])
            .filter(Boolean)
            .slice(0, 2)
            .join("")
            .toUpperCase() || "?"
    );
};

export const chatDisplayName = (chat, currentUserId) => {

    if (!chat) return "";
    if (chat.isGroup) return chat.groupName || "Untitled group";
    const partner = chat.members?.find(
        (m) => m._id !== currentUserId
    );
    return partner?.name || "Unknown";
};

export const chatPartner = (chat, currentUserId) => {

    if (!chat || chat.isGroup) return null;
    return chat.members?.find(
        (m) => m._id !== currentUserId
    );
};

export const truncate = (text, max = 60) => {

    if (!text) return "";
    return text.length > max ? text.slice(0, max) + "…" : text;
};

export const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
