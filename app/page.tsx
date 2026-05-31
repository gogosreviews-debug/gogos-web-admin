"use client";

import { useEffect, useState } from "react";
import Splashscreen from "@/src/components/Splashscreen";
import Sidebar, { type NavItem } from "@/src/components/Sidebar";
import Login, { type AuthSession } from "@/src/modules/login";
import Dashboard from "@/src/modules/dashboard/dashboard";
import Reviews from "@/src/modules/reviews/reviews";
import Waiters from "@/src/modules/Waiters/waiters";
import AlertPopup from "@/src/components/AlertPopup";
import { useAlerts } from "@/src/hooks/useAlerts";

const KITCHEN_ROLE = 20;

const ACCESS_TOKEN_KEY = "gogos_access_token";
const REFRESH_TOKEN_KEY = "gogos_refresh_token";
const SESSION_KEY = "gogos_session";

function isAllowedRole(role: number) {
  return role === 10 || role === KITCHEN_ROLE;
}

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeModule, setActiveModule] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isKitchen = session?.role === KITCHEN_ROLE;
  const { currentAlert, isResponding, respondToAlert } = useAlerts(
    isKitchen ? (session?.accessToken ?? null) : null,
  );
  const isKitchenBlocked = isKitchen && currentAlert !== null;

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
        </svg>
      ),
    },
    {
      id: "reviews",
      label: "Reviews",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
      ),
    },
    {
      id: "waiters",
      label: "Waiters",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-8 2a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm8 2c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4Zm-8 2c-.29 0-.62.01-.97.04C4.61 17.2 2 18.1 2 19v3h6v-3c0-.73.28-1.39.74-1.92A14.88 14.88 0 0 0 8 17Z" />
        </svg>
      ),
    },
  ];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowSplash(false);
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const sessionString = window.localStorage.getItem(SESSION_KEY);

    if (!sessionString) {
      return;
    }

    try {
      const parsedSession = JSON.parse(sessionString) as AuthSession;

      if (!isAllowedRole(parsedSession.role)) {
        window.localStorage.removeItem(ACCESS_TOKEN_KEY);
        window.localStorage.removeItem(REFRESH_TOKEN_KEY);
        window.localStorage.removeItem(SESSION_KEY);
        return;
      }

      setSession(parsedSession);
    } catch {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY);
      window.localStorage.removeItem(REFRESH_TOKEN_KEY);
      window.localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const handleLoginSuccess = (nextSession: AuthSession) => {
    if (!isAllowedRole(nextSession.role)) {
      return;
    }

    window.localStorage.setItem(ACCESS_TOKEN_KEY, nextSession.accessToken);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, nextSession.refreshToken);
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const handleLogout = () => {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setSidebarOpen(false);
  };

  if (showSplash) {
    return <Splashscreen />;
  }

  if (!session) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#7a1e2b] md:flex">
      {/* Alert popup — blocks entire UI for kitchen role when a pending alert exists */}
      {isKitchen && currentAlert && (
        <AlertPopup
          alert={currentAlert}
          isResponding={isResponding}
          onRespond={respondToAlert}
        />
      )}

      {/* Dim & block interaction with underlying UI while alert is showing */}
      <div className={isKitchenBlocked ? "pointer-events-none select-none opacity-30 contents" : "contents"}>
      <div className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/10 bg-[#7a1e2b]/95 px-4 backdrop-blur md:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl border border-white/15 bg-white/10 p-2 text-white"
          aria-label="Open menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-white/10">
            <img src="/logo.png" alt="GoGo's logo" className="h-7 w-7 object-contain" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">GoGo&apos;s</p>
            <p className="text-[11px] text-white/70">Admin Portal</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-100"
        >
          Logout
        </button>
      </div>

      <Sidebar
        session={session}
        navItems={navItems}
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 overflow-x-hidden bg-[#7a1e2b]">
        {activeModule === "dashboard" && (
          <div className="px-4 py-4 md:px-0 md:py-0">
            <Dashboard session={session} onLogout={handleLogout} />
          </div>
        )}

        {activeModule === "reviews" && (
          <div className="px-4 py-4 md:p-8">
            <Reviews session={session} />
          </div>
        )}

        {activeModule === "waiters" && (
          <div className="px-4 py-4 md:p-8">
            <Waiters session={session} />
          </div>
        )}
      </main>
      </div>{/* end kitchen-block wrapper */}
    </div>
  );
}
