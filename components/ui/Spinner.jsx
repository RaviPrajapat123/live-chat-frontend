import { cn } from "@/lib/utils";

const Spinner = ({
    label = "",
    className = ""
}) => {

    return (
        <div
            className={cn(
                "flex items-center justify-center gap-2",
                className
            )}
        >
            <span className="h-2 w-2 rounded-full bg-indigo-500 typing-dot" />
            <span className="h-2 w-2 rounded-full bg-indigo-500 typing-dot" />
            <span className="h-2 w-2 rounded-full bg-indigo-500 typing-dot" />
            {label && (
                <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">
                    {label}
                </span>
            )}
        </div>
    );
};

export default Spinner;
