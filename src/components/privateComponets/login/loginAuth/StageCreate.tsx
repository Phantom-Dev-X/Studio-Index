import React, { useState } from "react";
import supabase from "../../../../lib/supabase";
import ErrorModal from "../ErrorModal";
import Spinner from "../Spinner";
import { Eye, EyeSlash } from "@phosphor-icons/react";

interface StageCreateProps {
    setShowWelcome?: React.Dispatch<React.SetStateAction<boolean>>;
    inputValue?: string;
    resetToEmail: () => void;
}

export default function StageCreate({
    setShowWelcome,
    inputValue,
    resetToEmail,
}: StageCreateProps) {
    const [newPassword, setNewPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [hasSignupError, setHasSignupError] = useState<boolean>(false);
    const [signupErrorMessage, setSignupErrorMessage] = useState<string>("");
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
    const [isEmailSent, setIsEmailSent] = useState<boolean>(false);
    const [registeredEmail, setRegisteredEmail] = useState<string>("");
    const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
    const symbolRegex = /[!@#$%^&*(),.?":{}|<>_+\-=[\]\\/~`]/;

    const getPasswordStrength = (pass: string) => {
        if (!pass) return { level: "empty", color: "border-white/[0.16]" };

        const hasLower = /[a-z]/.test(pass);
        const hasUpper = /[A-Z]/.test(pass);
        const hasNumber = /[0-9]/.test(pass);
        const hasSymbol = symbolRegex.test(pass);
        const isLongEnough = pass.length >= 8;

        // Very Strong: 8+ chars, upper, lower, number, and symbol
        if (
            isLongEnough &&
            hasLower &&
            hasUpper &&
            (hasNumber || hasSymbol) &&
            hasSymbol
        ) {
            return { level: "strong", color: "border-emerald-500" };
        }

        // Medium: has upper & lower, or 8+ chars with upper
        if (hasUpper && (hasLower || isLongEnough)) {
            return { level: "medium", color: "border-[#f5b82e]" };
        }

        // Weak / basic text
        return { level: "weak", color: "border-white/[0.16]" };
    };
    const strength = getPasswordStrength(newPassword);

    const validateSignupPassword = (): boolean => {
        if (!newPassword || newPassword.length < 8) {
            setHasSignupError(true);
            setSignupErrorMessage("Password must be at least 8 characters.");
            return false;
        }

        const hasUpper = /[A-Z]/.test(newPassword);
        if (!hasUpper) {
            setHasSignupError(true);
            setSignupErrorMessage(
                "Password must contain at least one uppercase letter.",
            );
            return false;
        }

        const hasSymbol = symbolRegex.test(newPassword);
        if (!hasSymbol) {
            setHasSignupError(true);
            setSignupErrorMessage(
                "Password must contain at least one symbol (e.g. @, ., #, $, !).",
            );
            return false;
        }

        if (newPassword !== confirmPassword) {
            setHasSignupError(true);
            setSignupErrorMessage("Passwords don't match.");
            return false;
        }

        setHasSignupError(false);
        setSignupErrorMessage("");
        return true;
    };

    const handleCreateAccount = async () => {
        if (!validateSignupPassword()) return;

        const trimmedEmail =
            localStorage.getItem("email") ||
            (inputValue ? inputValue.trim().toLowerCase() : "");

        if (!trimmedEmail) {
            setModalError({
                isOpen: true,
                title: "Couldn't create your account",
                description:
                    "Your email address could not be found. Please check your connection or refresh the page.",
            });
            return;
        }

        setIsLoading(true);

        if (supabase) {
            try {
                const { data, error } = await supabase.auth.signUp({
                    email: trimmedEmail,
                    password: newPassword,
                    options: {
                        data: {
                            store_name: localStorage.getItem("studio_name"),
                            username: localStorage.getItem("username"),
                        },
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                    },
                });
                if (error) {
                    console.error(error);
                    setIsLoading(false);
                    setModalError({
                        isOpen: true,
                        title: "Couldn't create your account",
                        description:
                            error.message ||
                            "An unexpected error occurred while signing you up. Please refresh or check your connection.",
                    });
                    return;
                }

                setIsLoading(false);
                setRegisteredEmail(trimmedEmail);

                // If Supabase requires confirmation before creating a session
                if (data.user && !data.session) {
                    setIsEmailSent(true);
                    return;
                }

                // If user is immediately signed in or confirmation is disabled in Supabase
                const userid = data.user?.id;
                console.log("Registered user ID:", userid);

                if (setShowWelcome) {
                    setShowWelcome(true);
                }
                return;
            } catch (err: any) {
                console.error(err);
                setIsLoading(false);
                setModalError({
                    isOpen: true,
                    title: "Couldn't create your account",
                    description:
                        err?.message ||
                        "Network or server connection failed. Please try again.",
                });
                return;
            }
        } else {
            setIsLoading(false);
            if (setShowWelcome) {
                setShowWelcome(true);
            }
        }
    };

    if (isEmailSent) {
        return (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 text-center py-4">
                <div className="w-16 h-16 rounded-full bg-[#f5b82e]/10 border border-[#f5b82e]/20 flex items-center justify-center mx-auto mb-5 text-[#f5b82e]">
                    <svg
                        className="w-8 h-8"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                    </svg>
                </div>

                <h2 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-white">
                    Check your email
                </h2>
                <p className="text-[#9a9a9a] text-sm mt-3 leading-relaxed max-w-sm mx-auto">
                    We just sent a confirmation link to{" "}
                    <strong className="text-white font-medium">
                        {registeredEmail}
                    </strong>
                    . Click the link in the message to activate your studio and
                    continue to your dashboard.
                </p>

                <div className="mt-6 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-xs text-[#a0a0a0] max-w-sm mx-auto text-left flex flex-col gap-1.5">
                    <p>• Can&apos;t find it? Check your Spam or Junk folder.</p>
                    <p>
                        • The confirmation link will take you directly to your
                        dashboard.
                    </p>
                </div>

                <div className="mt-8 flex flex-col gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            window.open("https://mail.google.com", "_blank")
                        }
                        className="w-full py-3.5 px-5 bg-[#f5b82e] text-black font-semibold text-[15px] rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] transition cursor-pointer"
                    >
                        Open Email App →
                    </button>
                    <button
                        type="button"
                        onClick={resetToEmail}
                        className="text-xs text-[#9a9a9a] hover:text-[#f5b82e] transition cursor-pointer py-1"
                    >
                        Use another email address
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
                Create your password
            </h2>
            <p className="text-[#9a9a9a] text-sm mt-2 leading-relaxed">
                This email isn&apos;t registered yet. Set a password to create
                your studio.
            </p>

            {/* Password Input with Dynamic Strength Border */}
            <div className="mt-6 relative">
                <label
                    htmlFor="newPw"
                    className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                >
                    Password
                </label>
                <div className="relative">
                    <input
                        id="newPw"
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => {
                            setNewPassword(e.target.value);
                            if (hasSignupError) {
                                setHasSignupError(false);
                                setSignupErrorMessage("");
                            }
                        }}
                        placeholder="At least 8 characters"
                        autoComplete="new-password"
                        className={`w-full bg-transparent border-0 border-b py-2.5 text-lg text-white placeholder-[#5c5c5c] focus:outline-none transition-colors duration-300 ${strength.color} pr-10`}
                    />

                    {/* Eye toggle button */}
                    <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9a9a9a] hover:text-white transition-colors cursor-pointer"
                        aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                        {showNewPassword ? (
                            <EyeSlash size={20} weight="regular" />
                        ) : (
                            <Eye size={20} weight="regular" />
                        )}
                    </button>
                </div>
            </div>

            {/* Confirm Password Input with Animated Red Error Underline */}
            <div className="mt-6 relative">
                <label
                    htmlFor="confirmPw"
                    className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                >
                    Confirm password
                </label>

                <div className="relative">
                    <input
                        id="confirmPw"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (hasSignupError) {
                                setHasSignupError(false);
                                setSignupErrorMessage("");
                            }
                        }}
                        placeholder="Type it again"
                        autoComplete="new-password"
                        className="w-full bg-transparent border-0 border-b border-white/[0.16] py-2.5 text-lg text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] transition-colors pr-10"
                    />

                    {/* Eye toggle button */}
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9a9a9a] hover:text-white transition-colors cursor-pointer"
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                        {showConfirmPassword ? (
                            <EyeSlash size={20} weight="regular" />
                        ) : (
                            <Eye size={20} weight="regular" />
                        )}
                    </button>

                    {/* Red error underline indicator */}
                    <div
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#ff6b6b] origin-left transition-transform duration-300 ease-out pointer-events-none ${hasSignupError ? "scale-x-100" : "scale-x-0"
                            }`}
                    />
                </div>

                <div className="text-xs text-[#ff6b6b] mt-2 min-h-[16px] leading-relaxed transition-opacity">
                    {hasSignupError && signupErrorMessage}
                </div>
            </div>

            <button
                type="button"
                disabled={isLoading}
                onClick={handleCreateAccount}
                className={`w-full mt-7 flex items-center justify-center gap-2 bg-[#f5b82e] text-black font-semibold text-[15px] py-3.5 px-5 rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] transition-all ${isLoading
                    ? "opacity-80 cursor-not-allowed"
                    : "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] active:scale-[0.98]"
                    }`}
            >
                {isLoading ? (
                    <>
                        <Spinner size="sm" color="#000" />
                        <span>Creating account...</span>
                    </>
                ) : (
                    <span>Create account</span>
                )}
            </button>

            <ul className="mt-5 flex flex-col gap-2 text-[13px] text-[#9a9a9a]">
                <li className="flex items-center gap-2">
                    <span
                        className={
                            newPassword.length >= 8
                                ? "text-emerald-500 font-bold"
                                : "text-[#f5b82e]"
                        }
                    >
                        ✓
                    </span>{" "}
                    At least 8 characters
                </li>
                <li className="flex items-center gap-2">
                    <span
                        className={
                            /[A-Z]/.test(newPassword)
                                ? "text-emerald-500 font-bold"
                                : "text-[#f5b82e]"
                        }
                    >
                        ✓
                    </span>{" "}
                    At least one uppercase letter (A-Z)
                </li>
                <li className="flex items-center gap-2">
                    <span
                        className={
                            symbolRegex.test(newPassword)
                                ? "text-emerald-500 font-bold"
                                : "text-[#f5b82e]"
                        }
                    >
                        ✓
                    </span>{" "}
                    At least one symbol (e.g. ., @, #, $, !)
                </li>
                <li className="flex items-center gap-2">
                    <span className="text-[#f5b82e]">✓</span> Used only for
                    signing in to Studio Index
                </li>
            </ul>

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
                actionType="signup"
                onClose={() =>
                    setModalError((prev) => ({ ...prev, isOpen: false }))
                }
            />
        </div>
    );
}
