import type { Icon } from "@phosphor-icons/react";
import {
  CaretDownIcon,
  CaretRightIcon,
  CopyIcon,
  CrownIcon,
  XIcon,
  HouseIcon,

  PackageIcon,
  ShoppingBagIcon,
  UsersIcon,
  WhatsappLogoIcon,
  ChartBarIcon,
  TagIcon,
  GearSixIcon,
  UserIcon,
  GearIcon,
  SignOutIcon,
  BrowsersIcon,
} from "@phosphor-icons/react";
import { NavLink, useNavigate } from "react-router-dom";
import { supabaseProductImageUrl } from "../../../../utils/supabaseImage";
import { useEffect, useState, useRef } from "react";
import supabase from "../../../../lib/supabase";
import {
  GetSellerHeaderInfo,
  SELLER_PROFILE_UPDATED_EVENT,
} from "../../../../services/dashboard/dashboardSettings/SellerSettingsService";
import type { SellerProfileData } from "../../../../services/dashboard/dashboardSettings/SellerSettingsService";

export interface NavItem {
  id: string;
  label: string;
  icon: Icon;
  to?: string;
  hasDropdown?: boolean;
  badge?: number;
}

const defaultNavItems: NavItem[] = [
  { id: "Dashboard", label: "Dashboard", icon: HouseIcon, to: "/dashboard" },
  { id: "MyStore", label: "My Store", icon: BrowsersIcon, to: "/dashboard/mystore" },
  {
    id: "Products",
    label: "Products",
    icon: PackageIcon,
    to: "/dashboard/products",
    hasDropdown: true,
  },
  {
    id: "Orders",
    label: "Orders",
    icon: ShoppingBagIcon,
    to: "/dashboard/orders",
    badge: 0,
  },
  { id: "Customers", label: "Customers", icon: UsersIcon, to: "/dashboard/customers" },
  {
    id: "WhatsApp",
    label: "WhatsApp Assistant",
    icon: WhatsappLogoIcon,
    to: "/dashboard/whatsapp",
  },
  { id: "Analytics", label: "Analytics", icon: ChartBarIcon, to: "/dashboard/analytics" },
  {
    id: "Promotions",
    label: "Promotions",
    icon: TagIcon,
    to: "/dashboard/promotions",
  },
  { id: "Settings", label: "Settings", icon: GearSixIcon, to: "/dashboard/settings" },
];

