import React from "react";

interface GoBackProps {
  pageState: number;
  setPageState: React.Dispatch<React.SetStateAction<number>>;
  setHasPasswordError?: React.Dispatch<React.SetStateAction<boolean>>;
  setPasswordErrorMessage?: React.Dispatch<React.SetStateAction<string>>;
}

export default function GoBack({
  pageState,
  setPageState,
  setHasPasswordError,
  setPasswordErrorMessage,
}: GoBackProps) {
  const handleBack = () => {
    if (pageState > 1) {
      setPageState((prev) => prev - 1);
      if (setHasPasswordError) setHasPasswordError(false);
      if (setPasswordErrorMessage) setPasswordErrorMessage("");
    }
  };
  return (
    <div className="flex justify-between items-center mb-7 min-h-[20px]">
      {pageState > 1 ? (
        <button
          type="button"
          onClick={handleBack}
          className="text-[#9a9a9a] hover:text-white text-[13px] transition-colors cursor-pointer"
        >
          ← Back
        </button>
      ) : (
        <div />
      )}

      {/* Step dots indicator */}
      <div className="flex items-center gap-1.5 ml-auto">
        <span
          className={`w-6 h-[3px] rounded-full transition-colors duration-300 ${
            pageState >= 1 ? "bg-[#f5b82e]" : "bg-white/[0.16]"
          }`}
        />
        <span
          className={`w-6 h-[3px] rounded-full transition-colors duration-300 ${
            pageState >= 2 ? "bg-[#f5b82e]" : "bg-white/[0.16]"
          }`}
        />
        <span
          className={`w-6 h-[3px] rounded-full transition-colors duration-300 ${
            pageState >= 3 ? "bg-[#f5b82e]" : "bg-white/[0.16]"
          }`}
        />
      </div>
    </div>
  );
}
