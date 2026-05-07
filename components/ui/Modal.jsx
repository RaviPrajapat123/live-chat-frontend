"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";

const Modal = ({
    open,
    onClose,
    title,
    children,
    footer,
    size = "md"
}) => {

    useEffect(() => {

        if (!open) return;

        const onKey = (e) => {
            if (e.key === "Escape") onClose?.();
        };
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [open, onClose]);

    if (!open) return null;

    const sizes = {
        sm: "sm:max-w-sm",
        md: "sm:max-w-md",
        lg: "sm:max-w-xl"
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
            <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <div
                role="dialog"
                aria-modal="true"
                className={cn(
                    "relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-2xl ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10 sm:max-h-[85vh] sm:rounded-2xl",
                    "pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-0",
                    sizes[size]
                )}
            >
                {title && (
                    <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                            {title}
                        </h3>
                        <button
                            type="button"
                            onClick={onClose}
                            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-md"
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
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                )}
                <div className="px-5 py-4 overflow-y-auto scrollbar-thin">
                    {children}
                </div>
                {footer && (
                    <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:flex-row sm:justify-end sm:px-5">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Modal;
