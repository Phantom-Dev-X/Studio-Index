import { useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
interface LoginWelcomeProps {
    showWelcome: boolean;
}

const welcomeLetters = [
    { char: "Y", gold: false, delay: "1.6s" },
    { char: "o", gold: false, delay: "1.66s" },
    { char: "u", gold: false, delay: "1.72s" },
    { char: "'", gold: false, delay: "1.78s" },
    { char: "r", gold: false, delay: "1.84s" },
    { char: "e", gold: false, delay: "1.9s" },
    { char: "\u00A0", gold: false, delay: "1.93s" },
    { char: "i", gold: true, delay: "1.96s" },
    { char: "n", gold: true, delay: "2.02s" },
];

export default function LoginWelcome({ showWelcome }: LoginWelcomeProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const navigate = useNavigate();
    const goToDashboard = useCallback(() => {
        navigate("/Dashboard");
    }, [navigate]);
    useEffect(() => {
        if (!showWelcome) return;

        let rafId: number;
        let goTimerId: number;
        const startTime = performance.now();

        // Auto-navigate after sequence finishes (~4.6s)
        goTimerId = window.setTimeout(goToDashboard, 4600);

        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext("2d");
            const dpr = window.devicePixelRatio || 1;

            const resize = () => {
                if (!canvas) return;
                canvas.width = window.innerWidth * dpr;
                canvas.height = window.innerHeight * dpr;
                if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            };
            resize();
            window.addEventListener("resize", resize);

            const cx = () => window.innerWidth / 2;
            const cy = () => window.innerHeight / 2 - 60;
            const N = 160;

            const parts = Array.from({ length: N }, () => {
                const a = Math.random() * Math.PI * 2;
                const sp = 2 + Math.random() * 7;
                return {
                    x: cx(),
                    y: cy(),
                    vx: Math.cos(a) * sp,
                    vy: Math.sin(a) * sp,
                    r: 0.8 + Math.random() * 2.2,
                    delay: Math.random() * 0.4,
                };
            });

            const frame = (now: number) => {
                if (!ctx) return;
                const t = (now - startTime) / 1000;
                ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

                for (const p of parts) {
                    if (t < p.delay) continue;
                    if (t < 1.4) {
                        p.x += p.vx;
                        p.y += p.vy;
                        p.vx *= 0.94;
                        p.vy *= 0.94;
                    } else {
                        const dx = cx() - p.x;
                        const dy = cy() - p.y;
                        p.x += dx * 0.06;
                        p.y += dy * 0.06;
                    }

                    const fade = t > 2.6 ? Math.max(0, 1 - (t - 2.6) * 1.5) : 1;
                    ctx.beginPath();
                    ctx.fillStyle = `rgba(255, 217, 118, ${0.85 * fade})`;
                    ctx.shadowColor = "rgba(245, 184, 46, 0.9)";
                    ctx.shadowBlur = 10;
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.shadowBlur = 0;

                if (t < 3.4) {
                    rafId = requestAnimationFrame(frame);
                } else {
                    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
                }
            };

            rafId = requestAnimationFrame(frame);

            return () => {
                clearTimeout(goTimerId);
                cancelAnimationFrame(rafId);
                window.removeEventListener("resize", resize);
            };
        }

        return () => {
            clearTimeout(goTimerId);
        };
    }, [showWelcome, goToDashboard]);

    if (!showWelcome) return null;

    return (
        <div
            role="region"
            aria-live="polite"
            onClick={() => {
                if (performance.now() > 1500) goToDashboard();
            }}
            className="fixed inset-0 z-50 bg-[#070707] flex flex-col items-center justify-center overflow-hidden animate-in fade-in duration-500 cursor-pointer"
        >
            {/* Particle canvas */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
            />

            {/* Animated Ring & Checkmark */}
            <div className="relative w-[150px] h-[150px] mb-8 pointer-events-none">
                <div
                    className="absolute -inset-[30px] rounded-full pointer-events-none"
                    style={{
                        background:
                            "radial-gradient(circle, rgba(245,184,46,.45), transparent 62%)",
                        animation: "haloIn 1.6s ease-out 1.5s forwards",
                        opacity: 0,
                        transform: "scale(0.4)",
                    }}
                />

                <svg
                    viewBox="0 0 150 150"
                    className="w-full h-full overflow-visible"
                >
                    <circle
                        cx="75"
                        cy="75"
                        r="70"
                        fill="none"
                        stroke="rgba(245,184,46,0.18)"
                        strokeWidth="1.5"
                    />
                    <circle
                        cx="75"
                        cy="75"
                        r="70"
                        fill="none"
                        stroke="#f5b82e"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        transform="rotate(-90 75 75)"
                        style={{
                            strokeDasharray: 440,
                            strokeDashoffset: 440,
                            animation:
                                "drawRing 1.1s cubic-bezier(.65,0,.35,1) 0.35s forwards",
                        }}
                    />
                    <path
                        d="M48 78 L67 97 L104 58"
                        fill="none"
                        stroke="#ffd976"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                            strokeDasharray: 70,
                            strokeDashoffset: 70,
                            animation:
                                "drawTick 0.6s cubic-bezier(.65,0,.35,1) 1.35s forwards",
                        }}
                    />
                </svg>
            </div>

            {/* Letter-by-letter reveal: "You're in" */}
            <h2 className="text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight leading-none flex gap-[0.02em] select-none">
                {welcomeLetters.map((item, idx) => (
                    <span
                        key={idx}
                        className={`inline-block ${
                            item.gold
                                ? "bg-gradient-to-r from-[#b8801a] via-[#f5b82e] to-[#fff3c4] bg-[length:220%_100%] bg-clip-text text-transparent"
                                : "text-white"
                        }`}
                        style={{
                            opacity: 0,
                            transform: "translateY(24px) scale(0.96)",
                            filter: "blur(10px)",
                            animation: `charIn 0.9s cubic-bezier(.2,.8,.2,1) ${item.delay} forwards${
                                item.gold
                                    ? ", shimmer 2.4s linear 2.9s infinite"
                                    : ""
                            }`,
                        }}
                    >
                        {item.char}
                    </span>
                ))}
            </h2>

            <p
                className="mt-4 text-[#9a9a9a] text-base select-none"
                style={{
                    opacity: 0,
                    transform: "translateY(10px)",
                    animation: "charIn 0.8s ease 2.4s forwards",
                }}
            >
                Your studio is ready. Opening your store.
            </p>

            {/* Countdown Progress Bar */}
            <div className="w-[min(340px,72vw)] h-0.5 bg-white/[0.16] rounded-full mt-10 overflow-hidden">
                <i
                    className="block h-full bg-gradient-to-r from-[#b8801a] to-[#ffd976] shadow-[0_0_14px_#f5b82e]"
                    style={{
                        width: 0,
                        animation:
                            "fillProgress 3.6s cubic-bezier(.4,0,.2,1) 1.2s forwards",
                    }}
                />
            </div>

            {/* Skip Button */}
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    goToDashboard();
                }}
                className="absolute bottom-7 right-7 bg-transparent border-none text-[#5c5c5c] hover:text-[#9a9a9a] text-sm cursor-pointer transition-colors"
                style={{
                    opacity: 0,
                    animation: "charIn 0.6s ease 1s forwards",
                }}
            >
                Skip
            </button>
        </div>
    );
}
