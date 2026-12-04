import { useState } from "react";
import { LandingHeader } from "../components/publicComponets/LandingHeader";
import {
    BackgroungGrid,
    GlowDivs,
    LoginText,
    LoginSteps,
    GoBack,
    Stage1,
    Stage2,
    StageCreate,
    Stage2b,
} from "../components/privateComponets/login";
import LoginWelcome from "../components/privateComponets/login/LoginWelcome";

export default function LoginPage() {
    const [pageState, setPageState] = useState<number>(1);
    const [hasEmailError, setHasEmailError] = useState<boolean>(false);
    const [showWelcome, setShowWelcome] = useState<boolean>(false);
    const [isRegistered, setIsRegistered] = useState<boolean>(false);
    const [inputValue, setInputValue] = useState<string>("");

    // Returning user login state
    const [hasPasswordError, setHasPasswordError] = useState<boolean>(false);
    const [passwordErrorMessage, setPasswordErrorMessage] =
        useState<string>("");
    const [passwordValue, setPasswordValue] = useState<string>("");

    const resetToEmail = () => {
        setPageState(1);
        setPasswordValue("");
        setHasPasswordError(false);
        setPasswordErrorMessage("");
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

            {/* Main Content Shell */}
            <main className="relative z-10 max-w-[1180px] mx-auto px-6 py-8 md:py-16 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] items-center gap-12 min-h-[calc(100vh-80px)]">
                {/* Left: Brand and Steps */}
                <section className="flex flex-col gap-7">
                    <LoginText />
                    <LoginSteps />
                </section>

                {/* Right: The Login/Signup Door Panel */}
                <section className="bg-[#0d0d0d] border border-white/[0.16] rounded-3xl p-8 sm:p-10 shadow-[0_30px_80px_-30px_rgba(245,184,46,0.25)] transition-all max-w-[500px] w-full mx-auto lg:mx-0 overflow-hidden">
                    {/* Top Panel Bar */}
                    <GoBack
                        pageState={pageState}
                        setPageState={setPageState}
                        setHasPasswordError={setHasPasswordError}
                        setPasswordErrorMessage={setPasswordErrorMessage}
                    />

                    {/* PAGE STATE 1: Email Form */}
                    {pageState === 1 && (
                        <Stage1
                            setPageState={setPageState}
                            setHasEmailError={setHasEmailError}
                            hasEmailError={hasEmailError}
                            setIsRegistered={setIsRegistered}
                            inputValue={inputValue}
                            setInputValue={setInputValue}
                        />
                    )}

                    {/* PAGE STATE 2a: Returning Registered User (Sign In) */}
                    {pageState === 2 && isRegistered && (
                        <Stage2
                            hasPasswordError={hasPasswordError}
                            setHasPasswordError={setHasPasswordError}
                            setPasswordErrorMessage={setPasswordErrorMessage}
                            passwordErrorMessage={passwordErrorMessage}
                            setShowWelcome={setShowWelcome}
                            inputValue={inputValue}
                            resetToEmail={resetToEmail}
                            setPasswordValue={setPasswordValue}
                            passwordValue={passwordValue}
                        />
                    )}

                    {/* PAGE STATE 2b: New Unregistered User (Step 2: Name Studio & Instagram) */}
                    {pageState === 2 && !isRegistered && (
                        <Stage2b setPageState={setPageState} />
                    )}

                    {/* PAGE STATE 3: Set Password & Create Account */}
                    {pageState === 3 && (
                        <StageCreate
                            setShowWelcome={setShowWelcome}
                            inputValue={inputValue}
                            resetToEmail={resetToEmail}
                        />
                    )}
                </section>
            </main>

            {/* Welcome Sequence Overlay */}
            <LoginWelcome showWelcome={showWelcome} />

            {/* Global Embedded Animations */}
            <style>{`
        @keyframes drawRing {
          to { stroke-dashoffset: 0; }
        }
        @keyframes drawTick {
          to { stroke-dashoffset: 0; }
        }
        @keyframes haloIn {
          0% { opacity: 0; transform: scale(0.4); }
          40% { opacity: 1; }
          100% { opacity: 0.35; transform: scale(1.15); }
        }
        @keyframes charIn {
          to { opacity: 1; transform: none; filter: blur(0); }
        }
        @keyframes shimmer {
          from { background-position: 100% 0; }
          to { background-position: -100% 0; }
        }
        @keyframes fillProgress {
          to { width: 100%; }
        }
      `}</style>
        </div>
    );
}
