import { useEffect, useRef, useState } from "react";
import {
  PencilSimpleIcon,
  DotsThreeIcon,
  CopyIcon,
  EyeIcon,
  EyeSlashIcon,
  TrashIcon,
  LinkIcon,
} from "@phosphor-icons/react";

export interface ProductData {
  id: string | number;
  seller_id?: string;
  name: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  status?: "Published" | "Draft";
  image_url?: string;
  image?: string;
  created_at?: string;
}

/** Wavy SVG separator that sits between the image and the info section */
function WavySeparator() {
  return (
    <div className="absolute -top-[14px] left-0 right-0 z-10 pointer-events-none">
      <svg
        viewBox="0 0 400 20"
        preserveAspectRatio="none"
        className="w-full h-[14px] block"
        fill="#1a1610"
      >
        <path d="M0 20 Q50 0 100 12 Q150 24 200 10 Q250 -2 300 14 Q350 26 400 8 L400 20 Z" />
      </svg>
    </div>
  );
}

function formatPrice(n: number): string {
  return "₦" + n.toLocaleString();
}

export interface ProductCardProps {
  product: ProductData;
  onEdit?: (product: ProductData) => void;
  onDuplicate?: (product: ProductData) => void;
  onToggleStatus?: (product: ProductData) => void;
  onDelete?: (product: ProductData) => void;
}

export function ProductCard({
  product,
  onEdit,
  onDuplicate,
  onToggleStatus,
  onDelete,
}: ProductCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const imageSrc = product.image_url ?? product.image ?? "";
  const isPublished = product.status === "Published";
  const statusColor = isPublished
    ? "bg-[#20D985] text-[#0a2918]"
    : "bg-[#f6b91c] text-[#1a1200]";

  function handleCopyId() {
    navigator.clipboard?.writeText(String(product.id));
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setMenuOpen(false);
    }, 800);
  }

  return (
    <div className="group rounded-2xl border border-[#231e15] hover:border-[#f6b91c]/40 bg-[#110f0c] transition-all duration-300 hover:shadow-[0_0_24px_rgba(246,185,28,0.08)] flex flex-col">
      {/* Image area */}
      <div className="relative aspect-[4/3] bg-[#0c0b09] overflow-hidden rounded-t-2xl">
        <img
          src={imageSrc}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Status badge */}
        {product.status && (
          <span
            className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wide uppercase ${statusColor}`}
          >
            {product.status}
          </span>
        )}
      </div>

      {/* Info section with wavy top */}
      <div className="relative bg-[#1a1610] flex-1 rounded-b-2xl">
        <WavySeparator />
        <div className="px-3.5 sm:px-4 pt-3 pb-3 sm:pb-3.5 flex flex-col gap-2">
          {/* Product name */}
          <h3 className="text-sm sm:text-[15px] font-semibold text-white truncate leading-tight">
            {product.name}
          </h3>

          {/* Prices row */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm sm:text-base font-bold text-[#f6b91c]">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-xs text-[#6a6456] line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
            {product.discount && (
              <span className="ml-auto text-[10px] sm:text-xs font-bold text-[#20D985] bg-[#20D985]/15 px-2 py-0.5 rounded-full">
                {product.discount}%
              </span>
            )}
          </div>

          {/* Actions row */}
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => onEdit?.(product)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#231e15] hover:bg-[#2e2819] border border-[#3a3226] hover:border-[#f6b91c]/40 text-[#d4cfc5] hover:text-white text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer"
            >
              <PencilSimpleIcon size={14} weight="bold" />
              <span>Edit</span>
            </button>
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                className="w-9 h-9 rounded-xl bg-[#231e15] hover:bg-[#2e2819] border border-[#3a3226] hover:border-[#f6b91c]/40 text-[#88837a] hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer"
              >
                <DotsThreeIcon size={18} weight="bold" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 bottom-11 w-44 rounded-xl bg-[#16130e] border border-[#2a2419] shadow-[0_12px_32px_rgba(0,0,0,0.65)] py-1.5 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit?.(product);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                  >
                    <PencilSimpleIcon size={14} />
                    <span>Edit Product</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleStatus?.(product);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                  >
                    {isPublished ? <EyeSlashIcon size={14} /> : <EyeIcon size={14} />}
                    <span>{isPublished ? "Move to Draft" : "Publish"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDuplicate?.(product);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                  >
                    <CopyIcon size={14} />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                  >
                    <LinkIcon size={14} />
                    <span>{copied ? "Copied ID!" : "Copy Product ID"}</span>
                  </button>
                  <div className="my-1 border-t border-[#231e15]" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete?.(product);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <TrashIcon size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

