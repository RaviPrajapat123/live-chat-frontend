import { cn } from "@/lib/utils";

const IconButton = ({
    children,
    title,
    onClick,
    type = "button",
    disabled = false,
    variant = "ghost",
    className = ""
}) => {

    const variants = {
        ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
        danger: "text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40",
        primary: "bg-gradient-to-br from-indigo-600 to-violet-600 text-white hover:shadow-lg",
        soft: "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
    };

    return (
        <button
            type={type}
            title={title}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                "inline-flex items-center justify-center rounded-lg p-2 transition disabled:opacity-50 disabled:cursor-not-allowed active:scale-95",
                variants[variant],
                className
            )}
        >
            {children}
        </button>
    );
};

export default IconButton;
