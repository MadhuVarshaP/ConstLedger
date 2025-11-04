/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { LayoutDashboard, Plus, FileText, Check, Settings, Coins, AlertCircle, BarChart3, Wallet } from "lucide-react"
import WalletConnect from "@/components/wallet-connect"

interface SidebarProps {
  currentPage: string
  onNavigate: (page: any) => void
}

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "create", label: "Create Contract", icon: Plus },
    { id: "contracts", label: "My Contracts", icon: FileText },
    { id: "verification", label: "Verification", icon: Check },
    { id: "sbt-tokens", label: "My SBT Tokens", icon: Coins },
    { id: "disputes", label: "Dispute Handling", icon: AlertCircle },
    { id: "audit", label: "Audit Reports", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ]

  return (
    <aside className="w-64 border-r border-border bg-sidebar">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-2xl font-bold text-sidebar-foreground">ConstLedger</h1>
        <p className="text-xs text-muted-foreground mt-1">Smart Contracts</p>
      </div>

      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="p-4 rounded-lg bg-sidebar-accent border border-sidebar-border w-fit">
          <p className="text-xs font-semibold text-sidebar-foreground mb-2 flex items-center gap-2">
            <Wallet className="w-3 h-3" />
            Wallet
          </p>
          <WalletConnect />
        </div>
      </div>
    </aside>
  )
}
