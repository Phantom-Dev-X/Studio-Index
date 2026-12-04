import React, { useState } from "react";
import { Link } from "react-router-dom";
import { LandingHeader } from "../components/publicComponets/LandingHeader";
import BackgroungGrid from "../components/privateComponets/login/loginBg/BackgroungGrid";
import GlowDivs from "../components/privateComponets/login/loginBg/GlowDivs";
import Spinner from "../components/privateComponets/login/Spinner";
import ErrorModal from "../components/privateComponets/login/ErrorModal";
import supabase from "../lib/supabase";

export default function ForgotPassword() {
    const [email, setEmail] = useState<string>(
        localStorage.getItem("email") || "",
    );
    const [hasError, setHasError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSent, setIsSent] = useState<boolean>(false);
    const [modalError, setModalError] = useState<{
        isOpen: boolean;
        title: string;
        description: string;
    }>({
        isOpen: false,
        title: "",
        description: "",
    });

    const handleSendResetLink = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedEmail = email.trim().toLowerCase();

        if (!trimmedEmail) {
            setHasError(true);
            setErrorMessage("Please enter your email address.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
            setHasError(true);
            setErrorMessage("Please enter a valid email address.");
            return;
        }

        setHasError(false);
        setErrorMessage("");
        setIsLoading(true);

        if (!supabase) {
            setIsLoading(false);
            setModalError({
                isOpen: true,
                title: "Service Unavailable",
                description: "Supabase connection is not initialized. Please try again later.",
            });
            return;
        }

        try {
            const redirectUrl = `${window.location.origin}/reset-password`;
            const { error } = await supabase.auth.resetPasswordForEmail(
                trimmedEmail,
                {
                    redirectTo: redirectUrl,
                },
            );

            if (error) {
                console.error("Password reset error:", error);
                setIsLoading(false);
                setModalError({
                    isOpen: true,
                    title: "Couldn't send reset link",
                    description: error.message || "Failed to send reset link. Please check your connection.",
                });
                return;
            }

            setIsLoading(false);
            setIsSent(true);
        } catch (err: any) {
            console.error("Unexpected error:", err);
            setIsLoading(false);
            setModalError({
                isOpen: true,
                title: "Couldn't send reset link",
                description: err?.message || "An unexpected error occurred. Please try again.",
            });
        }
    };

    return (
        <div className="min-h-screen bg-[#070707] text-[#f5f5f5] relative overflow-x-hidden font-['Poppins',system-ui,sans-serif]">
            {/* Background Grid Pattern */}
            <BackgroungGrid />

            {/* Ambient Glows */}
            <GlowDivs
                bg="radial-gradient(circle, rgba(245, 184, 46, 0.22), transparent 65%)"
                top="-40"
                left="-36"
            />
            <GlowDivs
                bg="radial-gradient(circle, rgba(245, 184, 46, 0.22), transparent 65%)"
                bottom="-48"
                right="-28"
            />

            {/* Header */}
            <LandingHeader />

            {/* Main Content */}
            <main className="relative z-10 max-w-[500px] w-full mx-auto px-6 py-16 flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
                <div className="bg-[#0d0d0d] border border-white/[0.16] rounded-3xl p-8 sm:p-10 shadow-[0_30px_80px_-30px_rgba(245,184,46,0.25)] transition-all w-full overflow-hidden">
                    {/* Back link */}
                    <div className="mb-6">
                        <Link
                            to="/login"
                            className="text-[#9a9a9a] hover:text-white text-[13px] transition-colors inline-flex items-center gap-1.5"
                        >
                            ← Back to Sign In
                        </Link>
                    </div>

                    {!isSent ? (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
                                Reset password
                            </h2>
                            <p className="text-[#9a9a9a] text-sm mt-2 leading-relaxed">
                                Enter the email associated with your account and we&apos;ll send you a link to reset your password.
                            </p>

                            <form onSubmit={handleSendResetLink} className="mt-7">
                                <div className="relative">
                                    <label
                                        htmlFor="email"
                                        className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                                    >
                                        Email address
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                if (hasError) {
                                                    setHasError(false);
                                                    setErrorMessage("");
                                                }
                                            }}
                                            placeholder="name@brand.com"
                                            autoComplete="email"
                                            className="w-full bg-transparent border-0 border-b border-white/[0.16] py-2.5 text-lg text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] transition-colors"
                                        />
                                        {/* Red error underline */}
                                        <div
                                            aria-hidden="true"
                                            className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#ff6b6b] origin-left transition-transform duration-300 ease-out pointer-events-none ${
                                                hasError ? "scale-x-100" : "scale-x-0"
                                            }`}
                                        />
                                    </div>
                                    <div className="text-xs text-[#ff6b6b] mt-2 min-h-[16px] leading-relaxed transition-opacity">
                                        {hasError && errorMessage}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`w-full mt-7 flex items-center justify-center gap-2 bg-[#f5b82e] text-black font-semibold text-[15px] py-3.5 px-5 rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] transition-all ${
                                        isLoading
                                            ? "opacity-80 cursor-not-allowed"
                                            : "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] active:scale-[0.98]"
                                    }`}
                                >
                                    {isLoading ? (
                                        <>
                                            <Spinner size="sm" color="#000" />
                                            <span>Sending link...</span>
                                        </>
                                    ) : (
                                        <span>Send reset link →</span>
                                    )}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 text-center py-2">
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
                                We sent a password reset link to{" "}
                                <strong className="text-white font-medium break-all">
                                    {email}
                                </strong>
                                . Click the link in the message to choose your new password.
                            </p>

                            <div className="mt-6 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-xs text-[#a0a0a0] max-w-sm mx-auto text-left flex flex-col gap-1.5">
                                <p>• Didn&apos;t receive it? Check your Spam or Junk folder.</p>
                                <p>• The link will take you directly to the password reset page.</p>
                            </div>

                            <div className="mt-8 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() => window.open("https://mail.google.com", "_blank")}
                                    className="w-full py-3.5 px-5 bg-[#f5b82e] text-black font-semibold text-[15px] rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] transition cursor-pointer"
                                >
                                    Open Email App →
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsSent(false)}
                                    className="text-xs text-[#9a9a9a] hover:text-[#f5b82e] transition cursor-pointer py-1"
                                >
                                    Try another email address
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <ErrorModal
                isOpen={modalError.isOpen}
                title={modalError.title}
                description={modalError.description}
                actionType="signin"
                onClose={() => setModalError((prev) => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
}

