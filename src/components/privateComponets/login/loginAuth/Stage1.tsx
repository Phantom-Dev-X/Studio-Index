import { useState } from "react";
import axios from "axios";
import Spinner from "../Spinner";

export default function Stage1({
        setPageState,
        setHasEmailError,
        hasEmailError,
        setIsRegistered,
        inputValue,
        setInputValue,
}) {
        const [emailErrorMessage, setEmailErrorMessage] = useState<string>("");
        const [isLoading, setIsLoading] = useState<boolean>(false);
        function emptyEmailCheck(trimmedEmail) {
                if (!trimmedEmail) {
                        setEmailErrorMessage(
                                "Please enter your email address.",
                        );
                        setHasEmailError(true);
                        return;
                }
        }
        function emailAccuracyCheck(trimmedEmail) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(trimmedEmail)) {
                        setEmailErrorMessage(
                                "Please enter a valid email address.",
                        );
                        setHasEmailError(true);
                        return;
                }
        }
        function cleanUp(trimmedEmail) {
                setHasEmailError(false);
                setEmailErrorMessage("");
                localStorage.setItem("email", trimmedEmail);
        }
        async function checkEmailExistence(trimmedEmail) {
                const res = await axios.post(
                        "/api/auth/check-email",
                        { email: trimmedEmail },
                        {
                                headers: {
                                        "Content-Type": "application/json",
                                },
                        },
                );
                const data = res.data;
                return data;
        }
        const handleContinue = async () => {
                const trimmedEmail = inputValue.trim().toLowerCase();
                if (!trimmedEmail) {
                        setEmailErrorMessage("Please enter your email address.");
                        setHasEmailError(true);
                        return;
                }
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(trimmedEmail)) {
                        setEmailErrorMessage("Please enter a valid email address.");
                        setHasEmailError(true);
                        return;
                }
                cleanUp(trimmedEmail);

                setIsLoading(true);
                try {
                        const data = await checkEmailExistence(trimmedEmail);
                        setIsRegistered(!!data.exists);
                        setPageState(2);
                } catch (err) {
                        // The auth service could not be reached. Do NOT guess
                        // (that used to silently send real users to sign-up).
                        // Surface a clear, retryable error and stay on the page.
                        const status = err?.response?.status;
                        if (status === 503) {
                                setEmailErrorMessage(
                                        "We couldn't reach the auth service. Make sure the API server is running and try again.",
                                );
                        } else {
                                setEmailErrorMessage(
                                        "We couldn't verify your email. Check your connection and try again.",
                                );
                        }
                        setHasEmailError(true);
                } finally {
                        setIsLoading(false);
                }
        };
        return (
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white">
                                Welcome to Studio Index
                        </h2>
                        <p className="text-[#9a9a9a] text-sm mt-2 leading-relaxed">
                                Enter your email to sign in, or to create a new
                                studio.
                        </p>

                        <div className="mt-6 relative">
                                <label
                                        htmlFor="email"
                                        className="flex justify-between text-xs text-[#9a9a9a] tracking-wider mb-1"
                                >
                                        Email
                                </label>

                                <div className="relative">
                                        <input
                                                id="email"
                                                type="email"
                                                value={inputValue}
                                                onChange={(e) => {
                                                        setInputValue(
                                                                e.target.value,
                                                        );
                                                        if (hasEmailError) {
                                                                setHasEmailError(
                                                                        false,
                                                                );
                                                                setEmailErrorMessage(
                                                                        "",
                                                                );
                                                        }
                                                }}
                                                placeholder="name@brand.com"
                                                autoComplete="email"
                                                className="w-full bg-transparent border-0 border-b border-white/[0.16] py-2.5 text-lg text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] transition-colors"
                                        />

                                        {/* Red error underline indicator */}
                                        <div
                                                aria-hidden="true"
                                                className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#ff6b6b] origin-left transition-transform duration-300 ease-out pointer-events-none ${
                                                        hasEmailError
                                                                ? "scale-x-100"
                                                                : "scale-x-0"
                                                }`}
                                        />
                                </div>

                                <div className="text-xs text-[#ff6b6b] mt-2 min-h-[16px] leading-relaxed transition-opacity">
                                        {hasEmailError && emailErrorMessage}
                                </div>
                        </div>

                        <button
                                id="continue"
                                type="button"
                                disabled={isLoading}
                                onClick={handleContinue}
                                className={`w-full mt-7 flex items-center justify-center gap-2 bg-[#f5b82e] text-black font-semibold text-[15px] py-3.5 px-5 rounded-full shadow-[0_10px_30px_-10px_rgba(245,184,46,0.6)] transition-all ${
                                        isLoading
                                                ? "opacity-80 cursor-not-allowed"
                                                : "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(245,184,46,0.75)] active:scale-[0.98]"
                                }`}
                        >
                                {isLoading ? (
                                        <>
                                                <Spinner size="sm" color="#000" />
                                                <span>Checking email...</span>
                                        </>
                                ) : (
                                        <span>Continue →</span>
                                )}
                        </button>

                        {/* <div className="mt-6 text-center text-[13px] text-[#9a9a9a]">
        Different account?{" "}
        <button
          type="button"
          onClick={resetToEmail}
          className="bg-transparent border-none text-[#f5b82e] font-semibold cursor-pointer hover:underline ml-1"
        >
          Use another email
        </button>
      </div> */}
                </div>
        );
}
