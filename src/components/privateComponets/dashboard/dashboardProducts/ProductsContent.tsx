import { useEffect, useRef, useState } from "react";
import {
  PackageIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  CaretDownIcon,
  SquaresFourIcon,
  ListIcon,
  BagIcon,
  ShoppingCartIcon,
  UsersThreeIcon,
  PencilSimpleIcon,
  DotsThreeIcon,
  CopyIcon,
  EyeIcon,
  EyeSlashIcon,
  TrashIcon,
  LinkIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { StatCard } from "../shared/StatCard";
import type { StatCardData } from "../shared/StatCard";
import { ProductCard } from "./ProductCard";
import type { ProductData } from "./ProductCard";
import { EditProductModal } from "./EditProductModal";
import { AddProductModal } from "./AddProductModal";
import earbud from "../../../../assets/products/Glossy Earbuds with Golden Orbit.png";
import nikeshoe from "../../../../assets/products/nikeshoes.png";
import ps5 from "../../../../assets/products/ps5.png";
import smartwatch from "../../../../assets/products/smartwatch.png";
import bag from "../../../../assets/products/bagpack.png";
import headset from "../../../../assets/products/headset.png";
import iphone from "../../../../assets/products/iphone15.png";
import hoddie from "../../../../assets/products/hoodie.jpg";
import { GetProducts } from "../../../../services/dashboard/dashboardProducts/GetProducts";
import { CreateProduct } from "../../../../services/dashboard/dashboardProducts/CreateProduct";
import type { CreateProductInput } from "../../../../services/dashboard/dashboardProducts/CreateProduct";
import { UpdateProduct } from "../../../../services/dashboard/dashboardProducts/UpdateProduct";
import { DeleteProduct } from "../../../../services/dashboard/dashboardProducts/DeleteProduct";
import supabase from "../../../../lib/supabase";

/* ── Dummy products ── */

const DUMMY_PRODUCTS: ProductData[] = [
  {
    id: 1,
    name: "Wireless Earbuds Pro",
    price: 45_000,
    oldPrice: 60_000,
    discount: 25,
    status: "Published",
    image: earbud,
  },
  {
    id: 2,
    name: "Air Max Sneakers",
    price: 80_000,
    oldPrice: 100_000,
    discount: 20,
    status: "Published",
    image: nikeshoe,
  },
  {
    id: 3,
    name: "Smart Watch Series 9",
    price: 75_000,
    oldPrice: 90_000,
    discount: 17,
    status: "Published",
    image: smartwatch,
  },
  {
    id: 4,
    name: "Travel Backpack",
    price: 35_000,
    oldPrice: 45_000,
    discount: 22,
    status: "Published",
    image: bag,
  },
  {
    id: 5,
    name: "PS5 DualSense Controller",
    price: 60_000,
    oldPrice: 70_000,
    discount: 14,
    status: "Published",
    image: ps5,
  },
  {
    id: 6,
    name: "Noise Cancelling Headphones",
    price: 90_000,
    status: "Draft",
    image: headset,
  },
  {
    id: 7,
    name: "iPhone 15 Pro",
    price: 650_000,
    oldPrice: 700_000,
    discount: 7,
    status: "Published",
    image: iphone,
  },
  {
    id: 8,
    name: "Premium Hoodie",
    price: 40_000,
    oldPrice: 50_000,
    discount: 20,
    status: "Published",
    image: hoddie,
  },
];

interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalNewCustomers: number;
}

type StatusFilter = "all" | "Published" | "Draft";
type SortOption = "newest" | "oldest" | "price_desc" | "price_asc" | "name_asc";
type DropdownId = "status" | "category" | "sort";

interface FilterDropdownOption<T extends string> {
  label: string;
  value: T;
}

interface FilterDropdownProps<T extends string> {
  label: string;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  options: FilterDropdownOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  emptyMessage?: string;
}

