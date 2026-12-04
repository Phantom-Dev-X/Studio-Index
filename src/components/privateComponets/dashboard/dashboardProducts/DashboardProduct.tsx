import { SideNavbar } from "../dashboardHome/SideNavbar";
import { useState } from "react";
import Header from "../dashboardHome/Header";
import ProductsContent from "./ProductsContent";

export default function DashboardProduct() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-[#070707] text-[#f5f1e6] flex font-sans antialiased selection:bg-[#f6b91c]/30 selection:text-[#f6b91c] relative overflow-x-hidden">
      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      {/* ─── Sidebar ─── */}
      <SideNavbar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />

      {/* ─── Main Content Area ─── */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Navbar */}
        <Header
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Products Content */}
        <ProductsContent />
      </div>
    </div>
  );
}
