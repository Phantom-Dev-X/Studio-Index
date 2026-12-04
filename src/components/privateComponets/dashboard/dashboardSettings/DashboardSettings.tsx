import { useEffect, useState } from "react";
import Header from "../dashboardHome/Header";
import { SideNavbar } from "../dashboardHome/SideNavbar";
import ComingSoon from "../shared/ComingSoon";
import {
  GetSellerAvatar,
  UploadSellerAvatar,
} from "../../../../services/dashboard/dashboardSettings/UploadAvatar";
import {
  GetSellerProfile,
  UpdateSellerProfile,
} from "../../../../services/dashboard/dashboardSettings/SellerSettingsService";
import type { SellerProfileData } from "../../../../services/dashboard/dashboardSettings/SellerSettingsService";
import {
  User,
  Storefront,
  Bell,
  CreditCard,
  Truck,
  Users,
  ShieldCheck,
  Camera,
  Globe,
  Lock,
  CaretDown,
  CheckCircle,
  Check,
  X,
  Phone,
  EnvelopeSimple,
  Key,
  InstagramLogo,
  TwitterLogo,
  WhatsappLogo,
  MapPin,
  Bank,
  Lightning,
  Package,
  UserPlus,
  Desktop,
  DeviceMobile,
  SignOut,
  Clock,
  Copy,
  PencilSimple,
} from "@phosphor-icons/react";

type SettingsTab =
  | "account"
  | "store"
  | "notifications"
  | "payments"
  | "shipping"
  | "team"
  | "security";

interface TabItem {
  id: SettingsTab;
  label: string;
  icon: typeof User;
}

const SETTINGS_TABS: TabItem[] = [
  { id: "account", label: "Account Profile", icon: User },
  { id: "store", label: "Store Information", icon: Storefront },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "shipping", label: "Shipping & Delivery", icon: Truck },
  { id: "team", label: "Team & Access", icon: Users },
];

