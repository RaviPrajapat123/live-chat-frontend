import { cn, initialsOf } from "@/lib/utils";

const SIZES = {
    xs: "h-6 w-6 text-[10px]",
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    xl: "h-16 w-16 text-xl"
};

const DOT_SIZES = {
    xs: "h-1.5 w-1.5",
    sm: "h-2 w-2",
    md: "h-2.5 w-2.5",
    lg: "h-3 w-3",
    xl: "h-3.5 w-3.5"
};

const Avatar = ({
    name,
    src,
    online,
    size = "md",
    isGroup = false,
    className = ""
}) => {

    return (
        <div
            className={cn(
                "relative shrink-0",
                className
            )}
        >
            <div
                className={cn(
                    SIZES[size],
                    "rounded-full flex items-center justify-center font-semibold text-white shadow-sm overflow-hidden",
                    isGroup
                        ? "bg-gradient-to-br from-fuchsia-500 to-pink-600"
                        : "bg-gradient-to-br from-indigo-500 to-violet-600"
                )}
            >
                {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={src}
                        alt={name || "avatar"}
                        className="w-full h-full object-cover"
                    />
                ) : isGroup ? (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-1/2 w-1/2"
                    >
                        <path d="M16 11c1.66 0 3-1.34 3-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                    </svg>
                ) : (
                    initialsOf(name)
                )}
            </div>
            {online && (
                <span
                    className={cn(
                        DOT_SIZES[size],
                        "absolute bottom-0 right-0 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
                    )}
                />
            )}
        </div>
    );
};

export default Avatar;
