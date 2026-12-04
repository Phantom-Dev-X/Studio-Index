import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LandingHeader } from "../components/publicComponets/LandingHeader";
import BackgroungGrid from "../components/privateComponets/login/loginBg/BackgroungGrid";
import GlowDivs from "../components/privateComponets/login/loginBg/GlowDivs";
import Spinner from "../components/privateComponets/login/Spinner";
import ErrorModal from "../components/privateComponets/login/ErrorModal";
import supabase from "../lib/supabase";

type Status = "checking" | "no-session" | "ready" | "success";

// Capture the URL hash synchronously at module load — BEFORE supabase-js
// (created on import above) parses and strips it. This lets us tell a genuine
// recovery navigation apart from a stale/expired link, even if the user is
// already logged in. `recovery` = a fresh, valid reset link.
const initialHash =
    typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
const initialParams = new URLSearchParams(initialHash);
const initialError = initialParams.get("error");
const isRecoveryLink =
    !initialError &&
    (initialParams.get("type") === "recovery" ||
        initialParams.has("access_token") ||
        initialParams.has("refresh_token"));

export default function ResetPassword() {
    const navigate = useNavigate();
    const [status, setStatus] = useState<Status>("checking");
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [showConfirm, setShowConfirm] = useState<boolean>(false);
    const [fieldError, setFieldError] = useState<string>("");
    const [hasError, setHasError] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [modalError, setModalError] = useState<{
        isOpen: boolean;
        title: string;
        description: string;
    }>({ isOpen: false, title: "", description: "" });

    // Establish / read the recovery session. Supabase auto-parses the
    // recovery token from the URL hash and exposes the user via getSession.
    useEffect(() => {
        let isMounted = true;
        let subscription: { unsubscribe: () => void } | null = null;

        const resolveSession = async () => {
            // A link that errored (expired / already used / denied) always
            // wins — never let an existing session unlock the form.
            if (initialError) {
                if (isMounted) setStatus("no-session");
                return;
            }
            // No recovery token in the URL means this isn't a valid reset
            // navigation (e.g. an old link opened while already logged in).
            // Block the form regardless of any active session.
            if (!isRecoveryLink) {
                if (isMounted) setStatus("no-session");
                return;
            }
            if (!supabase) {
                if (isMounted) setStatus("no-session");
                return;
            }
            try {
                const { data, error } = await supabase.auth.getSession();
                if (!isMounted) return;
                if (error || !data?.session) {
                    setStatus("no-session");
                } else {
                    setEmail(data.session.user?.email || "");
                    setStatus("ready");
                }
            } catch {
                if (isMounted) setStatus("no-session");
            }
            const { data: subData } = supabase.auth.onAuthStateChange(
                (_event, session) => {
                    if (!isMounted || !session || !isRecoveryLink) return;
                    setEmail(session.user?.email || "");
                    setStatus((prev) => (prev === "success" ? prev : "ready"));
                },
            );
            subscription = subData.subscription;
        };

        resolveSession();

        return () => {
            isMounted = false;
            subscription?.unsubscribe();
        };
    }, []);

    const validate = (): boolean => {
        if (password.length < 8) {
            setHasError(true);
            setFieldError("Password must be at least 8 characters.");
            return false;
        }
        if (password !== confirmPassword) {
            setHasError(true);
            setFieldError("Passwords do not match.");
            return false;
        }
        setHasError(false);
        setFieldError("");
        return true;
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading) return;
        // Final guard: only a genuine, unexpired recovery link may change the
        // password — never an existing session on a stale link.
        if (!isRecoveryLink || initialError) {
            setStatus("no-session");
            return;
        }
        if (!validate()) return;
        if (!supabase) {
            setModalError({
                isOpen: true,
                title: "Service Unavailable",
                description:
                    "Supabase connection is not initialized. Please try again later.",
            });
            return;
        }
        setIsLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({ password });
            setIsLoading(false);
            if (error) {
                setModalError({
                    isOpen: true,
                    title: "Couldn't update password",
                    description:
                        error.message ||
                        "Failed to update your password. Please try again.",
                });
                return;
            }
            setStatus("success");
        } catch (err: any) {
            setIsLoading(false);
            setModalError({
                isOpen: true,
                title: "Couldn't update password",
                description:
                    err?.message ||
                    "An unexpected error occurred. Please try again.",
            });
        }
    };

    const clearFieldError = () => {
        if (hasError) {
            setHasError(false);
            setFieldError("");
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
            <main className="relative z-10 w-full max-w-6xl mx-auto px-6 py-12 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                    {/* Branded left panel (desktop) */}
                    <section className="hidden lg:flex flex-col justify-center max-w-md">
                        <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full border border-[#f5b82e]/25 bg-[#f5b82e]/[0.06] text-[#f5b82e] text-[11px] tracking-[0.18em] uppercase font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#f5b82e]" />
                            Secure recovery
                        </div>
                        <h1 className="mt-6 text-[40px] leading-[1.1] font-semibold tracking-tight text-white">
                            Choose a new
                            <br />
                            <span className="text-[#f5b82e]">password.</span>
                        </h1>
                        <p className="mt-5 text-[#9a9a9a] text-[15px] leading-relaxed">
                            Your link is verified and secure. Set a strong new
                            password to get back into your Studio Index
                            dashboard.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 text-sm text-[#a0a0a0]">
                            <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-[#f5b82e]/10 border border-[#f5b82e]/20 flex items-center justify-center text-[#f5b82e] text-xs">
                                    ✓
                                </span>
                                Encrypted, one-time recovery link
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-[#f5b82e]/10 border border-[#f5b82e]/20 flex items-center justify-center text-[#f5b82e] text-xs">
                                    ✓
                                </span>
                                At least 8 characters recommended
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-[#f5b82e]/10 border border-[#f5b82e]/20 flex items-center justify-center text-[#f5b82e] text-xs">
                                    ✓
                                </span>
                                Takes effect immediately
                            </div>
                        </div>
                    </section>

                    {/* Form card */}
                    <section className="w-full max-w-[500px] mx-auto lg:mx-0 lg:ml-auto">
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

                            {status === "checking" && (
                                <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
                                    <Spinner size="lg" color="#f5b82e" />
                                    <p className="text-[#9a9a9a] text-sm">
                                        Verifying your reset link...
                                    </p>
                                </div>
                            )}

                            {status === "no-session" && (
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
                                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                            />
                                        </svg>
                                    </div>
                                    <h2 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-white">
                                        Link expired or already used
                                    </h2>
                                    <p className="text-[#9a9a9a] text-sm mt-3 leading-relaxed max-w-sm mx-auto">
                                        This password reset link is no longer
                                        valid. Reset links can only be used once
                                        and expire after a short while.
                                    </p>
                                    <div className="mt-6 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-xs text-[#a0a0a0] max-w-sm mx-auto text-left flex flex-col gap-1.5">
                                        <p>• Request a fresh link from the sign-in page.</p>
                                        <p>• Or log in if you already remember your password.</p>
                                    </div>
                                    <div className="mt-8 flex flex-col gap-3">
                                        <button
                                            type="button"
                                            onClick={() => navigate("/login")}
                                            className="w-full py-3.5 px-5 bg-[#f5b82e] text-black font-semibold text-[15px] rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] transition cursor-pointer"
                                        >
                                            Go to Login →
                                        </button>
                                        <Link
                                            to="/forgot-password"
                                            className="text-xs text-[#9a9a9a] hover:text-[#f5b82e] transition py-1"
                                        >
                                            Request a new reset link
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {status === "ready" && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
                                        Set new password
                                    </h2>
                                    <p className="text-[#9a9a9a] text-sm mt-2 leading-relaxed">
                                        Choose a strong password you don&apos;t
                                        use elsewhere.
                                    </p>

                                    {email && (
                                        <div className="mt-5 flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                                            <div className="w-9 h-9 rounded-full bg-[#f5b82e]/10 border border-[#f5b82e]/20 flex items-center justify-center text-[#f5b82e] shrink-0">
                                                <svg
                                                    className="w-4 h-4"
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
                                            <div className="min-w-0">
                                                <p className="text-[11px] uppercase tracking-[0.16em] text-[#7a7a7a]">
                                                    Resetting password for
                                                </p>
                                                <p className="text-sm text-white font-medium truncate break-all">
                                                    {email}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    <form onSubmit={handleReset} className="mt-6">
                                        <div className="relative mb-5">
                                            <label
                                                htmlFor="password"
                                                className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                                            >
                                                New password
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={password}
                                                    onChange={(e) => {
                                                        setPassword(e.target.value);
                                                        clearFieldError();
                                                    }}
                                                    placeholder="At least 8 characters"
                                                    autoComplete="new-password"
                                                    className="w-full bg-transparent border-0 border-b border-white/[0.16] py-2.5 pr-12 text-lg text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] transition-colors"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((s) => !s)}
                                                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#7a7a7a] hover:text-white text-xs py-2 px-2 transition cursor-pointer"
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                                >
                                                    {showPassword ? "Hide" : "Show"}
                                                </button>
                                                <div
                                                    aria-hidden="true"
                                                    className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#ff6b6b] origin-left transition-transform duration-300 ease-out pointer-events-none ${hasError ? "scale-x-100" : "scale-x-0"
                                                        }`}
                                                />
                                            </div>
                                        </div>

                                        <div className="relative">
                                            <label
                                                htmlFor="confirmPassword"
                                                className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                                            >
                                                Confirm password
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="confirmPassword"
                                                    type={showConfirm ? "text" : "password"}
                                                    value={confirmPassword}
                                                    onChange={(e) => {
                                                        setConfirmPassword(e.target.value);
                                                        clearFieldError();
                                                    }}
                                                    placeholder="Re-enter your new password"
                                                    autoComplete="new-password"
                                                    className="w-full bg-transparent border-0 border-b border-white/[0.16] py-2.5 pr-12 text-lg text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] transition-colors"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirm((s) => !s)}
                                                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#7a7a7a] hover:text-white text-xs py-2 px-2 transition cursor-pointer"
                                                    aria-label={showConfirm ? "Hide password" : "Show password"}
                                                >
                                                    {showConfirm ? "Hide" : "Show"}
                                                </button>
                                            </div>
                                            <div className="text-xs text-[#ff6b6b] mt-2 min-h-[16px] leading-relaxed transition-opacity">
                                                {hasError && fieldError}
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className={`w-full mt-5 flex items-center justify-center gap-2 bg-[#f5b82e] text-black font-semibold text-[15px] py-3.5 px-5 rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] transition-all ${isLoading
                                                ? "opacity-80 cursor-not-allowed"
                                                : "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] active:scale-[0.98]"
                                                }`}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Spinner size="sm" color="#000" />
                                                    <span>Updating password...</span>
                                                </>
                                            ) : (
                                                <span>Update password →</span>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {status === "success" && (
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
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                    </div>
                                    <h2 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-white">
                                        Password updated
                                    </h2>
                                    <p className="text-[#9a9a9a] text-sm mt-3 leading-relaxed max-w-sm mx-auto">
                                        Your password has been changed
                                        successfully. You can now sign in with
                                        your new password.
                                    </p>
                                    <div className="mt-8">
                                        <button
                                            type="button"
                                            onClick={() => navigate("/login")}
                                            className="w-full py-3.5 px-5 bg-[#f5b82e] text-black font-semibold text-[15px] rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] transition cursor-pointer"
                                        >
                                            Continue to Login →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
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