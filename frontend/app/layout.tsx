"use client";

import "./globals.css";
import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppProvider } from "./AppContext";

function Navigation() {
  const pathname = usePathname();
  
  const navItems = [
    { href: "/", label: "🏠 Home", icon: "🏠" },
    { href: "/timeline", label: "📅 Timeline", icon: "📅" },
    { href: "/achievements", label: "🏆 Achievements", icon: "🏆" }
  ];

  return (
    <nav className="flex gap-2">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
              isActive
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
                : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
            }`}
          >
            <span className="hidden md:inline">{item.label}</span>
            <span className="md:hidden text-xl">{item.icon}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>GreenDayChain - Environmental Check-in, Add Green to Earth On-Chain</title>
        <meta name="description" content="🌱 Everyone can add a bit of green to Earth on-chain. Every environmental action you take will become an eternal record of the world." />
      </head>
      <body className="bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
        <AppProvider>
          <div className="min-h-screen">
            <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-emerald-100 shadow-sm">
              <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
                <div className="flex items-center justify-between gap-4">
                  <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-xl md:text-2xl shadow-lg">
                      🌍
                    </div>
                    <div className="hidden sm:block">
                      <div className="font-bold text-xl md:text-2xl bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                        GreenDayChain
                      </div>
                      <div className="text-xs text-gray-500">On-Chain Environmental Action Certification Platform</div>
                    </div>
                  </Link>
                  <Navigation />
                </div>
              </div>
            </header>
            <main>{children}</main>
            <footer className="mt-12 py-8 bg-white/50 backdrop-blur-sm border-t border-emerald-100">
              <div className="max-w-7xl mx-auto px-6 text-center">
                <div className="text-sm text-gray-600 mb-2">
                  🌍 Every environmental action you take will become an eternal record of the world
                </div>
                <div className="text-xs text-gray-400">
                  Powered by FHEVM & Zama | Privacy Protection Based on Fully Homomorphic Encryption
                </div>
              </div>
            </footer>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
