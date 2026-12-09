import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ErrorModal from "../ErrorModal";
import Spinner from "../Spinner";
import supabase from "../../../../lib/supabase";
import { Eye, EyeSlash } from "@phosphor-icons/react";

interface Stage2Props {
    hasPasswordError: boolean;
    setHasPasswordError: (val: boolean) => void;
    setPasswordErrorMessage: (val: string) => void;
    passwordErrorMessage: string;
    setShowWelcome: (val: boolean) => void;
    inputValue: string;
    resetToEmail: () => void;
    setPasswordValue: (val: string) => void;
    passwordValue: string;
}

export default function Stage2({
    hasPasswordError,
    setHasPasswordError,
    setPasswordErrorMessage,
    passwordErrorMessage,
    setShowWelcome,
    inputValue,
    resetToEmail,
    setPasswordValue,
    passwordValue,
}: Stage2Props) {
    const navigate = useNavigate();
    const [modalError, setModalError] = useState<{
        isOpen: boolean;
        title: string;
        description: string;
    }>({
        isOpen: false,
        title: "",
        description: "",
    });
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const handleSignIn = async () => {
        const trimmedEmail =
            inputValue.trim().toLowerCase() ||
            (localStorage.getItem("email") || "").trim().toLowerCase();

        if (!trimmedEmail) {
            setModalError({
                isOpen: true,
                title: "Couldn't sign you in",
                description:
                    "Your email address could not be found. Please check your connection or refresh the page.",
            });
            return;
        }

        if (!supabase) {
            setHasPasswordError(true);
            setPasswordErrorMessage(
                "Sign-in is not configured. Check your .env and restart the app.",
            );
            return;
        }

        setIsLoading(true);
        try {
            // Small delay to simulate auth / prevent rapid double submits
            await new Promise((resolve) => setTimeout(resolve, 600));

            const { data, error } = await supabase.auth.signInWithPassword({
                email: trimmedEmail,
                password: passwordValue,
            });

            if (error?.message) {
                setHasPasswordError(true);
                setPasswordErrorMessage(
                    error.message === "Invalid login credentials"
                        ? "That email or password isn't correct. Try again, or use \"Forgot?\" to reset it."
                        : error.message,
                );
                return;
            }

            if (data.session) {
                setHasPasswordError(false);
                setPasswordErrorMessage("");
                setShowWelcome(true);
            }
        } finally {
            // Always release the button, even when sign-in fails.
            setIsLoading(false);
        }
    };
    return (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
                Welcome back
            </h2>
            <p className="text-[#9a9a9a] text-sm mt-2 leading-relaxed break-words overflow-wrap-anywhere max-w-full">
                Signing in as{" "}
                <strong className="text-white font-medium break-all">
                    {inputValue || localStorage.getItem("email")}
                </strong>
            </p>

            <div className="mt-6 relative">
                <label
                    htmlFor="password"
                    className="flex items-center justify-between gap-2 text-xs text-[#9a9a9a] tracking-wider mb-1"
                >
                    <span className="shrink-0">Password</span>
                    <button
                        type="button"
                        onClick={() => navigate("/forgot-password")}
                        className="text-[#f5b82e] hover:underline shrink-0 text-xs ml-auto cursor-pointer bg-transparent border-0 p-0"
                    >
                        Forgot?
                    </button>
                </label>

                <div className="relative">
                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={passwordValue}
                        onChange={(e) => {
                            setPasswordValue(e.target.value);
                            if (hasPasswordError) {
                                setHasPasswordError(false);
                                setPasswordErrorMessage("");
                            }
                        }}
                        placeholder="Your password"
                        autoComplete="current-password"
                        className="w-full bg-transparent border-0 border-b border-white/[0.16] py-2.5 text-lg text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] transition-colors pr-10"
                    />

                    {/* Eye toggle button */}
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9a9a9a] hover:text-white transition-colors cursor-pointer"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? (
                            <EyeSlash size={20} weight="regular" />
                        ) : (
                            <Eye size={20} weight="regular" />
                        )}
                    </button>

                    {/* Red error underline indicator */}
                    <div
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#ff6b6b] origin-left transition-transform duration-300 ease-out pointer-events-none ${hasPasswordError ? "scale-x-100" : "scale-x-0"
                            }`}
                    />
                </div>

                <div className="text-xs text-[#ff6b6b] mt-2 min-h-[16px] leading-relaxed transition-opacity">
                    {hasPasswordError && passwordErrorMessage}
                </div>
            </div>

            <button
                type="button"
                disabled={isLoading}
                onClick={handleSignIn}
                className={`w-full mt-7 flex items-center justify-center gap-2 bg-[#f5b82e] text-black font-semibold text-[15px] py-3.5 px-5 rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] transition-all ${isLoading
                    ? "opacity-80 cursor-not-allowed"
                    : "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] active:scale-[0.98]"
                    }`}
            >
                {isLoading ? (
                    <>
                        <Spinner size="sm" color="#000" />
                        <span>Signing in...</span>
                    </>
                ) : (
                    <span>Sign in</span>
                )}
            </button>

            <div className="mt-6 text-center text-[13px] text-[#9a9a9a]">
                Different account?{" "}
                <button
                    type="button"
                    onClick={resetToEmail}
                    className="bg-transparent border-none text-[#f5b82e] font-semibold cursor-pointer hover:underline ml-1"
                >
                    Use another email
                </button>
            </div>

            {/* Error & In-Site Report Modal */}
            <ErrorModal
                isOpen={modalError.isOpen}
                title={modalError.title}
                description={modalError.description}
                actionType="signin"
                onClose={() =>
                    setModalError((prev) => ({ ...prev, isOpen: false }))
                }
            />
        </div>
    );
}
