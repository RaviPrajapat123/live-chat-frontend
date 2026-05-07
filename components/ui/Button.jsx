import { cn } from "@/lib/utils";

const Button = ({
    children,
    type = "button",
    variant = "primary",
    size = "md",
    disabled = false,
    onClick,
    className = ""
}) => {

    const base =
        "inline-flex items-center justify-center font-semibold rounded-lg transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
        primary:
            "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200 hover:shadow-xl hover:from-indigo-700 hover:to-violet-700 dark:shadow-indigo-950",
        secondary:
            "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700",
        ghost:
            "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
        danger:
            "bg-rose-600 text-white hover:bg-rose-700 shadow-lg shadow-rose-200 dark:shadow-rose-950"
    };

    const sizes = {
        sm: "px-3 py-1.5 text-xs",
        md: "px-4 py-2 text-sm",
        lg: "px-5 py-2.5 text-sm"
    };

    return (
        <button
            type={type}
            disabled={disabled}
            onClick={onClick}
            className={cn(
                base,
                variants[variant],
                sizes[size],
                className
            )}
        >
            {children}
        </button>
    );
};

export default Button;
