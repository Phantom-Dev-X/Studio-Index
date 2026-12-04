import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    SignInIcon,
    UserPlusIcon,
    ShieldCheckIcon,
    ArrowRightIcon,
    SparkleIcon,
    StorefrontIcon,
    ChartLineUpIcon,
    LockKeyIcon,
} from "@phosphor-icons/react";

/**
 * Authenticate
 *
 * Rendered inside the dashboard shell (Header + SideNavbar stay visible) when
 * there is NO active Supabase session. It replaces the main content area with a
 * polished, animated call-to-action that nudges the visitor to log in / sign up.
 */
export default function Authenticate() {
    const navigate = useNavigate();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // trigger entrance animations on mount
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);

    const features = [
        {
            icon: StorefrontIcon,
            title: "Your store, your way",
            desc: "Customize your storefront in minutes — no code required.",
        },
        {
            icon: ChartLineUpIcon,
            title: "Real-time insights",
            desc: "Track orders, customers and sales as they happen.",
        },
        {
            icon: SparkleIcon,
            title: "AI that works for you",
            desc: "Let Studio Index handle the busywork while you grow.",
        },
    ];

    return (
        <main className="flex-1 overflow-auto relative z-10 flex items-center justify-center p-4 sm:p-6 lg:p-8 xl:p-10">
            {/* ambient background glows */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <div className="absolute -top-32 -left-24 h-72 w-72 rounded-full bg-[#f6b91c]/10 blur-[100px]" />
                <div className="absolute -bottom-40 -right-20 h-80 w-80 rounded-full bg-[#f6b91c]/5 blur-[120px]" />
            </div>

            <div className="w-full max-w-[880px] mx-auto">
                <div
                    className={`relative overflow-hidden rounded-3xl border border-[#1a1712] bg-gradient-to-b from-[#0c0b09] to-[#080706] p-6 sm:p-10 lg:p-12 shadow-[0_0_60px_rgba(0,0,0,0.5)] transition-all duration-700 ease-out ${mounted
                            ? "opacity-100 translate-y-0 scale-100"
                            : "opacity-0 translate-y-6 scale-[0.98]"
                        }`}
                >
                    {/* top gold hairline */}
                    <div
                        aria-hidden
                        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f6b91c]/60 to-transparent"
                    />

                    {/* lock badge */}
                    <div
                        className={`flex justify-center transition-all duration-700 delay-100 ${mounted
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 translate-y-4"
                            }`}
                    >
                        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffd35c] to-[#f6b91c] shadow-[0_0_35px_rgba(246,185,28,0.55)]">
                            <div
                                aria-hidden
                                className="absolute inset-0 -z-10 scale-125 rounded-full bg-[#f6b91c] opacity-30 blur-xl animate-pulse"
                            />
                            <LockKeyIcon
                                weight="fill"
                                className="h-7 w-7 text-[#1a1203]"
                            />
                        </div>
                    </div>

                    {/* heading */}
                    <div
                        className={`mt-6 text-center transition-all duration-700 delay-150 ${mounted
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 translate-y-4"
                            }`}
                    >
                        <h1 className="text-[clamp(1.6rem,5vw,2.4rem)] font-bold leading-tight text-white">
                            Welcome to your{" "}
                            <span className="bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] bg-clip-text text-transparent">
                                dashboard
                            </span>
                        </h1>
                        <p className="mx-auto mt-3 max-w-[440px] text-[clamp(0.85rem,2.8vw,0.98rem)] leading-relaxed text-[#88837a]">
                            You need to be signed in to view this page.
                            Authenticate below to manage your store, products
                            and orders.
                        </p>
                    </div>

                    {/* CTA buttons */}
                    <div
                        className={`mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 transition-all duration-700 delay-200 ${mounted
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 translate-y-4"
                            }`}
                    >
                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="group flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] px-7 py-3 text-[clamp(0.82rem,2.7vw,0.92rem)] font-bold text-[#1a1203] shadow-[0_0_20px_rgba(246,185,28,0.45)] transition-all hover:brightness-110 hover:shadow-[0_0_30px_rgba(246,185,28,0.6)] active:scale-95 cursor-pointer"
                        >
                            <SignInIcon
                                weight="bold"
                                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                            />
                            Log in
                            <ArrowRightIcon
                                weight="bold"
                                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/login?mode=signup")}
                            className="group flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#f6b91c]/40 bg-[#f6b91c]/5 px-7 py-3 text-[clamp(0.82rem,2.7vw,0.92rem)] font-bold text-[#f6b91c] transition-all hover:bg-[#f6b91c]/10 hover:border-[#f6b91c]/60 active:scale-95 cursor-pointer"
                        >
                            <UserPlusIcon
                                weight="bold"
                                className="h-4 w-4 transition-transform group-hover:scale-110"
                            />
                            Sign up
                        </button>
                    </div>

                    {/* feature row */}
                    <div
                        className={`mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 transition-all duration-700 delay-300 ${mounted
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 translate-y-4"
                            }`}
                    >
                        {features.map((f) => (
                            <div
                                key={f.title}
                                className="flex items-start gap-3 rounded-2xl border border-[#1a1712] bg-[#0a0908]/60 p-4 transition-colors hover:border-[#f6b91c]/30"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f6b91c]/10 text-[#f6b91c]">
                                    <f.icon
                                        weight="fill"
                                        className="h-4.5 w-4.5"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[0.82rem] font-semibold text-white">
                                        {f.title}
                                    </p>
                                    <p className="mt-0.5 text-[0.72rem] leading-snug text-[#88837a]">
                                        {f.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* trust footer */}
                    <div
                        className={`mt-8 flex items-center justify-center gap-1.5 text-[0.72rem] text-[#5a554d] transition-all duration-700 delay-300 ${mounted ? "opacity-100" : "opacity-0"
                            }`}
                    >
                        <ShieldCheckIcon
                            weight="fill"
                            className="h-3.5 w-3.5 text-[#22c55e]"
                        />
                        Secure authentication powered by Supabase
                    </div>
                </div>
            </div>
        </main>
    );
}