export interface SideNavbarProps {
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: (open: boolean) => void;
  navItems?: NavItem[];
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export function SideNavbar({
  isMobileMenuOpen: externalIsOpen,
  setIsMobileMenuOpen: externalSetIsOpen,
  navItems: externalNavItems,
}: SideNavbarProps = {}) {
  const navigate = useNavigate();
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [sellerInfo, setSellerInfo] = useState<{
    storeName: string;
    businessName: string;
    username: string;
    avatarUrl: string | null;
  }>({
    storeName: "My Store",
    businessName: "",
    username: "",
    avatarUrl: null,
  });
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    GetSellerHeaderInfo().then((info) => {
      if (mounted && info) setSellerInfo(info);
    });

    const handleProfileUpdate = (e: Event) => {
      const detail = (e as CustomEvent<Partial<SellerProfileData>>).detail;
      if (!detail) return;
      setSellerInfo((prev) => ({
        storeName: detail.store_name ?? prev.storeName,
        businessName: detail.business_name ?? prev.businessName,
        username: detail.username ?? prev.username,
        avatarUrl:
          detail.avatar_url !== undefined ? detail.avatar_url : prev.avatarUrl,
      }));
    };

    window.addEventListener(SELLER_PROFILE_UPDATED_EVENT, handleProfileUpdate);
    return () => {
      mounted = false;
      window.removeEventListener(
        SELLER_PROFILE_UPDATED_EVENT,
        handleProfileUpdate,
      );
    };
  }, []);

  const isMobileMenuOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsMobileMenuOpen = externalSetIsOpen !== undefined ? externalSetIsOpen : setInternalIsOpen;

  useEffect(() => {
    const handleToggle = () => setIsMobileMenuOpen(!isMobileMenuOpen);
    window.addEventListener("toggle-dashboard-mobile-menu", handleToggle);
    return () => window.removeEventListener("toggle-dashboard-mobile-menu", handleToggle);
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);

  // Close profile dropdown on outside click
  useEffect(() => {
    if (!isProfileOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isProfileOpen]);

  // Close profile dropdown on Escape key
  useEffect(() => {
    if (!isProfileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsProfileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isProfileOpen]);

  const handleLogout = async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Ignore signOut errors, still redirect
    }
    navigate("/login");
    setIsProfileOpen(false);
  };

  const items = externalNavItems || defaultNavItems;

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 w-[240px] lg:w-[260px] xl:w-[280px] border-r border-[#1a1712] p-4 lg:p-5 xl:p-6 flex flex-col bg-[#080706] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isMobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
      >
        {/* Logo & Mobile Close */}
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 lg:w-9 lg:h-9 xl:w-10 xl:h-10 shrink-0 flex items-center justify-center">
              <img
                src={supabaseProductImageUrl('brand/StudioIndex.png')}
                alt="Studio Index logo"
                className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(246,185,28,0.3)]"
              />
            </span>
            <span className="whitespace-nowrap text-base lg:text-lg xl:text-xl font-bold tracking-tight leading-none text-white">
              Studio <b className="text-[#f6b91c] font-bold">Index</b>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden text-[#a89f88] hover:text-[#f6b91c] p-1.5 rounded-lg hover:bg-[#16140e] transition-colors cursor-pointer shrink-0"
            title="Close menu"
          >
            <XIcon size={20} weight="bold" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1.5 w-full overflow-y-auto">
          {items.map((item) => {
            const IconComponent = item.icon;
            const targetPath = item.to || (item.label === "Dashboard" ? "/dashboard" : `/dashboard/${item.label.toLowerCase()}`);

            return (
              <NavLink
                key={item.id}
                to={targetPath}
                end={targetPath === "/dashboard"}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `dash-nav-link flex items-center gap-3 px-3.5 py-2.5 lg:py-3 rounded-xl text-xs sm:text-sm lg:text-base w-full text-left transition-all duration-200 cursor-pointer no-underline ${isActive ? "active" : ""
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <em className="nav-icon not-italic w-5 flex items-center justify-center shrink-0">
                      <IconComponent
                        size={22}
                        weight={isActive ? "bold" : "regular"}
                      />
                    </em>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.hasDropdown && (
                      <CaretDownIcon
                        size={14}
                        className="dropdown-icon"
                      />
                    )}
                    {item.badge !== undefined && (
                      <span className="nav-badge rounded-full text-xs font-bold px-2 py-0.5">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Grow Your Store Card */}
        <div className="mt-auto border border-[#231e15] rounded-2xl p-4 lg:p-5 text-center bg-[#110f0c] shadow-lg">
          <div className="inline-flex items-center justify-center w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-[#f6b91c]/10 text-[#f6b91c] mb-2">
            <CrownIcon size={26} weight="fill" />
          </div>
          <h4 className="text-sm lg:text-base xl:text-lg font-bold text-white">
            Grow Your Store
          </h4>
          <p className="text-xs lg:text-sm text-[#88837a] mt-1 mb-3.5 leading-snug">
            Share your store link and
            <br />
            get more customers!
          </p>
          <button
            type="button"
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] font-bold rounded-full py-2.5 px-3 text-xs lg:text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(246,185,28,0.3)] active:scale-95 cursor-pointer"
          >
            <CopyIcon size={16} weight="bold" />
            <span>Copy Store Link</span>
          </button>
        </div>

        {/* Seller Profile Pill with Dropdown */}
        <div className="relative" ref={profileDropdownRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            className="flex items-center gap-3 w-full border border-[#231e15] rounded-2xl p-3 mt-3 bg-[#110f0c] hover:border-[#f6b91c]/40 transition-colors cursor-pointer text-left"
          >
            <div className="w-10 h-10 rounded-full bg-[#5d46e2] text-white font-bold text-base grid place-items-center shrink-0 shadow-md overflow-hidden">
              {sellerInfo.avatarUrl ? (
                <img
                  src={sellerInfo.avatarUrl}
                  alt={sellerInfo.storeName}
                  className="w-full h-full object-cover"
                />
              ) : (
                (sellerInfo.storeName?.[0] || "S").toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <b className="flex items-center gap-1.5 text-xs lg:text-sm xl:text-base font-semibold truncate text-white">
                <span className="truncate">{sellerInfo.businessName || sellerInfo.storeName}</span>
                <CrownIcon
                  size={14}
                  weight="fill"
                  className="text-[#f6b91c] shrink-0"
                />
              </b>
              <small className="block text-[#88837a] text-xs truncate">
                {sellerInfo.username ? `@${sellerInfo.username}` : "Seller Account"}
              </small>
            </div>
            <span className="text-[#88837a] shrink-0 transition-transform duration-200">
              <CaretRightIcon
                size={15}
                className={isProfileOpen ? "rotate-90 text-[#f6b91c]" : ""}
              />
            </span>
          </button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-2 w-full rounded-xl border border-[#231e15] bg-[#0e0d0a] shadow-[0_16px_48px_rgba(0,0,0,0.7),0_0_0_1px_rgba(247,185,44,0.08)] overflow-hidden z-50 animate-[menuReveal_0.15s_cubic-bezier(0.16,1,0.3,1)]">
              {/* Top gold hairline */}
              <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#f6b91c]/50 to-transparent" />

              <div className="py-1.5">
                {/* Profile */}
                <button
                  type="button"
                  onClick={() => {
                    navigate("/dashboard/settings");
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-100 cursor-pointer text-[#c8c3b8] hover:text-white hover:bg-white/[0.04]"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#f6b91c]/10 text-[#f6b91c] flex items-center justify-center shrink-0">
                    <UserIcon size={18} weight="bold" />
                  </div>
                  <span className="font-medium">Profile</span>
                </button>

                {/* Settings */}
                <button
                  type="button"
                  onClick={() => {
                    navigate("/dashboard/settings");
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-100 cursor-pointer text-[#c8c3b8] hover:text-white hover:bg-white/[0.04]"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#5d46e2]/10 text-[#5d46e2] flex items-center justify-center shrink-0">
                    <GearIcon size={18} weight="bold" />
                  </div>
                  <span className="font-medium">Settings</span>
                </button>

                {/* Divider */}
                <div className="h-[1px] w-full bg-[#231e15] my-1.5" />

                {/* Log Out */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-100 cursor-pointer text-[#ef4444] hover:bg-[#ef4444]/10 hover:text-white"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#ef4444]/10 text-[#ef4444] flex items-center justify-center shrink-0">
                    <SignOutIcon size={18} weight="bold" />
                  </div>
                  <span className="font-medium">Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
