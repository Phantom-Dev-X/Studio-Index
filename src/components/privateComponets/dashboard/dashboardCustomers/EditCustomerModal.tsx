import { useEffect, useState } from "react";
import { XIcon, ImageIcon } from "@phosphor-icons/react";
import type { SellerCustomerRow } from "../../../../services/dashboard/dashboardCustomers/GetCustomers";
import supabase from "../../../../lib/supabase";

const AVATAR_BUCKET = "seller-customer-avatars";

interface EditCustomerModalProps {
  customer: SellerCustomerRow | null;
  onClose: () => void;
  onSave: (updated: { name: string; avatarPath: string | null }) => Promise<void> | void;
}

export function EditCustomerModal({
  customer,
  onClose,
  onSave,
}: EditCustomerModalProps) {
  const [name, setName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!customer) return;
    setName(customer.customer_name ?? "");
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);

    if (customer.avatar_path) {
      fetchSignedUrl(customer.avatar_path);
    } else {
      setSignedUrl(null);
    }
  }, [customer]);

  useEffect(() => {
    if (!customer) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSaving) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [customer, isSaving, onClose]);

  async function fetchSignedUrl(path: string) {
    if (!supabase) return;
    const { data, error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .createSignedUrl(path, 3600);
    if (error) {
      setSignedUrl(null);
      return;
    }
    setSignedUrl(data?.signedUrl ?? null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Customer name is required.");
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      let avatarPath: string | null = customer.avatar_path ?? null;

      if (selectedFile) {
        const fileName = `${Date.now()}-${selectedFile.name
          .replace(/\s+/g, "_")
          .toLowerCase()}`;
        const storagePath = `${customer.seller_id}/${customer.id}/${fileName}`;

        const { error: uploadError } = await supabase!.storage
          .from(AVATAR_BUCKET)
          .upload(storagePath, selectedFile, {
            upsert: true,
          });

        if (uploadError) throw new Error(uploadError.message);
        avatarPath = storagePath;
      }

      await onSave({ name: trimmedName, avatarPath });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update customer.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!customer) return null;

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
  }

  const displayUrl = previewUrl || signedUrl;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#14110c] border border-[#2a2419] shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#231e15]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Edit Customer
            </h2>
            <p className="text-xs text-[#88837a] mt-0.5">
              Update the customer&apos;s name and profile picture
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

          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0c0b09] border border-[#231e15] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#5a5649] focus:outline-none focus:border-[#c9a227]"
              placeholder="Customer name"
            />
          </div>

          {/* Picture */}
          <div>
            <label className="block text-xs font-medium text-[#a39d90] mb-1.5">
              Profile picture
            </label>
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-xl bg-[#0c0b09] border border-[#231e15] overflow-hidden shrink-0 flex items-center justify-center relative cursor-pointer"
                onClick={() => document.getElementById("customer-avatar-input")?.click()}
              >
                {displayUrl ? (
                  <img src={displayUrl} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon size={22} className="text-[#6a6456]" />
                )}
                <input
                  id="customer-avatar-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
                {selectedFile && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-[#c9a227] px-1.5 py-0.5 text-[10px] font-bold text-[#14110c]">
                    New
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#88837a]">
                  Choose a JPG or PNG to replace the current picture.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-[#1d1912] text-[#a39d90] text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a2419] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-[#c9a227] text-[#14110c] font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#e3c97e] transition-colors"
            >
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
