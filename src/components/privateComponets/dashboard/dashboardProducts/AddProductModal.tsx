import { useEffect, useState } from "react";
import { XIcon, PlusIcon, ImageIcon, TagIcon } from "@phosphor-icons/react";
import type { CreateProductInput } from "../../../../services/dashboard/dashboardProducts/CreateProduct";

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" fill="#1a1610"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6a6456" font-family="sans-serif" font-size="22">No Image</text></svg>',
  );

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (input: CreateProductInput) => Promise<void>;
}

export function AddProductModal({
  isOpen,
  onClose,
  onCreate,
}: AddProductModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState<"Published" | "Draft">("Published");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSubmitting) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  function resetForm() {
    setName("");
    setPrice("");
    setImageUrl("");
    setStatus("Published");
    setTagInput("");
    setTags([]);
    setError(null);
  }

  function addTag(raw: string) {
    const cleaned = raw.trim().replace(/,+$/, "");
    if (!cleaned || tags.includes(cleaned)) return;
    setTags((prev) => [...prev, cleaned]);
    setTagInput("");
  }

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    }
  }

  function removeTag(tagToRemove: string) {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const pendingTag = tagInput.trim();
    const finalTags =
      pendingTag && !tags.includes(pendingTag) ? [...tags, pendingTag] : tags;

    setIsSubmitting(true);
    try {
      await onCreate({
        name: name.trim(),
        price: Math.max(0, Number(price) || 0),
        image_url: imageUrl.trim() || PLACEHOLDER_IMAGE,
        status,
        tags: finalTags,
      });
      resetForm();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create product.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#14110c] border border-[#2a2419] shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#231e15]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Add New Product
            </h2>
            <p className="text-xs text-[#88837a] mt-0.5">
              Fill in the details below to add a product to your store
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#1d1912] hover:bg-[#2a2419] text-[#88837a] hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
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
              {imageUrl.trim() ? (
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
                Image URL <span className="text-[#6a6456]">(optional)</span>
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Leave empty for default placeholder"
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
              placeholder="e.g. Ankara Tote Bag"
              className="w-full rounded-xl bg-[#0c0b09] border border-[#231e15] focus:border-[#f6b91c]/50 px-3.5 py-2.5 text-sm text-[#f5f1e6] placeholder:text-[#5a5649] outline-none transition-colors"
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
              Price (₦)
            </label>
            <input
              type="number"
              min="0"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 35000"
              className="w-full rounded-xl bg-[#0c0b09] border border-[#231e15] focus:border-[#f6b91c]/50 px-3.5 py-2.5 text-sm text-[#f5f1e6] placeholder:text-[#5a5649] outline-none transition-colors"
            />
          </div>

          {/* Visibility */}
          <div>
            <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
              Visibility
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

          {/* Tags */}
          <div>
            <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
              Tags <span className="text-[#6a6456]">(press Enter or comma)</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 rounded-xl bg-[#0c0b09] border border-[#231e15] focus-within:border-[#f6b91c]/50 px-3 py-2">
                <TagIcon size={15} className="text-[#6a6456] shrink-0" />
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="e.g. bags, ankara, fashion"
                  className="w-full bg-transparent text-sm text-[#f5f1e6] placeholder:text-[#5a5649] outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => addTag(tagInput)}
                className="px-3 py-2 rounded-xl bg-[#231e15] hover:bg-[#2e2819] text-xs font-medium text-[#d4cfc5] hover:text-white transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#231e15] border border-[#3a3226] text-xs text-[#f5f1e6]"
                  >
                    <span>#{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="text-[#88837a] hover:text-white cursor-pointer"
                    >
                      <XIcon size={11} weight="bold" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#231e15]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#1d1912] hover:bg-[#2a2419] text-[#d4cfc5] text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] text-xs sm:text-sm font-bold shadow-[0_4px_14px_rgba(246,185,28,0.25)] transition-all cursor-pointer disabled:opacity-60"
            >
              <PlusIcon size={16} weight="bold" />
              <span>{isSubmitting ? "Creating..." : "Create Product"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
