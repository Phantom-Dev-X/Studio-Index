import { useEffect, useState } from "react";
import { XIcon, FloppyDiskIcon, ImageIcon } from "@phosphor-icons/react";
import type { ProductData } from "./ProductCard";

interface EditProductModalProps {
  product: ProductData | null;
  onClose: () => void;
  onSave: (updated: ProductData) => Promise<void> | void;
}

export function EditProductModal({
  product,
  onClose,
  onSave,
}: EditProductModalProps) {
  const [name, setName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState<"Published" | "Draft">("Published");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setNewPrice(String(product.price));
    setImageUrl(product.image_url ?? product.image ?? "");
    setStatus(product.status ?? "Published");
    setError(null);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSaving) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [product, isSaving, onClose]);

  if (!product) return null;

  const currentOldPrice = product.price;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;

    setError(null);
    const numericNewPrice = Math.max(0, Number(newPrice) || 0);
    const hasDiscount = numericNewPrice < currentOldPrice;
    const discount = hasDiscount
      ? Math.round(((currentOldPrice - numericNewPrice) / currentOldPrice) * 100)
      : undefined;

    setIsSaving(true);
    try {
      await onSave({
        ...product,
        name: name.trim() || product.name,
        price: numericNewPrice,
        oldPrice: hasDiscount ? currentOldPrice : undefined,
        discount,
        status,
        image_url: imageUrl.trim() || product.image_url,
        image: imageUrl.trim() || product.image,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update product.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#14110c] border border-[#2a2419] shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#231e15]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Edit Product
            </h2>
            <p className="text-xs text-[#88837a] mt-0.5">
              Update your product details and pricing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#1d1912] hover:bg-[#2a2419] text-[#88837a] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <XIcon size={16} weight="bold" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Image preview + URL */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-[#0c0b09] border border-[#231e15] overflow-hidden shrink-0 flex items-center justify-center">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={name || "Product preview"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon size={22} className="text-[#6a6456]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
                Image URL
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl bg-[#0c0b09] border border-[#231e15] focus:border-[#f6b91c]/50 px-3.5 py-2 text-sm text-[#f5f1e6] placeholder:text-[#5a5649] outline-none transition-colors"
              />
            </div>
          </div>

          {/* Product Name */}
          <div>
            <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ankara Bag"
              className="w-full rounded-xl bg-[#0c0b09] border border-[#231e15] focus:border-[#f6b91c]/50 px-3.5 py-2.5 text-sm text-[#f5f1e6] placeholder:text-[#5a5649] outline-none transition-colors"
            />
          </div>

          {/* Old Price (read-only) & New Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
                Old Price (₦) <span className="text-[#6a6456]">(current)</span>
              </label>
              <input
                type="number"
                value={currentOldPrice}
                readOnly
                disabled
                className="w-full rounded-xl bg-[#0c0b09]/60 border border-[#231e15] px-3.5 py-2.5 text-sm text-[#88837a] outline-none cursor-not-allowed opacity-80"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
                New Price (₦)
              </label>
              <input
                type="number"
                min="0"
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full rounded-xl bg-[#0c0b09] border border-[#231e15] focus:border-[#f6b91c]/50 px-3.5 py-2.5 text-sm text-[#f5f1e6] outline-none transition-colors"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
              Visibility Status
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(["Published", "Draft"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatus(opt)}
                  className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    status === opt
                      ? opt === "Published"
                        ? "bg-[#20D985]/15 border-[#20D985]/50 text-[#20D985]"
                        : "bg-[#f6b91c]/15 border-[#f6b91c]/50 text-[#f6b91c]"
                      : "bg-[#0c0b09] border-[#231e15] text-[#88837a] hover:text-[#d4cfc5]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#231e15]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#1d1912] hover:bg-[#2a2419] text-[#d4cfc5] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] text-xs sm:text-sm font-bold shadow-[0_4px_14px_rgba(246,185,28,0.25)] transition-all cursor-pointer disabled:opacity-60"
            >
              <FloppyDiskIcon size={16} weight="bold" />
              <span>{isSaving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
