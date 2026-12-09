import { useState } from "react";
import { XIcon } from "@phosphor-icons/react";
import { DeleteCustomer } from "../../../../services/dashboard/dashboardCustomers/DeleteCustomer";

interface DeleteCustomerModalProps {
  customer: { id: string; name: string; seller_id: string } | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteCustomerModal({
  customer,
  onClose,
  onDeleted,
}: DeleteCustomerModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!customer) return null;

  async function handleDelete() {
    if (!customer) return;
    setError(null);
    setIsDeleting(true);
    try {
      await DeleteCustomer({ customerId: customer.id, sellerId: customer.seller_id });
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete customer.");
    } finally {
      setIsDeleting(false);
    }
  }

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
              Delete Customer
            </h2>
            <p className="text-xs text-[#88837a] mt-0.5">
              Permanently delete {customer.name} and their matching orders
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

        {/* Body */}
        <div className="p-5 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}
          <div className="text-sm text-[#d8cebd] leading-relaxed">
            <p>This will permanently delete <strong>{customer.name}</strong>.</p>
            <p className="mt-2">
              Their matching orders and order items are deleted too. This cannot be undone.
            </p>
            <p className="mt-2 text-xs text-[#88837a]">
              Customer ID: {customer.id}
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 rounded-lg bg-[#1d1912] border border-[#2a2419] text-[#a39d90] text-sm hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 rounded-lg bg-red-600 border border-red-500/50 text-white text-sm hover:bg-red-500 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete customer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
