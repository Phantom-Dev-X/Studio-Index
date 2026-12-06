import { Outlet } from "react-router-dom";
import { SideNavbar } from "./SideNavbar";
import Header from "./Header";
import { useState, useEffect } from "react";
import supabase from "../../../../lib/supabase";

export default function DashboardLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [session, setSession] = useState<{
    session: {
      user: {
        user_metadata: {
          store_name?: string;
          username?: string;
        };
      };
    };
  } | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function getSession() {
      if (!supabase) return;
      const { data, error } = await supabase.auth.getSession();
      if (!isMounted) return;
      if (error || data?.session === null) {
        setSession(null);
        return;
      } else if (data?.session) {
        setSession(data.session);
      }
    }
    getSession();
    return () => {
      isMounted = false;
    };
  }, []);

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
      <div className="flex-1 flex flex-col max-w-full min-w-0 h-screen overflow-hidden">
        {/* Top Navbar */}
        <Header
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />

        {/* Content Body — swaps to an authenticate prompt when no session */}
        {session ? (
          <Outlet context={{ session }} />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-[#88837a]">Please sign in to access the dashboard.</p>
          </div>
        )}
      </div>
    </div>
  );
}