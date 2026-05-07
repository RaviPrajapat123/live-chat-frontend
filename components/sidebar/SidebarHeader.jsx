"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import Avatar from "@/components/ui/Avatar";
import IconButton from "@/components/ui/IconButton";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ProfileModal from "@/components/modals/ProfileModal";
import useAuthStore from "@/store/authStore";
import useChatStore from "@/store/chatStore";
import { disconnectSocket } from "@/socket";

const BellIcon = ({ active }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
    >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
);

const LogoutIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
    >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
);

const requestNotificationPermission = async () => {

    if (typeof window === "undefined") return null;
    if (typeof Notification === "undefined") return null;

    if (Notification.permission === "granted") return "granted";
    if (Notification.permission === "denied") return "denied";

    try {
        return await Notification.requestPermission();
    } catch {
        return null;
    }
};

const SidebarHeader = () => {

    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);
    const reset = useChatStore((s) => s.reset);
    const sound = useChatStore((s) => s.sound);
    const toggleSound = useChatStore((s) => s.toggleSound);

    const [profileOpen, setProfileOpen] = useState(false);

    const handleLogout = () => {
        disconnectSocket();
        logout();
        reset();
        router.replace("/");
    };

    const handleEnableNotifications = async () => {

        const result = await requestNotificationPermission();
        if (result === "granted") {
            toast.success("Notifications enabled");
        } else if (result === "denied") {
            toast.error(
                "Notifications blocked. Enable them in browser settings."
            );
        } else if (!result) {
            toast.error("Notifications not supported here");
        }
    };

    if (!user) return null;

    return (
        <>
            <div className="flex items-center gap-2 border-b border-slate-200 px-2 py-2 dark:border-slate-800 sm:gap-3 sm:px-4 sm:py-3">
                <Avatar name={user.name} src={user.avatar} online size="md" />
                <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                        {user.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                    </p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                    <ThemeToggle />
                    <IconButton
                        title="Profile settings"
                        onClick={() => setProfileOpen(true)}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                        >
                            <circle cx="12" cy="12" r="3" />
                            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                        </svg>
                    </IconButton>
                    <IconButton
                        title={sound ? "Mute sounds" : "Unmute sounds"}
                        onClick={toggleSound}
                    >
                        <BellIcon active={sound} />
                    </IconButton>
                    <IconButton
                        title="Enable browser notifications"
                        onClick={handleEnableNotifications}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                    </IconButton>
                    <IconButton
                        title="Logout"
                        variant="danger"
                        onClick={handleLogout}
                    >
                        <LogoutIcon />
                    </IconButton>
                </div>
            </div>
            {profileOpen && (
                <ProfileModal onClose={() => setProfileOpen(false)} />
            )}
        </>
    );
};

export default SidebarHeader;
