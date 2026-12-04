import {
    ArrowRightIcon,
    ThumbsUpIcon,
    TrophyIcon,
} from "@phosphor-icons/react";
import earbuds from "../../../../../assets/products/Glossy Earbuds with Golden Orbit.png";
import Bagpack from "../../../../../assets/products/bagpack.png";
import dd from "../../../../../assets/products/p25-white-sneakers.jpg";
import rank1 from "../../../../../assets/ranks/rank1.png";
import rank2 from "../../../../../assets/ranks/rank2.png";
import rank3 from "../../../../../assets/ranks/rank3.png";
import catalogMomentumBg from "../../../../../assets/catalog-momentum-bg.jpg";
import supabase from "../../../../../lib/supabase";
import { useEffect, useState } from "react";

const fallbackImages = [earbuds, Bagpack, dd];
const rankBadges = [rank1, rank2, rank3];

const cardThemes = [
    {
        bg: "from-[#f5a623]/20 via-[#18130b]/90 to-[#120f0a]/95",
        border: "border-[#f5a623]/35 hover:border-[#f6b91c]/60",
        shadow: "shadow-[0_8px_24px_-6px_rgba(245,166,35,0.18)]",
    },
    {
        bg: "from-[#8e9aa8]/15 via-[#131518]/90 to-[#0e1013]/95",
        border: "border-[#8e9aa8]/30 hover:border-[#8e9aa8]/50",
        shadow: "shadow-[0_8px_24px_-6px_rgba(142,154,168,0.12)]",
    },
    {
        bg: "from-[#d97706]/15 via-[#18120b]/90 to-[#120e09]/95",
        border: "border-[#d97706]/30 hover:border-[#d97706]/50",
        shadow: "shadow-[0_8px_24px_-6px_rgba(217,119,6,0.15)]",
    },
    {
        bg: "from-[#2b2419]/40 via-[#15120d]/90 to-[#100e0a]/95",
        border: "border-[#2e261a] hover:border-[#f6b91c]/35",
        shadow: "shadow-[0_6px_18px_-6px_rgba(0,0,0,0.4)]",
    },
];

