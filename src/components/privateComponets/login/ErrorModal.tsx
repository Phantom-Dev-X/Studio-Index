import React, { useState } from "react";

interface ErrorModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description: string;
    actionType?: "signin" | "signup";
}

export default function ErrorModal({
    isOpen,
    onClose,
    title,
    description,
    actionType = "signin",
}: ErrorModalProps) {
    const [showReportForm, setShowReportForm] = useState(false);
    const [reportDetails, setReportDetails] = useState("");
    const [reported, setReported] = useState(false);

    if (!isOpen) return null;

    const handleSendReport = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you can send to backend/Supabase/API
        console.log("Report submitted:", {
            type: actionType,
            details: reportDetails,
            timestamp: new Date().toISOString(),
        });
        setReported(true);
        setTimeout(() => {
            setReported(false);
            setShowReportForm(false);
            setReportDetails("");
            onClose();
        }, 1800);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#121212] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl relative text-left">
                {!showReportForm ? (
                    <div>
                        <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4 text-red-400">
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                />
                            </svg>
                        </div>

                        <h3 className="text-xl font-semibold text-white tracking-tight">
                            {title}
                        </h3>
                        <p className="text-sm text-[#9a9a9a] mt-2 leading-relaxed">
                            {description}
                        </p>

                        <div className="mt-4 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs text-[#a0a0a0] flex flex-col gap-1.5">
                            <p>• Check your internet connection.</p>
                            <p>• Refresh the page and try again.</p>
                            <p>• If the issue continues, report it below.</p>
                        </div>

                        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="flex-1 py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white rounded-xl text-sm font-medium transition cursor-pointer"
                            >
                                Refresh page
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowReportForm(true)}
                                className="flex-1 py-2.5 px-4 bg-[#f5b82e] hover:bg-[#e5aa27] text-black rounded-xl text-sm font-semibold transition cursor-pointer"
                            >
                                Report issue
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full mt-2.5 py-2 text-xs text-[#707070] hover:text-[#a0a0a0] transition"
                        >
                            Dismiss
                        </button>
                    </div>
                ) : (
                    <div>
                        <h3 className="text-lg font-semibold text-white">
                            Report an issue
                        </h3>
                        <p className="text-xs text-[#9a9a9a] mt-1">
                            Describe what happened and we will look into it.
                        </p>

                        {reported ? (
                            <div className="py-8 text-center text-emerald-400 text-sm font-medium">
                                ✓ Thanks! Your report has been submitted.
                            </div>
                        ) : (
                            <form onSubmit={handleSendReport} className="mt-4">
                                <textarea
                                    value={reportDetails}
                                    onChange={(e) =>
                                        setReportDetails(e.target.value)
                                    }
                                    rows={4}
                                    required
                                    placeholder="e.g. Could not create account, error said..."
                                    className="w-full bg-[#181818] border border-white/10 rounded-xl p-3 text-sm text-white placeholder-[#5c5c5c] focus:outline-none focus:border-[#f5b82e] resize-none"
                                />

                                <div className="mt-4 flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowReportForm(false)}
                                        className="py-2.5 px-4 bg-white/5 hover:bg-white/10 text-[#9a9a9a] rounded-xl text-sm font-medium transition cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-2.5 px-4 bg-[#f5b82e] hover:bg-[#e5aa27] text-black rounded-xl text-sm font-semibold transition cursor-pointer"
                                    >
                                        Submit report
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

