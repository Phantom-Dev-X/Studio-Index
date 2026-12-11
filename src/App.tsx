import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AutoScroll } from "./utils/autoSxroll";
import { LandingPage } from "./pages/LandingPage";

const Storefront = lazy(() => import("./pages/Storefront"));
const FeaturesPage = lazy(() =>
  import("./components/privateComponets/landing/features/FeaturesPage").then(
    (m) => ({
      default: m.FeaturesPage,
    }),
  ),
);
const PricingPage = lazy(() =>
  import("./components/privateComponets/landing/pricing/PricingPage").then(
    (m) => ({
      default: m.PricingPage,
    }),
  ),
);
const AboutPage = lazy(() =>
  import("./components/privateComponets/landing/about/aboutPage").then((m) => ({
    default: m.AboutPage,
  })),
);
const ContactPage = lazy(() =>
  import("./components/privateComponets/landing/contact/ContactPage").then(
    (m) => ({
      default: m.ContactPage,
    }),
  ),
);
const LoginPage = lazy(() => import("./pages/LoginPage"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));

// Dashboard pages (content only, no sidebar/header)
const DashboardContent = lazy(() => import("./components/privateComponets/dashboard/dashboardHome/DashboardContent"));
const ProductsContent = lazy(
  () =>
    import("./components/privateComponets/dashboard/dashboardProducts/ProductsContent"),
);
const DashboardOrders = lazy(
  () =>
    import("./components/privateComponets/dashboard/dasboardOrders/DashboardOrders"),
);
const DashboardCustomers = lazy(
  () =>
    import("./components/privateComponets/dashboard/dashboardCustomers/DashboardCustomers"),
);
const DashboardWhatsapp = lazy(
  () =>
    import("./components/privateComponets/dashboard/dashboardWhatsapp/DashboardWhatsapp"),
);
const DashboardAnalytics = lazy(
  () =>
    import("./components/privateComponets/dashboard/dashboardAnalytics/DashboardAnalytics"),
);
const DashboardPromotions = lazy(
  () =>
    import("./components/privateComponets/dashboard/dashboardPromotions/DashboardPromotions"),
);
const DashboardSettings = lazy(
  () =>
    import("./components/privateComponets/dashboard/dashboardSettings/DashboardSettings"),
);
const MyStoreContent = lazy(
  () =>
    import("./components/privateComponets/dashboard/dashboardMyStore/MyStoreContent"),
);

// Dashboard Layout (persistent sidebar + header)
const DashboardLayout = lazy(() => import("./components/privateComponets/dashboard/dashboardHome/DashboardLayout"));

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AutoScroll />
      <Suspense fallback={<div className="min-h-svh w-full bg-[#050505]" />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/:username" element={<Storefront />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Dashboard with persistent layout */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardContent />} />
            <Route path="/dashboard/products" element={<ProductsContent />} />
            <Route path="/dashboard/orders" element={<DashboardOrders />} />
            <Route path="/dashboard/customers" element={<DashboardCustomers />} />
            <Route path="/dashboard/whatsapp" element={<DashboardWhatsapp />} />
            <Route path="/dashboard/analytics" element={<DashboardAnalytics />} />
            <Route path="/dashboard/promotions" element={<DashboardPromotions />} />
            <Route path="/dashboard/settings" element={<DashboardSettings />} />
            <Route path="/dashboard/mystore" element={<MyStoreContent />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