export default function TopProduct() {
    const [product, setProducts] = useState<any[] | null>(null);

    const getTopProducts = async () => {
        if (!supabase) return;
        const { data, error } = await supabase.rpc("get_top_products", {
            p_limit: 5,
        });
        if (error) {
            console.log("the error fir get top product is", error.message);
            setProducts(null);
        } else {
            setProducts(data || []);
        }
    };

    useEffect(() => {
        getTopProducts();
    }, []);

    const displayedProducts = product ? product.slice(0, 1) : [];
    const isDense = displayedProducts.length >= 4;
    const isSparse = displayedProducts.length > 0 && displayedProducts.length < 3;

    return (
        <div className="@container relative overflow-hidden lg:col-span-5 xl:col-span-4 rounded-3xl bg-[#0c0a07] border border-[#231e15] p-5 sm:p-6 lg:p-7 flex flex-col min-h-[480px] sm:min-h-[520px] md:min-h-[560px] lg:min-h-[600px] h-full">
            {/* Embedded ambient stage background when there are only 1-2 products */}
            {isSparse && (
                <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] opacity-65"
                    style={{
                        backgroundImage: `url(${catalogMomentumBg})`,
                        backgroundSize: "cover",
                        backgroundPosition: "right bottom",
                        WebkitMaskImage:
                            "linear-gradient(to top, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0) 100%)",
                        maskImage:
                            "linear-gradient(to top, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0) 100%)",
                    }}
                />
            )}

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between gap-2.5 pb-4 shrink-0">
                <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="text-[#f6b91c] shrink-0">
                        <TrophyIcon
                            size={22}
                            weight="fill"
                            className="w-5 h-5 sm:w-6 sm:h-6"
                        />
                    </span>
                    <h2 className="font-bold text-white tracking-tight whitespace-nowrap text-[clamp(1rem,4.2cqw,1.4rem)]">
                        Top Products
                    </h2>
                </div>
                <button
                    type="button"
                    className="shrink-0 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#f6b91c] hover:text-[#ffd35c] transition-colors cursor-pointer group whitespace-nowrap"
                >
                    <span>View All</span>
                    <ArrowRightIcon
                        size={15}
                        weight="bold"
                        className="transition-transform group-hover:translate-x-0.5"
                    />
                </button>
            </div>

            {/* Empty State when no data or 0 products */}
            {product === null || product.length === 0 ? (
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center py-6 sm:py-8 text-center">
                    <div className="relative mb-4 flex items-center justify-center w-full">
                        <div className="absolute w-[45%] h-[45%] min-w-[130px] min-h-[130px] bg-[#f6b91c]/12 rounded-full blur-2xl pointer-events-none" />
                        <img
                            src="Glowing Golden Open Box.png"
                            alt="No products"
                            className="w-[40%] max-w-[220px] min-w-[120px] lg:max-w-[260px] xl:max-w-[290px] h-auto object-contain relative z-10 drop-shadow-[0_8px_20px_rgba(246,185,28,0.18)]"
                        />
                    </div>
                    <h3 className="font-bold text-white whitespace-nowrap text-[clamp(1rem,4.5cqw,1.65rem)]">
                        No products yet
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base text-[#88837a] mt-1.5 max-w-[220px] sm:max-w-[280px] leading-relaxed">
                        Start adding products to see your top performers here.
                    </p>
                    <button
                        type="button"
                        className="mt-5 sm:mt-6 inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] font-bold text-xs sm:text-sm md:text-base shadow-[0_4px_16px_rgba(246,185,28,0.2)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                    >
                        <span>Add Products</span>
                        <ArrowRightIcon size={15} weight="bold" />
                    </button>
                </div>
            ) : (
                <div
                    className={`relative z-10 flex-1 flex flex-col gap-2.5 sm:gap-3 py-1.5 ${isSparse ? "justify-start" : "justify-between"
                        }`}
                >
                    {displayedProducts.map((item: any, idx: number) => {
                        const imgSrc =
                            item.product_image_url ||
                            fallbackImages[idx % fallbackImages.length];
                        const theme = cardThemes[Math.min(idx, cardThemes.length - 1)];
                        const rankImg = idx < 3 ? rankBadges[idx] : null;

                        return (
                            <div
                                key={item.product_id}
                                className={`relative group flex items-center justify-between rounded-2xl bg-gradient-to-r ${theme.bg} border ${theme.border} ${theme.shadow} backdrop-blur-md overflow-hidden transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${isDense
                                    ? "flex-1 min-h-[72px] p-2.5 sm:p-3"
                                    : isSparse
                                        ? "min-h-[96px] sm:min-h-[108px] p-4 sm:p-4.5"
                                        : "flex-1 min-h-[96px] sm:min-h-[108px] md:min-h-[116px] p-4 sm:p-5"
                                    }`}
                            >
                                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1 z-10 pr-2">
                                    {/* Rank Wreath Badge (1-3) or Sculpted Medallion (4-5) */}
                                    {rankImg ? (
                                        <div
                                            className={`shrink-0 bg-center bg-contain bg-no-repeat flex items-center justify-center filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] ${isDense
                                                ? "w-10 h-10 sm:w-11 sm:h-11"
                                                : "w-13 h-13 sm:w-15 sm:h-15"
                                                }`}
                                            style={{ backgroundImage: `url(${rankImg})` }}
                                        />
                                    ) : (
                                        <div
                                            className={`shrink-0 rounded-xl bg-gradient-to-br from-[#262017] to-[#120f0a] border border-[#3a3021] flex items-center justify-center font-extrabold text-[#c8b99e] shadow-inner ${isDense
                                                ? "w-10 h-10 sm:w-11 sm:h-11 text-xs sm:text-sm"
                                                : "w-13 h-13 sm:w-14 sm:h-14 text-sm"
                                                }`}
                                        >
                                            #{idx + 1}
                                        </div>
                                    )}

                                    {/* Product Thumbnail */}
                                    <div
                                        className={`rounded-2xl bg-[#18140e] border border-white/10 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-md ${isDense
                                            ? "w-11 h-11 sm:w-12 sm:h-12"
                                            : "w-14 h-14 sm:w-16 sm:h-16"
                                            }`}
                                    >
                                        <img
                                            src={imgSrc}
                                            alt={item.product_name}
                                            className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>

                                    {/* Product Details */}
                                    <div className="min-w-0 flex-1 flex flex-col justify-center">
                                        <p
                                            className={`text-white font-semibold truncate group-hover:text-[#f6b91c] transition-colors leading-snug ${isDense ? "text-xs sm:text-sm" : "text-sm sm:text-base"
                                                }`}
                                        >
                                            {item.product_name}
                                        </p>
                                        <p
                                            className={`text-[#9c9486] font-medium ${isDense ? "text-[11px] sm:text-xs mt-0.5" : "text-xs sm:text-sm mt-1"
                                                }`}
                                        >
                                            {item.total_units_sold}{" "}
                                            {item.total_units_sold === 1 ? "sale" : "sales"}
                                        </p>
                                    </div>
                                </div>

                                {/* Thumbs Up / Count Pill on the right */}
                                <div
                                    className={`shrink-0 flex items-center gap-1.5 rounded-full bg-[#1e180f]/80 border border-[#f6b91c]/25 text-[#f6b91c] font-bold shadow-sm z-10 ${isDense
                                        ? "px-2.5 py-1.5 text-xs"
                                        : "px-3.5 sm:px-4 py-2 text-xs sm:text-sm"
                                        }`}
                                >
                                    <ThumbsUpIcon size={isDense ? 14 : 16} weight="fill" />
                                    <span>{item.total_units_sold}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Bottom View All Button matching design */}
            {displayedProducts.length > 0 && (
                <button
                    type="button"
                    className="relative z-10 mt-3.5 shrink-0 w-full py-3 rounded-xl bg-[#17140f]/90 hover:bg-[#201b13] border border-[#2a2318] backdrop-blur-md text-[#d6cec0] hover:text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                    <span className="w-3.5 h-3.5 grid grid-cols-2 gap-0.5">
                        <span className="bg-[#f6b91c] rounded-xs"></span>
                        <span className="bg-[#f6b91c] rounded-xs"></span>
                        <span className="bg-[#f6b91c] rounded-xs"></span>
                        <span className="bg-[#f6b91c] rounded-xs"></span>
                    </span>
                    <span>View All Products</span>
                    <ArrowRightIcon size={14} weight="bold" />
                </button>
            )}
        </div>
    );
}