/* ── Filter dropdown button + menu ── */
function FilterDropdown<T extends string>({
  label,
  isOpen,
  onToggle,
  onClose,
  options,
  selectedValue,
  onSelect,
  emptyMessage,
}: FilterDropdownProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#110f0c] border text-[#d4cfc5] text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
          isOpen
            ? "border-[#f6b91c]/50 text-white"
            : "border-[#231e15] hover:border-[#f6b91c]/40"
        }`}
      >
        <span>{label}</span>
        <CaretDownIcon
          size={14}
          className={`text-[#88837a] transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#f6b91c]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 min-w-[180px] rounded-xl bg-[#16130e] border border-[#2a2419] shadow-[0_12px_32px_rgba(0,0,0,0.55)] py-1.5 z-30">
          {options.map((option) => {
            const isSelected = option.value === selectedValue;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onSelect(option.value);
                  onClose();
                }}
                className={`w-full text-left px-3.5 py-2 text-xs sm:text-sm transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#f6b91c]/15 text-[#f6b91c] font-semibold"
                    : "text-[#d4cfc5] hover:bg-[#231e15] hover:text-white"
                }`}
              >
                {option.label}
              </button>
            );
          })}
          {emptyMessage && (
            <div className="px-3.5 py-2 text-xs text-[#6a6456] border-t border-[#231e15] mt-1">
              {emptyMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const STATUS_OPTIONS: FilterDropdownOption<StatusFilter>[] = [
  { label: "All Products", value: "all" },
  { label: "Published", value: "Published" },
  { label: "Draft", value: "Draft" },
];

const CATEGORY_OPTIONS: FilterDropdownOption<"all">[] = [
  { label: "All Categories", value: "all" },
];

const SORT_OPTIONS: FilterDropdownOption<SortOption>[] = [
  { label: "Sort: Newest", value: "newest" },
  { label: "Sort: Oldest", value: "oldest" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Name: A – Z", value: "name_asc" },
];

export default function ProductsContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all">("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [openDropdown, setOpenDropdown] = useState<DropdownId | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductData | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | number | null>(null);
  const [copiedRowId, setCopiedRowId] = useState<string | number | null>(null);
  const [products, setProducts] = useState<ProductData[] | null>(null);
  const [statsData, setStatsData] = useState<DashboardStats>({
    totalSales: 0,
    totalOrders: 0,
    totalNewCustomers: 0,
  });

  useEffect(() => {
    async function loadData() {
      // 1. Fetch products from Supabase
      try {
        const fetchedProducts = await GetProducts();
        setProducts(fetchedProducts);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      }

      // 2. Fetch stats (matching dashboard home logic)
      try {
        const period = "all_time";

        const [salesResult, ordersResult, customersResult] = await Promise.all([
          supabase.rpc("get_sales_summary", { p_period: period }),
          supabase.rpc("get_total_orders", { p_period: period }),
          supabase.rpc("get_total_new_customers", { p_period: period }),
        ]);

        const failedResult = [salesResult, ordersResult, customersResult].find(
          (result) => result.error
        );
        if (failedResult) {
          console.error("Error fetching dashboard stats:", failedResult.error);
          return;
        }

        const salesSummary = salesResult.data?.[0];

        setStatsData({
          totalSales: Number(salesSummary?.total_sales ?? 0),
          totalOrders: Number(ordersResult.data ?? 0),
          totalNewCustomers: Number(customersResult.data ?? 0),
        });
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      }
    }

    loadData();
  }, []);

  const productStats: StatCardData[] = [
    {
      label: "Total Products",
      value: String(products?.length ?? 0),
      change: "+0%",
      color: "#2494FF",
      icon: PackageIcon as Icon,
      sparkData: [2, 4, 3, 7, 5, 10, 12],
      gradientId: "sparkTotalProducts",
    },
    {
      label: "Total Sales",
      value: `₦${statsData.totalSales.toLocaleString()}`,
      change: "0%",
      color: "#FFC329",
      icon: BagIcon as Icon,
      sparkData: [0, 2, 1, 5, 4, 8, 7],
      gradientId: "sparkSalesProducts",
    },
    {
      label: "Total Orders",
      value: statsData.totalOrders.toLocaleString(),
      change: "0%",
      color: "#20D985",
      icon: ShoppingCartIcon as Icon,
      sparkData: [0, 1, 3, 2, 6, 5, 9],
      gradientId: "sparkOrdersProducts",
    },
    {
      label: "New Customers",
      value: statsData.totalNewCustomers.toLocaleString(),
      change: "0%",
      color: "#8B5CF6",
      icon: UsersThreeIcon as Icon,
      sparkData: [0, 2, 1, 4, 3, 7, 8],
      gradientId: "sparkCustomersProducts",
    },
  ];

  const baseProducts = products?.length ? products : DUMMY_PRODUCTS;
  const filteredProducts = baseProducts
    .filter((p) => {
      const matchesSearch = p.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "name_asc") return a.name.localeCompare(b.name);
      const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
      if (sortBy === "oldest") return timeA - timeB;
      return timeB - timeA;
    });

  const statusLabel =
    STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label ??
    "All Products";
  const sortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label ?? "Sort: Newest";

  async function handleCreateProduct(input: CreateProductInput) {
    const created = await CreateProduct(input);
    setProducts((prev) => [created as ProductData, ...(prev ?? [])]);
  }

  async function handleSaveProduct(updated: ProductData) {
    // Only call Supabase update for real UUID products (not numeric dummy IDs)
    if (typeof updated.id === "string") {
      await UpdateProduct({
        id: updated.id,
        name: updated.name,
        price: updated.price,
        old_price: updated.oldPrice,
        image_url: updated.image_url,
        status: updated.status,
      });
    }

    setProducts((prev) => {
      const list = prev?.length ? prev : DUMMY_PRODUCTS;
      return list.map((item) => (item.id === updated.id ? updated : item));
    });
  }

  useEffect(() => {
    if (openRowMenuId === null) return;
    function handleOutside(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-row-menu]")) {
        setOpenRowMenuId(null);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenRowMenuId(null);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [openRowMenuId]);

  function toAlphaSuffix(index: number): string {
    let n = index;
    let result = "";
    while (n >= 0) {
      result = String.fromCharCode(97 + (n % 26)) + result;
      n = Math.floor(n / 26) - 1;
    }
    return result;
  }

  function getNextCopyName(
    sourceName: string,
    existingProducts: ProductData[],
  ): string {
    const baseName = sourceName
      .replace(/\s*\(Copy\)$/i, "")
      .replace(/\s*Copy\([a-z]+\)$/i, "")
      .trim();

    const existingNames = new Set(
      existingProducts.map((p) => p.name.toLowerCase()),
    );

    const firstCopy = `${baseName} (Copy)`;
    if (!existingNames.has(firstCopy.toLowerCase())) {
      return firstCopy;
    }

    let index = 0;
    while (true) {
      const candidate = `${baseName} Copy(${toAlphaSuffix(index)})`;
      if (!existingNames.has(candidate.toLowerCase())) {
        return candidate;
      }
      index += 1;
    }
  }

  async function handleDuplicateProduct(product: ProductData) {
    const currentList = products?.length ? products : DUMMY_PRODUCTS;
    const copyName = getNextCopyName(product.name, currentList);

    try {
      if (typeof product.id === "string") {
        const created = await CreateProduct({
          name: copyName,
          price: product.price,
          image_url: product.image_url ?? product.image ?? "",
          status: "Draft",
          tags: [],
        });
        setProducts((prev) => [created as ProductData, ...(prev ?? [])]);
        return;
      }

      const copy: ProductData = {
        ...product,
        id: `${product.id}-copy-${Date.now()}`,
        name: copyName,
        status: "Draft",
        created_at: new Date().toISOString(),
      };
      setProducts((prev) => {
        const list = prev?.length ? prev : DUMMY_PRODUCTS;
        return [copy, ...list];
      });
    } catch (err) {
      console.error("Failed to duplicate product:", err);
    }
  }

  async function handleToggleStatus(product: ProductData) {
    const nextStatus = product.status === "Published" ? "Draft" : "Published";
    try {
      if (typeof product.id === "string") {
        await UpdateProduct({
          id: product.id,
          name: product.name,
          price: product.price,
          status: nextStatus,
        });
      }

      setProducts((prev) => {
        const list = prev?.length ? prev : DUMMY_PRODUCTS;
        return list.map((item) =>
          item.id === product.id ? { ...item, status: nextStatus } : item,
        );
      });
    } catch (err) {
      console.error("Failed to update product status:", err);
    }
  }

  async function handleDeleteProduct(product: ProductData) {
    try {
      if (typeof product.id === "string") {
        await DeleteProduct(product.id);
      }

      setProducts((prev) => {
        const list = prev?.length ? prev : DUMMY_PRODUCTS;
        return list.filter((item) => item.id !== product.id);
      });
    } catch (err) {
      console.error("Failed to delete product:", err);
    }
  }

  function formatProductDate(createdAt?: string) {
    if (!createdAt) return "—";
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }


  return (
    <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 xl:p-10 relative z-10">
      <div className="w-full max-w-[1700px] mx-auto space-y-5 sm:space-y-6 lg:space-y-7">
        {/* ─── Page Header ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#f6b91c]/15 border border-[#f6b91c]/25 flex items-center justify-center text-[#f6b91c] shrink-0">
              <PackageIcon className="w-6 h-6 sm:w-7 sm:h-7" weight="fill" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
                Products
              </h1>
              <p className="text-sm sm:text-base text-[#88837a] mt-0.5">
                Manage your products, add new ones and keep your store fresh.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] font-bold text-sm sm:text-base shadow-[0_4px_16px_rgba(246,185,28,0.25)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <PlusIcon size={18} weight="bold" />
            <span>Add Product</span>
          </button>
        </div>

        {/* ─── 4 Stat Cards ─── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
          {productStats.map((stat) => (
            <StatCard key={stat.gradientId} {...stat} />
          ))}
        </div>

        {/* ─── Search + Filters Bar ─── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          {/* Search */}
          <div className="flex-1 max-w-[560px] relative">
            <div className="flex items-center gap-3 bg-[#110f0c] border border-[#231e15] focus-within:border-[#f6b91c]/50 focus-within:ring-2 focus-within:ring-[#f6b91c]/10 rounded-xl px-4 py-2.5 transition-all duration-200">
              <MagnifyingGlassIcon
                size={18}
                className="text-[#6a6456] shrink-0"
                weight="bold"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-transparent text-[#f5f1e6] placeholder:text-[#5a5649] text-sm outline-none border-none"
              />
            </div>
          </div>

          {/* Filters + View Toggle */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <FilterDropdown
              label={statusLabel}
              isOpen={openDropdown === "status"}
              onToggle={() =>
                setOpenDropdown((prev) => (prev === "status" ? null : "status"))
              }
              onClose={() => setOpenDropdown(null)}
              options={STATUS_OPTIONS}
              selectedValue={statusFilter}
              onSelect={setStatusFilter}
            />
            <FilterDropdown
              label="All Categories"
              isOpen={openDropdown === "category"}
              onToggle={() =>
                setOpenDropdown((prev) =>
                  prev === "category" ? null : "category",
                )
              }
              onClose={() => setOpenDropdown(null)}
              options={CATEGORY_OPTIONS}
              selectedValue={categoryFilter}
              onSelect={setCategoryFilter}
              emptyMessage="No categories yet"
            />
            <FilterDropdown
              label={sortLabel}
              isOpen={openDropdown === "sort"}
              onToggle={() =>
                setOpenDropdown((prev) => (prev === "sort" ? null : "sort"))
              }
              onClose={() => setOpenDropdown(null)}
              options={SORT_OPTIONS}
              selectedValue={sortBy}
              onSelect={setSortBy}
            />

            {/* View toggle */}
            <div className="flex items-center bg-[#110f0c] border border-[#231e15] rounded-xl overflow-hidden ml-auto sm:ml-0">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`w-10 h-10 flex items-center justify-center transition-all duration-200 cursor-pointer ${viewMode === "grid"
                  ? "bg-[#f6b91c]/20 text-[#f6b91c]"
                  : "text-[#6a6456] hover:text-[#d4cfc5]"
                  }`}
              >
                <SquaresFourIcon size={18} weight="fill" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`w-10 h-10 flex items-center justify-center transition-all duration-200 cursor-pointer ${viewMode === "list"
                  ? "bg-[#f6b91c]/20 text-[#f6b91c]"
                  : "text-[#6a6456] hover:text-[#d4cfc5]"
                  }`}
              >
                <ListIcon size={18} weight="bold" />
              </button>
            </div>
          </div>
        </div>

        {/* ─── Products Grid / List Table ─── */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 fmq:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={setEditingProduct}
                onDuplicate={handleDuplicateProduct}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDeleteProduct}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#231e15] bg-[#110f0c] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#231e15] bg-[#16130e] text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#88837a]">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Date Added</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#231e15]">
                {filteredProducts.map((product, index) => {
                  const imageSrc = product.image_url ?? product.image ?? "";
                  const isPublished = product.status === "Published";
                  const isRowMenuOpen = openRowMenuId === product.id;
                  const openUpwards =
                    index >= filteredProducts.length - 2 &&
                    filteredProducts.length > 2;

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-[#1a1610]/70 transition-colors"
                    >
                      {/* Thumbnail + Name */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={imageSrc}
                            alt={product.name}
                            className="w-10 h-10 rounded-lg object-cover bg-[#0c0b09] border border-[#231e15] shrink-0"
                          />
                          <span className="text-sm font-semibold text-white truncate max-w-[240px]">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        {product.status ? (
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                              isPublished
                                ? "bg-[#20D985]/15 text-[#20D985]"
                                : "bg-[#f6b91c]/15 text-[#f6b91c]"
                            }`}
                          >
                            {product.status}
                          </span>
                        ) : (
                          <span className="text-xs text-[#6a6456]">—</span>
                        )}
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#f6b91c]">
                            ₦{product.price.toLocaleString()}
                          </span>
                          {product.oldPrice && (
                            <span className="text-xs text-[#6a6456] line-through">
                              ₦{product.oldPrice.toLocaleString()}
                            </span>
                          )}
                          {product.discount && (
                            <span className="text-[10px] font-bold text-[#20D985] bg-[#20D985]/15 px-1.5 py-0.5 rounded-full">
                              {product.discount}%
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Date Added */}
                      <td className="py-3 px-4 text-xs sm:text-sm text-[#a39d90] whitespace-nowrap">
                        {formatProductDate(product.created_at)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(product)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#231e15] hover:bg-[#2e2819] border border-[#3a3226] hover:border-[#f6b91c]/40 text-[#d4cfc5] hover:text-white text-xs font-medium transition-all cursor-pointer"
                          >
                            <PencilSimpleIcon size={13} weight="bold" />
                            <span>Edit</span>
                          </button>

                          <div data-row-menu className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenRowMenuId((prev) =>
                                  prev === product.id ? null : product.id,
                                )
                              }
                              className="w-8 h-8 rounded-xl bg-[#231e15] hover:bg-[#2e2819] border border-[#3a3226] hover:border-[#f6b91c]/40 text-[#88837a] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                            >
                              <DotsThreeIcon size={16} weight="bold" />
                            </button>

                            {isRowMenuOpen && (
                              <div
                                className={`absolute right-0 w-44 rounded-xl bg-[#16130e] border border-[#2a2419] shadow-[0_12px_32px_rgba(0,0,0,0.65)] py-1.5 z-30 ${
                                  openUpwards ? "bottom-10" : "mt-1.5"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRowMenuId(null);
                                    setEditingProduct(product);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                                >
                                  <PencilSimpleIcon size={14} />
                                  <span>Edit Product</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRowMenuId(null);
                                    handleToggleStatus(product);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                                >
                                  {isPublished ? (
                                    <EyeSlashIcon size={14} />
                                  ) : (
                                    <EyeIcon size={14} />
                                  )}
                                  <span>
                                    {isPublished ? "Move to Draft" : "Publish"}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRowMenuId(null);
                                    handleDuplicateProduct(product);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                                >
                                  <CopyIcon size={14} />
                                  <span>Duplicate</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(
                                      String(product.id),
                                    );
                                    setCopiedRowId(product.id);
                                    setTimeout(() => {
                                      setCopiedRowId(null);
                                      setOpenRowMenuId(null);
                                    }, 800);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#d4cfc5] hover:bg-[#231e15] hover:text-white transition-colors cursor-pointer"
                                >
                                  <LinkIcon size={14} />
                                  <span>
                                    {copiedRowId === product.id
                                      ? "Copied ID!"
                                      : "Copy Product ID"}
                                  </span>
                                </button>
                                <div className="my-1 border-t border-[#231e15]" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenRowMenuId(null);
                                    handleDeleteProduct(product);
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ─── Bottom info ─── */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs sm:text-sm text-[#6a6456]">
            Showing 1–{filteredProducts.length} of {products?.length ?? DUMMY_PRODUCTS.length}{" "}
            products
          </p>
        </div>
      </div>

      <EditProductModal
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onSave={handleSaveProduct}
      />

      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreate={handleCreateProduct}
      />
    </main>
  );
}
