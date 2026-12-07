import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../lib/supabase";
import Spinner from "../components/privateComponets/login/Spinner";

export default function AuthCallback() {
    const navigate = useNavigate();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        if (supabase) {
            (window as any).supabase = supabase;
        }
        let isMounted = true;
        let timerId: number | undefined;
        let subscription: { unsubscribe: () => void } | null = null;

        const handleAuthCallback = async () => {
            if (!supabase) {
                if (isMounted) navigate("/dashboard", { replace: true });
                return;
            }

            const createSellerAndRedirect = async (sessionUser: any) => {
                const storeName =
                    sessionUser?.user_metadata?.store_name ||
                    localStorage.getItem("studio_name") ||
                    "";
                const username =
                    sessionUser?.user_metadata?.username ||
                    localStorage.getItem("username") ||
                    "";

                // If user has store info, upsert seller profile
                if (username && supabase) {
                    const { error: upsertError } = await supabase
                        .from("sellers")
                        .upsert(
                            {
                                id: sessionUser.id,
                                username: username,
                                store_name: storeName,
                                email: sessionUser.email,
                            },
                            { onConflict: "id" },
                        );

                    if (upsertError) {
                        console.error("Seller creation error:", upsertError);
                    }
                }

                if (isMounted) {
                    navigate("/dashboard", { replace: true });
                }
            };

            try {
                // Supabase automatically parses tokens from URL hash or query params
                const { data, error } = await supabase.auth.getSession();

                if (error) {
                    console.error("Auth callback error:", error);
                    if (isMounted) setErrorMsg(error.message);
                    return;
                }

                if (data.session) {
                    await createSellerAndRedirect(data.session.user);
                } else {
                    // Fallback check onAuthStateChange in case token exchange is still in flight
                    const { data: subData } = supabase.auth.onAuthStateChange(
                        async (_event, session) => {
                            if (session && isMounted) {
                                if (timerId) clearTimeout(timerId);
                                subscription?.unsubscribe();
                                await createSellerAndRedirect(session.user);
                            }
                        },
                    );
                    subscription = subData.subscription;

                    // Timeout fallback if link was already used or invalid
                    timerId = window.setTimeout(() => {
                        if (isMounted) {
                            subscription?.unsubscribe();
                            navigate("/login", { replace: true });
                        }
                    }, 4000);
                }
            } catch (err: any) {
                console.error("Error exchanging session:", err);
                if (isMounted) {
                    setErrorMsg(err?.message || "Failed to establish session");
                }
            }
        };

        handleAuthCallback();

        return () => {
            isMounted = false;
            if (timerId) clearTimeout(timerId);
            subscription?.unsubscribe();
        };
    }, [navigate]);

    return (
        <div className="min-h-screen bg-[#070707] text-white flex flex-col items-center justify-center p-6 text-center font-['Poppins',system-ui,sans-serif]">
            {errorMsg ? (
                <div className="bg-[#141414] border border-white/10 rounded-2xl p-8 max-w-md w-full animate-in fade-in">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-4">
                        ✕
                    </div>
                    <h2 className="text-xl font-semibold text-white">
                        Authentication Failed
                    </h2>
                    <p className="text-[#9a9a9a] text-sm mt-2 leading-relaxed">
                        {errorMsg}
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="mt-6 w-full py-3 bg-[#f5b82e] text-black font-semibold rounded-full hover:bg-[#e5aa27] transition cursor-pointer"
                    >
                        Back to Login
                    </button>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-4">
                    <Spinner size="lg" color="#f5b82e" />
                    <h2 className="text-xl font-semibold tracking-tight text-white mt-2">
                        Verifying your confirmation...
                    </h2>
                    <p className="text-[#9a9a9a] text-sm max-w-sm">
                        Confirming your session and taking you to your dashboard.
                    </p>
                </div>
            )}
        </div>
    );
}
