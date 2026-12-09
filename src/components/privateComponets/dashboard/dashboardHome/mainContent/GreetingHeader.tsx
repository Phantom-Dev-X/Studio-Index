import { useState, useRef, useEffect } from "react";
import { CalendarBlankIcon, CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import { GetSellerHeaderInfo, SELLER_PROFILE_UPDATED_EVENT } from "../../../../../services/dashboard/dashboardSettings/SellerSettingsService";
import type { SellerProfileData } from "../../../../../services/dashboard/dashboardSettings/SellerSettingsService";

const dateRangeOptions = [
    { label: "Today", value: "today" },
    { label: "Yesterday", value: "yesterday" },
    { label: "This week", value: "this_week" },
    { label: "This month", value: "this_month" },
    { label: "Last 3 months", value: "last_3_months" },
    { label: "All time", value: "all_time" },
];

interface GreetingHeaderProps {
    selectedRange?: string;
    setSelectedRange?: (range: string) => void;
}

export default function GreetingHeader({
    selectedRange = "this_week",
    setSelectedRange,
}: GreetingHeaderProps) {
    const [internalRange, setInternalRange] = useState("this_week");
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Seller profile data from database
    const [sellerInfo, setSellerInfo] = useState<{
        fullName: string;
        businessName: string;
        storeName: string;
    }>({
        fullName: "",
        businessName: "",
        storeName: "",
    });

    // Fetch seller profile data from database
    useEffect(() => {
        let mounted = true;
        GetSellerHeaderInfo().then((info: { fullName: string | null; businessName: string; storeName: string } | null) => {
            if (mounted && info) {
                setSellerInfo({
                    fullName: info.fullName || "",
                    businessName: info.businessName || "",
                    storeName: info.storeName || "",
                });
            }
        });

        const handleProfileUpdate = (e: Event) => {
            const detail = (e as CustomEvent<Partial<SellerProfileData>>).detail;
            if (!detail) return;
            setSellerInfo((prev) => ({
                fullName: detail.full_name ?? prev.fullName,
                businessName: detail.business_name ?? prev.businessName,
                storeName: detail.store_name ?? prev.storeName,
            }));
        };

        window.addEventListener(SELLER_PROFILE_UPDATED_EVENT, handleProfileUpdate);
        return () => {
            mounted = false;
            window.removeEventListener(SELLER_PROFILE_UPDATED_EVENT, handleProfileUpdate);
        };
    }, []);

    // Extract display name: surname from full_name, fallback to business_name, then store_name
    const getDisplayName = () => {
        const { fullName, businessName, storeName } = sellerInfo;

        if (fullName) {
            const nameParts = fullName.trim().split(/\s+/);
            return nameParts[nameParts.length - 1]; // Last word = surname
        }
        if (businessName) return businessName;
        if (storeName) return storeName;
        return "Merchant";
    };

    const activeRange = selectedRange !== undefined ? selectedRange : internalRange;
    const handleRangeChange = (val: string) => {
        if (setSelectedRange) {
            setSelectedRange(val);
        } else {
            setInternalRange(val);
        }
    };

    const selectedLabel =
        dateRangeOptions.find((o) => o.value === activeRange)?.label ?? "Last 7 days";

    // Close on outside click
    useEffect(() => {
        if (!isOpen) return;
        const handleClick = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [isOpen]);

    // Close on Escape
    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false);
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [isOpen]);

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-white flex items-center gap-2.5 tracking-tight">
                    <span>
                        Good morning,{" "}
                        {getDisplayName()}
                    </span>
                    <span className="inline-block text-2xl sm:text-3xl lg:text-4xl">
                        👋
                    </span>
                </h1>
                <p className="text-[#88837a] text-xs sm:text-sm md:text-base lg:text-lg mt-1 font-normal">
                    Here's what's happening with your store today.
                </p>
            </div>

            {/* Date Range Dropdown */}
            <div className="self-start sm:self-auto relative" ref={dropdownRef}>
                <button
                    type="button"
                    onClick={() => setIsOpen((prev) => !prev)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-[#110f0c] border text-xs sm:text-sm md:text-base font-medium transition-all duration-200 cursor-pointer shadow-sm ${isOpen
                        ? "border-[#f6b91c]/60 ring-2 ring-[#f6b91c]/15 text-[#f6b91c]"
                        : "border-[#231e15] hover:border-[#f6b91c]/40 text-[#d4cfc5]"
                        }`}
                >
                    <CalendarBlankIcon size={18} className={isOpen ? "text-[#f6b91c]" : "text-[#88837a]"} />
                    <span>{selectedLabel}</span>
                    <CaretDownIcon
                        size={14}
                        className={`transition-transform duration-200 ${isOpen ? "rotate-180 text-[#f6b91c]" : "text-[#88837a]"
                            }`}
                    />
                </button>

                {/* Dropdown Panel */}
                {isOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#231e15] bg-[#0e0d0a] shadow-[0_16px_48px_rgba(0,0,0,0.7),0_0_0_1px_rgba(247,185,44,0.08)] overflow-hidden z-50 animate-[menuReveal_0.15s_cubic-bezier(0.16,1,0.3,1)]">
                        {/* Top gold hairline */}
                        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#f6b91c]/50 to-transparent" />

                        <div className="py-1.5">
                            {dateRangeOptions.map((option) => {
                                const isSelected = option.value === activeRange;
                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => {
                                            handleRangeChange(option.value);
                                            setIsOpen(false);
                                        }}
                                        className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left text-sm transition-colors duration-100 cursor-pointer ${isSelected
                                            ? "text-[#f6b91c] bg-[#f6b91c]/[0.08]"
                                            : "text-[#c8c3b8] hover:text-white hover:bg-white/[0.04]"
                                            }`}
                                    >
                                        <span className={isSelected ? "font-semibold" : "font-normal"}>
                                            {option.label}
                                        </span>
                                        {isSelected && (
                                            <CheckIcon size={14} weight="bold" className="text-[#f6b91c] shrink-0" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
