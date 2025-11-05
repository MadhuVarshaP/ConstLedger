/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  LayoutDashboard,
  Plus,
  FileText,
  Check,
  Settings,
  Coins,
  AlertCircle,
  BarChart3,
  Wallet,
  Home,
} from "lucide-react";
import WalletConnect from "@/components/wallet-connect";

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: any) => void;
}

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const navItems = [
    { id: "about", label: "About", icon: Home },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "create", label: "Create Contract", icon: Plus },
    { id: "contracts", label: "My Contracts", icon: FileText },
    { id: "verification", label: "Verification", icon: Check },
    { id: "sbt-tokens", label: "My SBT Tokens", icon: Coins },
    { id: "disputes", label: "Dispute Handling", icon: AlertCircle },
    { id: "audit", label: "Audit Reports", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="w-64 h-screen sticky top-0 flex flex-col border-r-2 border-sidebar-border bg-gradient-to-b from-sidebar to-sidebar/95 shadow-elevated overflow-hidden">
      <div className="flex-shrink-0 p-6 border-b-2 border-sidebar-border bg-gradient-to-r from-sidebar-primary/10 to-transparent">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-sidebar-foreground to-sidebar-foreground/70 bg-clip-text text-transparent">
          Ledger
        </h1>
        <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wider font-semibold">
          Smart Contracts
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left relative group ${
                isActive
                  ? "bg-gradient-to-r from-sidebar-primary to-sidebar-primary/90 text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20 scale-105"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:scale-[1.02] hover:shadow-sm"
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-transform ${
                  isActive ? "scale-110" : "group-hover:scale-110"
                }`}
              />
              <span className="text-sm font-semibold">{item.label}</span>
              {isActive && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-sidebar-primary-foreground animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex-shrink-0 p-6 border-t-2 border-sidebar-border">
        <div className="p-5 rounded-xl bg-gradient-to-r from-sidebar-accent to-sidebar-accent/80 border-2 border-sidebar-border shadow-elevated backdrop-blur-sm">
          <p className="text-xs font-bold text-sidebar-foreground mb-3 flex items-center gap-2 uppercase tracking-wider">
            <Wallet className="w-4 h-4 text-sidebar-primary" />
            Wallet Connection
          </p>
          <WalletConnect />
        </div>
      </div>
    </aside>
  );
}