export default function DashboardSettings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("account");

  // Global Notice Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  /* ────────── 1. ACCOUNT PROFILE STATE ────────── */
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadedProfile, setLoadedProfile] = useState<{
    profile: SellerProfileData | null;
    authEmail: string | null;
  }>({ profile: null, authEmail: null });
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [currency, setCurrency] = useState("NGN — Nigerian Naira");
  const [timezone, setTimezone] = useState("Africa/Lagos (WAT)");
  const [language, setLanguage] = useState("English");

  /* ────────── 2. STORE INFORMATION STATE ────────── */
  const [storeName, setStoreName] = useState("");
  const [storeSlug, setStoreSlug] = useState("");
  const [storeTagline, setStoreTagline] = useState("");
  const [storeBio, setStoreBio] = useState("");
  const [storeEmail, setStoreEmail] = useState("");
  const [storePhone, setStorePhone] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [storeCategory, setStoreCategory] = useState(
    "Luxury Lifestyle & Electronics",
  );
  const [instagram, setInstagram] = useState("");
  const [twitter, setTwitter] = useState("");
  const [whatsappBiz, setWhatsappBiz] = useState("");
  const [isStoreActive, setIsStoreActive] = useState(true);

  const applyProfileToState = (
    p: SellerProfileData | null,
    authEmail: string | null,
  ) => {
    setAvatarUrl(p?.avatar_url ?? null);
    setFullName(p?.full_name || p?.store_name || "");
    setEmail(p?.email || authEmail || "");
    setPhone(p?.phone || p?.whatsapp_number || "");
    setBusinessName(p?.business_name || p?.store_name || "");
    setStoreName(p?.store_name || "");
    setStoreSlug(p?.username || "");
    setStoreTagline(p?.tagline || "");
    setStoreBio(p?.about || "");
    setStoreEmail(p?.support_email || p?.email || authEmail || "");
    setStorePhone(p?.whatsapp_number || p?.phone || "");
    setStoreAddress(p?.store_address || "");
    setInstagram(p?.instagram || "");
    setTwitter(p?.twitter || "");
    setWhatsappBiz(p?.whatsapp_number || "");
    setMinOrderAmount(
      p?.min_order_amount !== undefined && p?.min_order_amount !== null
        ? String(p.min_order_amount)
        : "0",
    );
  };

  useEffect(() => {
    GetSellerProfile().then(({ profile, authEmail }) => {
      setLoadedProfile({ profile, authEmail });
      applyProfileToState(profile, authEmail);
    });
    GetSellerAvatar().then((url) => {
      if (url) setAvatarUrl(url);
    });
  }, []);

  /* ────────── 3. NOTIFICATIONS STATE ────────── */
  const [notifEmailOrders, setNotifEmailOrders] = useState(true);
  const [notifEmailLowStock, setNotifEmailLowStock] = useState(true);
  const [notifEmailDailyReport, setNotifEmailDailyReport] = useState(true);
  const [notifEmailMarketing, setNotifEmailMarketing] = useState(false);
  const [notifWaOrders, setNotifWaOrders] = useState(true);
  const [notifWaInquiries, setNotifWaInquiries] = useState(true);
  const [notifWaDailySummary, setNotifWaDailySummary] = useState(true);
  const [notifPushInApp, setNotifPushInApp] = useState(true);

  /* ────────── 4. PAYMENTS STATE ────────── */
  const [bankName, setBankName] = useState("Guaranty Trust Bank (GTBank)");
  const [accountNumber, setAccountNumber] = useState("0123456789");
  const [accountName, setAccountName] = useState("TOMI STORE VENTURES LTD");
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [tempBankName, setTempBankName] = useState(
    "Guaranty Trust Bank (GTBank)",
  );
  const [tempAccNumber, setTempAccNumber] = useState("0123456789");
  const [paystackActive, setPaystackActive] = useState(true);
  const [flutterwaveActive, setFlutterwaveActive] = useState(true);
  const [virtualAccountsActive, setVirtualAccountsActive] = useState(true);
  const [passFeesToCustomer, setPassFeesToCustomer] = useState(false);
  const [minOrderAmount, setMinOrderAmount] = useState("5,000");

  /* ────────── 5. TEAM & ACCESS STATE ────────── */
  const [teamMembers, setTeamMembers] = useState([
    {
      id: "1",
      name: "Tomi",
      email: "tomi@studioindex.com",
      role: "Store Owner",
      avatarColor: "bg-[#5d46e2]",
      status: "Active",
      isCurrentUser: true,
      permissions: "Full Administrative & Financial Access",
    },
    {
      id: "2",
      name: "Adaeze Nwosu",
      email: "ada@tomistore.com",
      role: "Store Manager",
      avatarColor: "bg-[#f6b91c] text-[#1a1203]",
      status: "Active",
      isCurrentUser: false,
      permissions: "Products, Orders, Customers & Analytics",
    },
    {
      id: "3",
      name: "Chidi Okafor",
      email: "chidi@tomistore.com",
      role: "Support & Dispatch",
      avatarColor: "bg-[#22c55e] text-[#06220f]",
      status: "Active",
      isCurrentUser: false,
      permissions: "WhatsApp Assistant & Order Status updates",
    },
  ]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Store Manager");

  /* ────────── 6. SECURITY STATE ────────── */
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [sessions, setSessions] = useState([
    {
      id: "s1",
      device: 'MacBook Pro 16" — Chrome 122',
      location: "Lagos, Nigeria",
      ip: "102.89.44.12",
      activeNow: true,
      lastActive: "Active now",
      icon: Desktop,
    },
    {
      id: "s2",
      device: "iPhone 15 Pro — Safari Mobile",
      location: "Lagos, Nigeria",
      ip: "102.89.44.15",
      activeNow: false,
      lastActive: "42 minutes ago",
      icon: DeviceMobile,
    },
    {
      id: "s3",
      device: "Windows 11 PC — Microsoft Edge",
      location: "Abuja, Nigeria",
      ip: "197.210.65.8",
      activeNow: false,
      lastActive: "3 days ago",
      icon: Desktop,
    },
  ]);

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const updated = await UpdateSellerProfile({
        full_name: fullName.trim() || null,
        email: email.trim() || null,
        phone: phone.trim() || null,
        business_name: businessName.trim() || null,
        store_name: storeName.trim() || null,
        username: storeSlug.trim() || null,
        tagline: storeTagline.trim() || null,
        about: storeBio.trim() || null,
        support_email: storeEmail.trim() || null,
        whatsapp_number: (whatsappBiz || storePhone).trim() || null,
        store_address: storeAddress.trim() || null,
        instagram: instagram.trim() || null,
        twitter: twitter.trim() || null,
        min_order_amount: Math.max(0, Number(minOrderAmount) || 0),
      });
      setLoadedProfile((prev) => ({ ...prev, profile: updated }));
      showToast("Settings saved successfully!");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save settings.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    applyProfileToState(loadedProfile.profile, loadedProfile.authEmail);
    setCountry("Nigeria");
    setCurrency("NGN — Nigerian Naira");
    setTimezone("Africa/Lagos (WAT)");
    setLanguage("English");
    showToast("Changes discarded.");
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    const newMember = {
      id: Date.now().toString(),
      name: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: inviteRole,
      avatarColor: "bg-[#3b82f6] text-white",
      status: "Invited",
      isCurrentUser: false,
      permissions:
        inviteRole === "Store Manager" ? "Products & Orders" : "Support",
    };
    setTeamMembers([...teamMembers, newMember]);
    setInviteEmail("");
    setIsInviteModalOpen(false);
    showToast(`Invitation sent to ${inviteEmail}`);
  };

  return (
    <div className="min-h-screen xl:h-screen w-full bg-[#070707] text-[#f5f1e6] flex font-sans antialiased selection:bg-[#f6b91c]/30 selection:text-[#f6b91c] overflow-x-hidden xl:overflow-hidden">
      {/* ─── Sidebar ─── */}
      <SideNavbar />

      {/* ─── Main Content Column ─── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen xl:h-screen xl:overflow-hidden overflow-x-hidden">
        {/* Top Navbar Header */}
        <Header />

        {/* ─── Main Content Body with Smooth Scrollbar & Strict No-Horizontal-Overflow ─── */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[#070707] relative p-3.5 sm:p-5 lg:p-7 xl:p-8 dash-scrollbar">
          {/* Subtle Ambient Radial Lighting clipped within container */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] max-w-full h-[550px] bg-[radial-gradient(ellipse_at_top,rgba(246,185,28,0.13),transparent_70%)]" />
            <div className="absolute top-1/3 right-0 w-[550px] max-w-[70vw] h-[400px] bg-[radial-gradient(circle_at_center,rgba(246,185,28,0.05),transparent_65%)]" />
            <div className="absolute bottom-10 left-0 w-[450px] max-w-[70vw] h-[350px] bg-[radial-gradient(circle_at_center,rgba(246,185,28,0.04),transparent_65%)]" />
          </div>

          <div className="w-full max-w-[1550px] 2xl:max-w-[1650px] mx-auto space-y-5 relative z-10">
            {/* ─── 1. Page Header Row ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-none">
                  Settings
                </h1>
                <p className="text-xs sm:text-sm text-[#88837a] mt-1.5">
                  Manage your account, store preferences and business tools.
                </p>
              </div>

              {/* Status indicator: All changes saved */}
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10b981] self-start sm:self-auto bg-[#10b981]/10 border border-[#10b981]/20 px-3 py-1.5 rounded-full shadow-sm">
                <CheckCircle
                  size={15}
                  weight="fill"
                  className="text-[#10b981]"
                />
                <span>All changes saved</span>
              </div>
            </div>

            {/* ─── 2. Responsive Mobile Tab Bar (Visible on mobile/tablet below lg) ─── */}
            <div className="lg:hidden w-full overflow-hidden">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {SETTINGS_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] shadow-[0_0_15px_rgba(246,185,28,0.35)]"
                          : "bg-[#110f0c] border border-[#231e15] text-[#88837a] hover:text-white hover:border-[#f6b91c]/30"
                      }`}
                    >
                      <Icon size={16} weight={isActive ? "bold" : "regular"} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ─── 3. Main Split View: Desktop Side Sub-Nav + Content Area ─── */}
            <div className="flex flex-col lg:flex-row items-start gap-5 lg:gap-7">
              {/* Left Sub-Nav (Desktop sidebar, 240px-260px wide) */}
              <div className="hidden lg:flex flex-col gap-1.5 w-[240px] xl:w-[260px] shrink-0">
                {SETTINGS_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer text-left ${
                        isActive
                          ? "bg-[#1b150b] border border-[#f6b91c]/50 text-[#f6b91c] shadow-[0_0_20px_rgba(246,185,28,0.12)]"
                          : "text-[#88837a] hover:text-white hover:bg-[#12100d] border border-transparent"
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-[#f6b91c]/15 text-[#f6b91c]"
                            : "text-[#7a7469]"
                        }`}
                      >
                        <Icon
                          size={18}
                          weight={isActive ? "fill" : "regular"}
                        />
                      </span>
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* ────────────────── RIGHT CONTENT PANEL (SWITCHED BY TAB) ────────────────── */}
              <div className="flex-1 w-full min-w-0 space-y-5">
                {/* ══════════════════ TAB 1: ACCOUNT PROFILE ══════════════════ */}
                {activeTab === "account" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Account Profile
                      </h2>
                      <p className="text-xs sm:text-sm text-[#88837a] mt-0.5">
                        Update your personal information and account details.
                      </p>
                    </div>

                    {/* Profile Avatar & Name Card */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-3.5 sm:p-5 flex items-center justify-between gap-3 shadow-sm">
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#5d46e2] text-white font-extrabold text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow-lg overflow-hidden">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={fullName || "Store avatar"}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (fullName?.[0] || "T").toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-lg font-bold text-white leading-tight truncate">
                            {fullName || "Tomi"}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#88837a] mt-0.5 truncate">
                            Store Owner
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isUploadingAvatar}
                        onClick={() => {
                          const input = document.createElement("input");
                          input.type = "file";
                          input.accept = "image/*";
                          input.onchange = async () => {
                            const file = input.files?.[0];
                            if (!file) return;
                            setIsUploadingAvatar(true);
                            try {
                              const publicUrl = await UploadSellerAvatar(file);
                              setAvatarUrl(publicUrl);
                              showToast("Avatar updated successfully!");
                            } catch (err) {
                              showToast(
                                err instanceof Error
                                  ? err.message
                                  : "Failed to upload avatar.",
                              );
                            } finally {
                              setIsUploadingAvatar(false);
                            }
                          };
                          input.click();
                        }}
                        className="shrink-0 whitespace-nowrap flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-[#17140e] border border-[#2a2418] hover:border-[#f6b91c]/50 text-white text-[11px] sm:text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm hover:text-[#f6b91c] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Camera size={15} weight="bold" />
                        <span>{isUploadingAvatar ? "Uploading..." : "Change photo"}</span>
                      </button>
                    </div>

                    {/* 2-Column Form Inputs */}
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="block text-[11px] sm:text-xs font-medium text-[#b0aaa0] truncate">
                          Full name
                        </label>
                        <div className="flex items-center gap-2 sm:gap-3 bg-[#110f0c] border border-[#231e15] focus-within:border-[#f6b91c]/50 focus-within:ring-1 focus-within:ring-[#f6b91c]/20 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 transition-all">
                          <User
                            size={15}
                            className="text-[#6a6456] shrink-0"
                            weight="bold"
                          />
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Full name"
                            className="w-full bg-transparent text-white text-[11px] sm:text-sm outline-none border-none placeholder:text-[#5a5649] min-w-0"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="block text-[11px] sm:text-xs font-medium text-[#b0aaa0] truncate">
                          Email address
                        </label>
                        <div className="flex items-center gap-2 sm:gap-3 bg-[#110f0c] border border-[#231e15] focus-within:border-[#f6b91c]/50 focus-within:ring-1 focus-within:ring-[#f6b91c]/20 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 transition-all">
                          <EnvelopeSimple
                            size={15}
                            className="text-[#6a6456] shrink-0"
                            weight="bold"
                          />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email address"
                            className="w-full bg-transparent text-white text-[11px] sm:text-sm outline-none border-none placeholder:text-[#5a5649] min-w-0"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="block text-[11px] sm:text-xs font-medium text-[#b0aaa0] truncate">
                          Phone number
                        </label>
                        <div className="flex items-center gap-2 sm:gap-3 bg-[#110f0c] border border-[#231e15] focus-within:border-[#f6b91c]/50 focus-within:ring-1 focus-within:ring-[#f6b91c]/20 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 transition-all">
                          <Phone
                            size={15}
                            className="text-[#6a6456] shrink-0"
                            weight="bold"
                          />
                          <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Phone"
                            className="w-full bg-transparent text-white text-[11px] sm:text-sm outline-none border-none placeholder:text-[#5a5649] min-w-0"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="block text-[11px] sm:text-xs font-medium text-[#b0aaa0] truncate">
                          Business name
                        </label>
                        <div className="flex items-center gap-2 sm:gap-3 bg-[#110f0c] border border-[#231e15] focus-within:border-[#f6b91c]/50 focus-within:ring-1 focus-within:ring-[#f6b91c]/20 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 transition-all">
                          <Storefront
                            size={15}
                            className="text-[#6a6456] shrink-0"
                            weight="bold"
                          />
                          <input
                            type="text"
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            placeholder="Business name"
                            className="w-full bg-transparent text-white text-[11px] sm:text-sm outline-none border-none placeholder:text-[#5a5649] min-w-0"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Regional Preferences */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0 mt-0.5">
                          <Globe size={18} weight="fill" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                            Regional Preferences
                          </h3>
                          <p className="text-xs text-[#88837a] mt-0.5">
                            Set your location and language preferences.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Country
                          </label>
                          <div className="relative">
                            <select
                              value={country}
                              disabled
                              onChange={(e) => setCountry(e.target.value)}
                              className="w-full appearance-none bg-[#16130e]/60 border border-[#231e15] text-[#88837a] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none cursor-not-allowed opacity-75 pr-10"
                            >
                              <option value="Nigeria">🇳🇬 Nigeria</option>
                              <option value="Ghana">🇬🇭 Ghana</option>
                              <option value="Kenya">🇰🇪 Kenya</option>
                              <option value="United Kingdom">
                                🇬🇧 United Kingdom
                              </option>
                              <option value="United States">
                                🇺🇸 United States
                              </option>
                            </select>
                            <CaretDown
                              size={14}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#88837a] pointer-events-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Currency
                          </label>
                          <div className="relative">
                            <select
                              value={currency}
                              disabled
                              onChange={(e) => setCurrency(e.target.value)}
                              className="w-full appearance-none bg-[#16130e]/60 border border-[#231e15] text-[#88837a] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none cursor-not-allowed opacity-75 pr-10"
                            >
                              <option value="NGN — Nigerian Naira">
                                ₦ NGN — Nigerian Naira
                              </option>
                              <option value="USD — US Dollar">
                                $ USD — US Dollar
                              </option>
                              <option value="GBP — British Pound">
                                £ GBP — British Pound
                              </option>
                              <option value="EUR — Euro">€ EUR — Euro</option>
                            </select>
                            <CaretDown
                              size={14}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#88837a] pointer-events-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Time zone
                          </label>
                          <div className="relative">
                            <select
                              value={timezone}
                              disabled
                              onChange={(e) => setTimezone(e.target.value)}
                              className="w-full appearance-none bg-[#16130e]/60 border border-[#231e15] text-[#88837a] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none cursor-not-allowed opacity-75 pr-10"
                            >
                              <option value="Africa/Lagos (WAT)">
                                ⏰ Africa/Lagos (WAT)
                              </option>
                              <option value="Africa/Accra (GMT)">
                                ⏰ Africa/Accra (GMT)
                              </option>
                              <option value="Europe/London (BST)">
                                ⏰ Europe/London (BST)
                              </option>
                              <option value="America/New_York (EST)">
                                ⏰ America/New_York (EST)
                              </option>
                            </select>
                            <CaretDown
                              size={14}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#88837a] pointer-events-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Language
                          </label>
                          <div className="relative">
                            <select
                              value={language}
                              disabled
                              onChange={(e) => setLanguage(e.target.value)}
                              className="w-full appearance-none bg-[#16130e]/60 border border-[#231e15] text-[#88837a] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none cursor-not-allowed opacity-75 pr-10"
                            >
                              <option value="English">English</option>
                              <option value="French">French</option>
                              <option value="Yoruba">Yorùbá</option>
                              <option value="Hausa">Hausa</option>
                              <option value="Igbo">Igbo</option>
                            </select>
                            <CaretDown
                              size={14}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#88837a] pointer-events-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Account Access (Password modal trigger) */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0 mt-0.5">
                          <ShieldCheck size={18} weight="fill" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                            Account access
                          </h3>
                          <p className="text-xs text-[#88837a] mt-0.5">
                            Manage your login password and security settings.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#25221c] text-[#88837a] flex items-center justify-center shrink-0">
                              <Lock size={16} weight="bold" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                Password
                              </p>
                              <p className="text-[11px] text-[#88837a] mt-0.5 truncate">
                                Last updated 30 days ago
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setIsPasswordModalOpen(true)}
                            className="shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-xl bg-[#1c1810] border border-[#f6b91c]/40 hover:bg-[#252013] text-[#f6b91c] font-semibold text-xs transition-all cursor-pointer shadow-sm active:scale-95"
                          >
                            Change Password
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ══════════════════ TAB 2: STORE INFORMATION ══════════════════ */}
                {activeTab === "store" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Store Information
                      </h2>
                      <p className="text-xs sm:text-sm text-[#88837a] mt-0.5">
                        Manage your storefront branding, public business
                        details, and contact points.
                      </p>
                    </div>

                    {/* Store Status Banner */}
                    <div className="rounded-2xl bg-gradient-to-r from-[#17140e] to-[#12100d] border border-[#f6b91c]/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-3.5 h-3.5 rounded-full ${isStoreActive ? "bg-[#22c55e] shadow-[0_0_12px_#22c55e]" : "bg-[#ef4444]"}`}
                        />
                        <div>
                          <p className="text-sm font-bold text-white">
                            Storefront Status:{" "}
                            {isStoreActive
                              ? "Live & Accepting Orders"
                              : "Maintenance Mode"}
                          </p>
                          <p className="text-xs text-[#88837a] mt-0.5">
                            {isStoreActive
                              ? "Customers can browse your luxury collection and checkout seamlessly."
                              : "Store is currently paused. Visitors will see a maintenance screen."}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsStoreActive(!isStoreActive);
                          showToast(
                            isStoreActive
                              ? "Store paused (Maintenance mode)"
                              : "Store is now LIVE!",
                          );
                        }}
                        className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isStoreActive
                            ? "bg-[#22c55e]/15 border border-[#22c55e]/40 text-[#22c55e] hover:bg-[#22c55e]/25"
                            : "bg-[#f6b91c] text-[#1a1203] hover:brightness-110 shadow-[0_0_15px_rgba(246,185,28,0.3)]"
                        }`}
                      >
                        {isStoreActive ? "Pause Store" : "Publish Store"}
                      </button>
                    </div>

                    {/* Storefront Identity & Logo */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0">
                            <Storefront size={18} weight="fill" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-white">
                              Store Identity
                            </h3>
                            <p className="text-xs text-[#88837a]">
                              Public storefront name, slug and brand avatar
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(
                              `${window.location.origin}/${storeSlug}`,
                            );
                            showToast("Store URL copied to clipboard!");
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18150f] border border-[#2a2418] hover:border-[#f6b91c]/40 text-xs text-[#c4beb3] hover:text-[#f6b91c] transition-all cursor-pointer"
                        >
                          <Copy size={13} weight="bold" />
                          <span className="hidden sm:inline">
                            Copy Store URL
                          </span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Store Name
                          </label>
                          <input
                            type="text"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Store Slug (URL)
                          </label>
                          <div className="flex items-center bg-[#16130e] border border-[#231e15] focus-within:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5">
                            <span className="text-xs text-[#6a6456] select-none pr-1">
                              /
                            </span>
                            <input
                              type="text"
                              value={storeSlug}
                              onChange={(e) => setStoreSlug(e.target.value)}
                              className="w-full bg-transparent text-xs sm:text-sm text-white outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Tagline
                          </label>
                          <input
                            type="text"
                            value={storeTagline}
                            onChange={(e) => setStoreTagline(e.target.value)}
                            placeholder="A concise, punchy description of your brand"
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                          />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            About / Store Bio
                          </label>
                          <textarea
                            rows={3}
                            value={storeBio}
                            onChange={(e) => setStoreBio(e.target.value)}
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl p-3.5 text-xs sm:text-sm text-white outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact & Business Info */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0">
                          <MapPin size={18} weight="fill" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-white">
                            Contact & Physical Location
                          </h3>
                          <p className="text-xs text-[#88837a]">
                            Public contact info displayed on invoices and
                            receipts
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Support Email
                          </label>
                          <input
                            type="email"
                            value={storeEmail}
                            onChange={(e) => setStoreEmail(e.target.value)}
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Support Phone
                          </label>
                          <input
                            type="text"
                            value={storePhone}
                            onChange={(e) => setStorePhone(e.target.value)}
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                          />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Store / Warehouse Address
                          </label>
                          <input
                            type="text"
                            value={storeAddress}
                            onChange={(e) => setStoreAddress(e.target.value)}
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                          />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Industry Category
                          </label>
                          <input
                            type="text"
                            value={storeCategory}
                            onChange={(e) => setStoreCategory(e.target.value)}
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Social Handles */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0">
                          <Globe size={18} weight="fill" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-white">
                            Social Media Links
                          </h3>
                          <p className="text-xs text-[#88837a]">
                            Connect social profiles to your online storefront
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Instagram
                          </label>
                          <div className="flex items-center gap-2 bg-[#16130e] border border-[#231e15] focus-within:border-[#f6b91c]/50 rounded-xl px-3 py-2.5">
                            <InstagramLogo
                              size={16}
                              className="text-[#e1306c]"
                              weight="bold"
                            />
                            <input
                              type="text"
                              value={instagram}
                              onChange={(e) => setInstagram(e.target.value)}
                              className="w-full bg-transparent text-xs sm:text-sm text-white outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Twitter / X
                          </label>
                          <div className="flex items-center gap-2 bg-[#16130e] border border-[#231e15] focus-within:border-[#f6b91c]/50 rounded-xl px-3 py-2.5">
                            <TwitterLogo
                              size={16}
                              className="text-[#1da1f2]"
                              weight="bold"
                            />
                            <input
                              type="text"
                              value={twitter}
                              onChange={(e) => setTwitter(e.target.value)}
                              className="w-full bg-transparent text-xs sm:text-sm text-white outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            WhatsApp Number
                          </label>
                          <div className="flex items-center gap-2 bg-[#16130e] border border-[#231e15] focus-within:border-[#f6b91c]/50 rounded-xl px-3 py-2.5">
                            <WhatsappLogo
                              size={16}
                              className="text-[#22c55e]"
                              weight="bold"
                            />
                            <input
                              type="text"
                              value={whatsappBiz}
                              onChange={(e) => setWhatsappBiz(e.target.value)}
                              className="w-full bg-transparent text-xs sm:text-sm text-white outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ══════════════════ TAB 3: NOTIFICATIONS (COMING SOON) ══════════════════ */}
                {activeTab === "notifications" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Notifications & Alerts
                      </h2>
                      <p className="text-xs sm:text-sm text-[#88837a] mt-0.5">
                        Configure alerts for incoming orders, customer chats,
                        and stock warnings.
                      </p>
                    </div>

                    <ComingSoon
                      title="Smart Notifications & Alerts"
                      description="Real-time email, WhatsApp, and in-app order notifications are launching soon."
                      onNotify={() =>
                        showToast("You'll be notified when Notifications are live!")
                      }
                    >
                      <div className="space-y-5">
                        {/* Channels Overview */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#f6b91c]/10 text-[#f6b91c] flex items-center justify-center">
                            <EnvelopeSimple size={20} weight="bold" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">
                              Email Alerts
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              tomi@studioindex.com
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded-full border border-[#10b981]/20">
                          Active
                        </span>
                      </div>

                      <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#22c55e]/10 text-[#22c55e] flex items-center justify-center">
                            <WhatsappLogo size={20} weight="bold" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">
                              WhatsApp Bot
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              +234 801 234 5678
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded-full border border-[#10b981]/20">
                          Active
                        </span>
                      </div>

                      <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#3b82f6]/10 text-[#3b82f6] flex items-center justify-center">
                            <Bell size={20} weight="bold" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">
                              Push & In-App
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Desktop & Mobile
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded-full border border-[#10b981]/20">
                          Active
                        </span>
                      </div>
                    </div>

                    {/* Order & Sales Alerts Card */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        Store Event Triggers
                      </h3>

                      <div className="space-y-3">
                        {/* Instant Order Email */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              Email Order Confirmations
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Receive an email the exact second a customer makes
                              payment.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifEmailOrders(!notifEmailOrders)
                            }
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifEmailOrders ? "bg-[#f6b91c]" : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifEmailOrders
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* WhatsApp Instant Sales Alert */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              WhatsApp Instant Sales Alerts
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Get a direct WhatsApp ping with buyer name and
                              order total.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNotifWaOrders(!notifWaOrders)}
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifWaOrders ? "bg-[#f6b91c]" : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifWaOrders
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* WhatsApp Sales Ping */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              WhatsApp Assistant Inquiries
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Notify when a buyer requests human agent
                              escalation on WhatsApp.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifWaInquiries(!notifWaInquiries)
                            }
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifWaInquiries ? "bg-[#f6b91c]" : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifWaInquiries
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* Push & In-App */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              Desktop & Mobile Push Alerts
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Receive audible alerts and browser desktop
                              notifications.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNotifPushInApp(!notifPushInApp)}
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifPushInApp ? "bg-[#f6b91c]" : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifPushInApp
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* Low Stock */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              Low Stock Warnings
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Alert when any SKU drops below 5 units remaining
                              in warehouse.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifEmailLowStock(!notifEmailLowStock)
                            }
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifEmailLowStock
                                ? "bg-[#f6b91c]"
                                : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifEmailLowStock
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* WhatsApp Nightly Brief */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              WhatsApp Nightly Brief
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Receive an automated WhatsApp message summarizing
                              daily revenue at 10:00 PM.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifWaDailySummary(!notifWaDailySummary)
                            }
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifWaDailySummary
                                ? "bg-[#f6b91c]"
                                : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifWaDailySummary
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* End of Day Rollup */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              Daily Email Revenue Rollup
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              Receive a daily summary of revenue, sales channels
                              & margins at 9:00 PM WAT.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifEmailDailyReport(!notifEmailDailyReport)
                            }
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifEmailDailyReport
                                ? "bg-[#f6b91c]"
                                : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifEmailDailyReport
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* Marketing */}
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                          <div className="space-y-0.5 pr-2">
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              Product Updates & Growth Tips
                            </p>
                            <p className="text-[11px] text-[#88837a]">
                              New feature announcements, API changes, and
                              partner discounts.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifEmailMarketing(!notifEmailMarketing)
                            }
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                              notifEmailMarketing
                                ? "bg-[#f6b91c]"
                                : "bg-[#25221b]"
                            }`}
                          >
                            <div
                              className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                notifEmailMarketing
                                  ? "translate-x-5"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                      </div>
                    </ComingSoon>
                  </div>
                )}

                {/* ══════════════════ TAB 4: PAYMENTS ══════════════════ */}
                {activeTab === "payments" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Payment Gateways & Payouts
                      </h2>
                      <p className="text-xs sm:text-sm text-[#88837a] mt-0.5">
                        Configure customer payment methods, settlement bank
                        accounts and currency.
                      </p>
                    </div>

                    {/* Settlement Bank Account Card */}
                    <div className="rounded-2xl bg-gradient-to-br from-[#19150e] to-[#110f0c] border border-[#f6b91c]/35 p-5 space-y-4 shadow-lg">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#f6b91c]/20 text-[#f6b91c] flex items-center justify-center shrink-0">
                            <Bank size={22} weight="bold" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm sm:text-base font-bold text-white">
                                Settlement Bank Account
                              </h3>
                              <span className="text-[10px] font-bold text-[#10b981] bg-[#10b981]/15 border border-[#10b981]/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Check size={10} weight="bold" /> Verified
                              </span>
                            </div>
                            <p className="text-xs text-[#88837a] mt-0.5">
                              Automated payouts arrive every Tuesday & Friday by
                              10:00 AM WAT
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setTempBankName(bankName);
                            setTempAccNumber(accountNumber);
                            setIsBankModalOpen(true);
                          }}
                          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <PencilSimple size={14} weight="bold" />
                          <span>Update Bank Account</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-[#231e15]">
                        <div className="bg-[#15120d] p-3 rounded-xl border border-[#231e15]">
                          <p className="text-[10px] text-[#88837a] uppercase font-bold tracking-wider">
                            Bank Name
                          </p>
                          <p className="text-xs sm:text-sm font-bold text-white mt-1">
                            {bankName}
                          </p>
                        </div>
                        <div className="bg-[#15120d] p-3 rounded-xl border border-[#231e15]">
                          <p className="text-[10px] text-[#88837a] uppercase font-bold tracking-wider">
                            Account Number
                          </p>
                          <p className="text-xs sm:text-sm font-mono font-bold text-[#f6b91c] mt-1">
                            {accountNumber}
                          </p>
                        </div>
                        <div className="bg-[#15120d] p-3 rounded-xl border border-[#231e15]">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-[#88837a] uppercase font-bold tracking-wider">
                              Account Name
                            </p>
                            <span className="text-[9px] text-[#22c55e] font-semibold bg-[#22c55e]/10 px-1.5 py-0.2 rounded">
                              Auto-verified
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-white mt-1 truncate">
                            {accountName}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Integrated Payment Gateways - Wrapped with Coming Soon */}
                    <ComingSoon
                      title="Payment Methods at Checkout"
                      description="Custom gateway connections, card acquirers, Apple Pay, and automated checkout routing are on the way."
                      onNotify={() =>
                        showToast(
                          "You'll be notified when payment methods launch!",
                        )
                      }
                    >
                      <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                        <h3 className="text-sm sm:text-base font-bold text-white">
                          Payment Methods at Checkout
                        </h3>

                        <div className="space-y-3">
                          {/* Paystack */}
                          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-[#00c3f7]/10 text-[#00c3f7] flex items-center justify-center font-bold text-sm shrink-0">
                                <CreditCard size={20} weight="bold" />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-xs sm:text-sm font-bold text-white">
                                    Paystack Checkout
                                  </p>
                                  <span className="text-[10px] bg-[#00c3f7]/15 text-[#00c3f7] px-2 py-0.5 rounded-md font-semibold">
                                    Cards, USSD, Apple Pay
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#88837a] mt-0.5">
                                  Accept Visa, Mastercard, Verve & direct bank
                                  transfer.
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setPaystackActive(!paystackActive)}
                              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                                paystackActive ? "bg-[#f6b91c]" : "bg-[#25221b]"
                              }`}
                            >
                              <div
                                className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                  paystackActive
                                    ? "translate-x-5"
                                    : "translate-x-0"
                                }`}
                              />
                            </button>
                          </div>

                          {/* Flutterwave */}
                          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-[#fb923c]/10 text-[#fb923c] flex items-center justify-center font-bold text-sm shrink-0">
                                <Lightning size={20} weight="bold" />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-xs sm:text-sm font-bold text-white">
                                    Flutterwave Global
                                  </p>
                                  <span className="text-[10px] bg-[#fb923c]/15 text-[#fb923c] px-2 py-0.5 rounded-md font-semibold">
                                    International & Mobile Money
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#88837a] mt-0.5">
                                  Accept payments from Ghana, Kenya, UK & US
                                  diaspora buyers.
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setFlutterwaveActive(!flutterwaveActive)
                              }
                              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                                flutterwaveActive
                                  ? "bg-[#f6b91c]"
                                  : "bg-[#25221b]"
                              }`}
                            >
                              <div
                                className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                  flutterwaveActive
                                    ? "translate-x-5"
                                    : "translate-x-0"
                                }`}
                              />
                            </button>
                          </div>

                          {/* Virtual Nigerian Bank Account Transfers */}
                          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-[#22c55e]/10 text-[#22c55e] flex items-center justify-center font-bold text-sm shrink-0">
                                <Bank size={20} weight="bold" />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-xs sm:text-sm font-bold text-white">
                                    Dynamic Virtual Accounts
                                  </p>
                                  <span className="text-[10px] bg-[#22c55e]/15 text-[#22c55e] px-2 py-0.5 rounded-md font-semibold">
                                    Zero Failure Rate
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#88837a] mt-0.5">
                                  Instant Wema/Sterling temporary accounts
                                  auto-assigned to checkout orders.
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setVirtualAccountsActive(!virtualAccountsActive)
                              }
                              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
                                virtualAccountsActive
                                  ? "bg-[#f6b91c]"
                                  : "bg-[#25221b]"
                              }`}
                            >
                              <div
                                className={`bg-[#0d0b08] w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                                  virtualAccountsActive
                                    ? "translate-x-5"
                                    : "translate-x-0"
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    </ComingSoon>

                    {/* Checkout Rules */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        Checkout Configuration
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#b0aaa0]">
                            Minimum Order Amount (₦)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={minOrderAmount}
                            onChange={(e) => setMinOrderAmount(e.target.value)}
                            className="w-full bg-[#16130e] border border-[#231e15] focus:border-[#f6b91c]/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ══════════════════ TAB 5: SHIPPING & DELIVERY (COMING SOON) ══════════════════ */}
                {activeTab === "shipping" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Shipping & Logistics
                      </h2>
                      <p className="text-xs sm:text-sm text-[#88837a] mt-0.5">
                        Manage automated dispatch rates, courier API
                        integrations and delivery zones.
                      </p>
                    </div>

                    {/* Wrapped inside ComingSoon as requested */}
                    <ComingSoon
                      title="Shipping & Dispatch Engine"
                      description="Automated real-time courier calculations, GIG & DHL integrations, and tracking labels are launching soon."
                      onNotify={() =>
                        showToast("You'll be notified when Shipping is live!")
                      }
                    >
                      <div className="space-y-5">
                        {/* Dummy Zones */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                          <div className="p-4 rounded-2xl bg-[#110f0c] border border-[#231e15] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#f6b91c]">
                                Lagos Express
                              </span>
                              <span className="text-xs font-mono text-white">
                                ₦2,500
                              </span>
                            </div>
                            <p className="text-[11px] text-[#88837a]">
                              Same-day bike dispatch to Island & Mainland
                              addresses.
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-[#110f0c] border border-[#231e15] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#3b82f6]">
                                Nationwide Express
                              </span>
                              <span className="text-xs font-mono text-white">
                                ₦5,000
                              </span>
                            </div>
                            <p className="text-[11px] text-[#88837a]">
                              2-3 business days to Abuja, Port Harcourt, Ibadan,
                              and all states.
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-[#110f0c] border border-[#231e15] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#22c55e]">
                                Free Delivery Tier
                              </span>
                              <span className="text-xs font-mono text-white">
                                &gt; ₦100,000
                              </span>
                            </div>
                            <p className="text-[11px] text-[#88837a]">
                              Auto-applied for orders exceeding ₦100,000 luxury
                              threshold.
                            </p>
                          </div>
                        </div>

                        {/* Courier Partners */}
                        <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                          <h3 className="text-sm sm:text-base font-bold text-white">
                            Courier Integrations
                          </h3>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                              <div className="flex items-center gap-3">
                                <Truck
                                  size={20}
                                  className="text-[#f6b91c]"
                                  weight="bold"
                                />
                                <div>
                                  <p className="text-xs font-bold text-white">
                                    GIG Logistics (GIGL)
                                  </p>
                                  <p className="text-[11px] text-[#88837a]">
                                    API connected for nationwide waybill
                                    generation
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs text-[#10b981] font-semibold">
                                Active
                              </span>
                            </div>

                            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                              <div className="flex items-center gap-3">
                                <Package
                                  size={20}
                                  className="text-[#3b82f6]"
                                  weight="bold"
                                />
                                <div>
                                  <p className="text-xs font-bold text-white">
                                    DHL Express Worldwide
                                  </p>
                                  <p className="text-[11px] text-[#88837a]">
                                    Global shipping & customs clearance
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs text-[#10b981] font-semibold">
                                Active
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </ComingSoon>
                  </div>
                )}

                {/* ══════════════════ TAB 6: TEAM & ACCESS (COMING SOON) ══════════════════ */}
                {activeTab === "team" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Team & Permissions
                      </h2>
                      <p className="text-xs sm:text-sm text-[#88837a] mt-0.5">
                        Invite teammates, delegate store management and
                        control role access.
                      </p>
                    </div>

                    <ComingSoon
                      title="Team & Role Access"
                      description="Multi-user store management, staff permissions, and role-based access control are launching soon."
                      onNotify={() =>
                        showToast("You'll be notified when Team & Access is live!")
                      }
                    >
                      <div className="space-y-5">
                        {/* Team Seats Banner */}
                        <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0">
                          <Users size={20} weight="bold" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-white">
                            3 of 5 Team Seats Used
                          </p>
                          <p className="text-[11px] text-[#88837a]">
                            Your Studio Index Premium plan includes up to 5
                            collaborative seats.
                          </p>
                        </div>
                      </div>
                      <div className="w-32 bg-[#1f1b13] h-2 rounded-full overflow-hidden self-start sm:self-auto">
                        <div className="bg-[#f6b91c] h-full w-[60%]" />
                      </div>
                    </div>

                    {/* Team Members List */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] divide-y divide-[#1e1a14] overflow-hidden shadow-sm">
                      {teamMembers.map((member) => (
                        <div
                          key={member.id}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#14120d] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div
                              className={`w-11 h-11 rounded-full ${member.avatarColor} font-bold text-sm flex items-center justify-center shrink-0 shadow-md`}
                            >
                              {member.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                                  {member.name}
                                </h4>
                                {member.isCurrentUser && (
                                  <span className="text-[10px] font-bold bg-[#f6b91c]/15 text-[#f6b91c] border border-[#f6b91c]/30 px-2 py-0.2 rounded-full">
                                    You
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#88837a] truncate mt-0.5">
                                {member.email}
                              </p>
                              <p className="text-[10px] text-[#6d675b] truncate mt-0.5">
                                {member.permissions}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-auto">
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#191610] border border-[#2a2418] text-[#e0dad0]">
                              {member.role}
                            </span>
                            {!member.isCurrentUser && (
                              <button
                                type="button"
                                onClick={() => {
                                  setTeamMembers(
                                    teamMembers.filter(
                                      (m) => m.id !== member.id,
                                    ),
                                  );
                                  showToast(
                                    `Removed ${member.name} from team.`,
                                  );
                                }}
                                className="text-xs text-[#ef4444] hover:text-[#f87171] p-1.5 hover:bg-[#ef4444]/10 rounded-lg transition-all"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                        </div>
                      </div>
                    </ComingSoon>
                  </div>
                )}

                {/* ══════════════════ TAB 7: SECURITY ══════════════════ */}
                {activeTab === "security" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Security & Authentication
                      </h2>
                      <p className="text-xs sm:text-sm text-[#88837a] mt-0.5">
                        Manage login credentials, 2-factor authentication, and
                        monitor active devices.
                      </p>
                    </div>

                    {/* Password & Credential Card */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0">
                          <Lock size={18} weight="fill" />
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold text-white">
                            Login Password
                          </h3>
                          <p className="text-xs text-[#88837a]">
                            Keep your Studio Index merchant account secure
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]">
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-white">
                            Store Owner Password
                          </p>
                          <p className="text-[11px] text-[#88837a] mt-0.5">
                            Last updated 30 days ago
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsPasswordModalOpen(true)}
                          className="shrink-0 px-3.5 py-1.5 rounded-xl bg-[#1c1810] border border-[#f6b91c]/40 hover:bg-[#252013] text-[#f6b91c] font-semibold text-xs transition-all cursor-pointer shadow-sm active:scale-95"
                        >
                          Change Password
                        </button>
                      </div>
                    </div>

                    {/* Active Sessions & Devices */}
                    <div className="rounded-2xl bg-[#110f0c] border border-[#231e15] p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-[#f6b91c]/15 text-[#f6b91c] flex items-center justify-center shrink-0">
                            <ShieldCheck size={18} weight="fill" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-white">
                              Active Sessions & Devices
                            </h3>
                            <p className="text-xs text-[#88837a]">
                              Browsers and mobile devices currently logged into
                              your store
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSessions(sessions.filter((s) => s.activeNow));
                            showToast(
                              "All other devices have been logged out.",
                            );
                          }}
                          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#201311] border border-[#ef4444]/30 hover:border-[#ef4444] text-[#ef4444] font-semibold text-xs transition-all cursor-pointer"
                        >
                          <SignOut size={14} weight="bold" />
                          <span>Log out other devices</span>
                        </button>
                      </div>

                      <div className="space-y-3 pt-1">
                        {sessions.map((session) => {
                          const DeviceIcon = session.icon;
                          return (
                            <div
                              key={session.id}
                              className="flex items-center justify-between p-3.5 rounded-xl bg-[#16130e] border border-[#231e15]"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-[#221e16] text-[#b0aaa0] flex items-center justify-center shrink-0">
                                  <DeviceIcon size={18} weight="bold" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                      {session.device}
                                    </p>
                                    {session.activeNow && (
                                      <span className="text-[10px] font-bold text-[#10b981] bg-[#10b981]/15 px-2 py-0.2 rounded-full">
                                        This device
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-[#88837a] mt-0.5 truncate">
                                    {session.location} • IP: {session.ip}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 text-xs text-[#88837a] shrink-0">
                                <Clock size={13} />
                                <span>{session.lastActive}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── Bottom Action Bar (Discard / Save) — Account Profile, Store Info & Payments ─── */}
                {(activeTab === "account" ||
                  activeTab === "store" ||
                  activeTab === "payments") && (
                  <div className="flex items-center justify-end gap-3 pt-3">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleDiscardChanges}
                      className="px-4 py-2.5 rounded-xl bg-[#14120e] border border-[#231e15] hover:border-[#f6b91c]/40 text-[#c4beb3] hover:text-white font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                    >
                      Discard changes
                    </button>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleSaveChanges}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] hover:from-[#ffe082] hover:to-[#f7c033] text-[#161100] font-bold text-xs flex items-center gap-1.5 shadow-[0_4px_16px_rgba(246,185,28,0.25)] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Check size={14} weight="bold" />
                      <span>{isSaving ? "Saving..." : "Save changes"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ─── Password Modal ─── */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#110f0c] border border-[#231e15] rounded-3xl p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-[#1c1811] pb-3">
              <div className="flex items-center gap-2">
                <Key size={18} className="text-[#f6b91c]" weight="bold" />
                <h3 className="text-base font-bold text-white">
                  Change Password
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="text-[#88837a] hover:text-white p-1 rounded-lg hover:bg-[#1a1610]"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#b0aaa0] font-semibold mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full bg-[#18150f] border border-[#2e271c] focus:border-[#f6b91c]/60 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[#b0aaa0] font-semibold mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new strong password"
                  className="w-full bg-[#18150f] border border-[#2e271c] focus:border-[#f6b91c]/60 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#1c1811]">
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-[#88837a] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPasswordModalOpen(false);
                  setCurrentPassword("");
                  setNewPassword("");
                  showToast("Password updated successfully!");
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] font-bold text-xs shadow-md cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Team Invite Modal ─── */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#110f0c] border border-[#231e15] rounded-3xl p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-[#1c1811] pb-3">
              <div className="flex items-center gap-2">
                <UserPlus size={18} className="text-[#f6b91c]" weight="bold" />
                <h3 className="text-base font-bold text-white">
                  Invite Team Member
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="text-[#88837a] hover:text-white p-1 rounded-lg hover:bg-[#1a1610]"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#b0aaa0] font-semibold mb-1">
                  Teammate Email Address
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="e.g. colleague@studioindex.com"
                  className="w-full bg-[#18150f] border border-[#2e271c] focus:border-[#f6b91c]/60 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[#b0aaa0] font-semibold mb-1">
                  Access Role
                </label>
                <div className="relative">
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full appearance-none bg-[#18150f] border border-[#2e271c] hover:border-[#f6b91c]/40 text-white rounded-xl px-3 py-2 text-xs outline-none cursor-pointer pr-10"
                  >
                    <option value="Store Manager">
                      Store Manager (Products, Orders, Customers)
                    </option>
                    <option value="Support & Dispatch">
                      Support & Dispatch (WhatsApp & Orders)
                    </option>
                    <option value="Finance & Accountant">
                      Finance & Accountant (Payouts & Analytics)
                    </option>
                  </select>
                  <CaretDown
                    size={14}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#88837a] pointer-events-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1c1811]">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#88837a] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] font-bold text-xs shadow-md cursor-pointer"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Settlement Bank Modal (Only Bank & Number; Name Auto-Generated) ─── */}
      {isBankModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#110f0c] border border-[#231e15] rounded-3xl p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-[#1c1811] pb-3">
              <div className="flex items-center gap-2">
                <Bank size={18} className="text-[#f6b91c]" weight="bold" />
                <h3 className="text-base font-bold text-white">
                  Update Settlement Account
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBankModalOpen(false)}
                className="text-[#88837a] hover:text-white p-1 rounded-lg hover:bg-[#1a1610] cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <p className="text-xs text-[#88837a] leading-relaxed">
              Select your bank and enter your 10-digit NUBAN. Studio Index will
              automatically verify your business name.
            </p>

            <div className="space-y-3.5 text-xs">
              {/* Space 1: Bank Selection */}
              <div>
                <label className="block text-[#b0aaa0] font-semibold mb-1.5">
                  Select Bank
                </label>
                <div className="relative">
                  <select
                    value={tempBankName}
                    onChange={(e) => setTempBankName(e.target.value)}
                    className="w-full appearance-none bg-[#18150f] border border-[#2e271c] hover:border-[#f6b91c]/40 text-white rounded-xl px-3.5 py-2.5 text-xs outline-none cursor-pointer pr-10 focus:border-[#f6b91c]/60"
                  >
                    <option value="Guaranty Trust Bank (GTBank)">
                      Guaranty Trust Bank (GTBank)
                    </option>
                    <option value="Access Bank">Access Bank</option>
                    <option value="Zenith Bank">Zenith Bank</option>
                    <option value="First Bank of Nigeria">
                      First Bank of Nigeria
                    </option>
                    <option value="United Bank for Africa (UBA)">
                      United Bank for Africa (UBA)
                    </option>
                    <option value="Kuda Microfinance Bank">
                      Kuda Microfinance Bank
                    </option>
                    <option value="Moniepoint Microfinance Bank">
                      Moniepoint Microfinance Bank
                    </option>
                    <option value="OPay Digital Services">
                      OPay Digital Services
                    </option>
                    <option value="Sterling Bank">Sterling Bank</option>
                    <option value="Providus Bank">Providus Bank</option>
                  </select>
                  <CaretDown
                    size={14}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#88837a] pointer-events-none"
                  />
                </div>
              </div>

              {/* Space 2: Account Number (10 digits only) */}
              <div>
                <label className="block text-[#b0aaa0] font-semibold mb-1.5">
                  Account Number (10 digits)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={10}
                    value={tempAccNumber}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setTempAccNumber(val);
                    }}
                    placeholder="e.g. 0123456789"
                    className="w-full bg-[#18150f] border border-[#2e271c] focus:border-[#f6b91c]/60 rounded-xl px-3.5 py-2.5 text-white font-mono tracking-wider text-sm outline-none placeholder:text-[#524d42]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#716b5e] font-mono select-none">
                    {tempAccNumber.length}/10
                  </span>
                </div>
              </div>

              {/* Auto-generated / Resolved Account Name */}
              {tempAccNumber.length === 10 ? (
                <div className="p-3.5 rounded-xl bg-[#142318] border border-[#22c55e]/30 flex items-center justify-between gap-3 animate-in fade-in">
                  <div>
                    <p className="text-[10px] text-[#22c55e] font-bold uppercase tracking-wider">
                      Auto-resolved Account Name
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                      {(businessName || "TOMI STORE").toUpperCase()} VENTURES
                      LTD
                    </p>
                    <p className="text-[10px] text-[#86efac] mt-0.5">
                      Verified with {tempBankName.split(" ")[0]}
                    </p>
                  </div>
                  <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-[#22c55e] bg-[#22c55e]/15 px-2 py-1 rounded-lg border border-[#22c55e]/30">
                    <CheckCircle size={14} weight="fill" />
                    Verified
                  </span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#16130e] border border-[#231e15] text-[#88837a] flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#f6b91c]/40 animate-pulse" />
                  <p className="text-[11px]">
                    Enter 10 digits to automatically resolve registered merchant
                    name.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1c1811]">
              <button
                type="button"
                onClick={() => setIsBankModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-[#88837a] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={tempAccNumber.length !== 10}
                onClick={() => {
                  setBankName(tempBankName);
                  setAccountNumber(tempAccNumber);
                  setAccountName(
                    `${(businessName || "TOMI STORE").toUpperCase()} VENTURES LTD`,
                  );
                  setIsBankModalOpen(false);
                  showToast("Settlement account updated successfully!");
                }}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                  tempAccNumber.length === 10
                    ? "bg-gradient-to-r from-[#ffd35c] to-[#f6b91c] text-[#161100] hover:brightness-110 cursor-pointer active:scale-95"
                    : "bg-[#252016] text-[#7a7263] cursor-not-allowed border border-[#3a3224]"
                }`}
              >
                Save Bank Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Global Notification Toast ─── */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#14120e] border border-[#f6b91c]/50 shadow-[0_8px_30px_rgba(246,185,28,0.2)] text-white px-4 py-2.5 rounded-xl text-xs flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2">
          <Check size={16} className="text-[#f6b91c]" weight="bold" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
