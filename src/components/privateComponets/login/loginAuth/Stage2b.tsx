import React, { useState } from "react";

interface Stage2bProps {
    setPageState: React.Dispatch<React.SetStateAction<number>>;
}

export default function Stage2b({ setPageState }: Stage2bProps) {
    const [studioName, setStudioName] = useState<string>(
        localStorage.getItem("studio_name") || "",
    );
    const [hasStudioError, setHasStudioError] = useState<boolean>(false);
    const [studioErrorMessage, setStudioErrorMessage] = useState<string>("");

    const [username, setUsername] = useState<string>(
        localStorage.getItem("username") || "",
    );
    const [hasUsernameError, setHasUsernameError] = useState<boolean>(false);
    const [usernameErrorMessage, setUsernameErrorMessage] =
        useState<string>("");

    const formatUsername = (val: string) => {
        return val
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9_-]/g, "");
    };

    const validateStudioName = (): boolean => {
        const trimmedStudio = studioName.trim();
        if (trimmedStudio.length < 3) {
            setHasStudioError(true);
            setStudioErrorMessage(
                "Studio name must be at least 3 characters long.",
            );
            return false;
        }
        setHasStudioError(false);
        setStudioErrorMessage("");
        return true;
    };

    const validateUsername = (): boolean => {
        const cleanUser = formatUsername(username);
        if (!cleanUser || cleanUser.length < 3) {
            setHasUsernameError(true);
            setUsernameErrorMessage(
                "Username must be at least 3 characters long.",
            );
            return false;
        }
        setHasUsernameError(false);
        setUsernameErrorMessage("");
        return true;
    };

    const handleContinueToPassword = () => {
        const isStudioValid = validateStudioName();
        const isUserValid = validateUsername();

        if (isStudioValid && isUserValid) {
            const cleanUser = formatUsername(username);
            // Save studio & username details
            localStorage.setItem("studio_name", studioName.trim());
            localStorage.setItem("username", cleanUser);

            // Move to Step 3: Create password
            setPageState(3);
        }
    };
    return (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
                Name your studio
            </h2>
            <p className="text-[#9a9a9a] text-sm mt-2 leading-relaxed">
                This is how customers will see your store. You can change it
                later.
            </p>

            {/* Studio Name Input */}
            <div className="mt-6 relative">
                <label
                    htmlFor="studioName"
                    className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                >
                    Studio name
                </label>
                <div className="relative">
                    <input
                        id="studioName"
                        value={studioName}
                        onChange={(e) => {
                            const val = e.target.value;
                            setStudioName(val);
                            if (hasStudioError) {
                                setHasStudioError(false);
                                setStudioErrorMessage("");
                            }
                            // Auto-suggest username if user hasn't typed one manually yet
                            if (!username) {
                                setUsername(formatUsername(val));
                            }
                        }}
                        placeholder="e.g. Lola's Closet"
                        className="w-full bg-transparent border-0 border-b border-white/[0.16] py-2.5 text-lg text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] transition-colors"
                    />
                    {/* Red error underline indicator */}
                    <div
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#ff6b6b] origin-left transition-transform duration-300 ease-out pointer-events-none ${
                            hasStudioError ? "scale-x-100" : "scale-x-0"
                        }`}
                    />
                </div>
                <div className="text-xs text-[#ff6b6b] mt-2 min-h-[16px] leading-relaxed transition-opacity">
                    {hasStudioError && studioErrorMessage}
                </div>
            </div>

            {/* Store URL / Username Input */}
            <div className="mt-6 relative">
                <label
                    htmlFor="username"
                    className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                >
                    Store link
                </label>
                <div className="relative flex items-center border-b border-white/[0.16] focus-within:border-[#f5b82e] transition-colors overflow-hidden whitespace-nowrap">
                    <span className="shrink-0 text-[12px] min-[360px]:text-[13.5px] sm:text-base text-[#6c6c6c] select-none font-medium pr-1 tracking-tight">
                        studio-index.com/
                    </span>
                    <input
                        id="username"
                        value={username}
                        onChange={(e) => {
                            setUsername(formatUsername(e.target.value));
                            if (hasUsernameError) {
                                setHasUsernameError(false);
                                setUsernameErrorMessage("");
                            }
                        }}
                        placeholder="your-store-name"
                        className="w-full min-w-0 bg-transparent border-0 py-2.5 text-[13.5px] min-[360px]:text-[15px] sm:text-lg text-white placeholder-[#5c5c5c] focus:outline-none tracking-tight"
                    />
                    {/* Red error underline indicator */}
                    <div
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#ff6b6b] origin-left transition-transform duration-300 ease-out pointer-events-none ${
                            hasUsernameError ? "scale-x-100" : "scale-x-0"
                        }`}
                    />
                </div>
                <div className="text-xs text-[#ff6b6b] mt-2 min-h-[16px] leading-relaxed transition-opacity">
                    {hasUsernameError && usernameErrorMessage}
                </div>
            </div>

            <button
                type="button"
                onClick={handleContinueToPassword}
                className="w-full mt-7 cursor-pointer bg-[#f5b82e] text-black font-semibold text-[15px] py-3.5 px-5 rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] active:scale-[0.98] transition-all"
            >
                Continue to set password →
            </button>
        </div>
    );
}
