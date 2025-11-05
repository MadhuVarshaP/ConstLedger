"use client";

import { useState } from "react";
import Sidebar from "@/components/sidebar";
import Dashboard from "@/app/dashboard/page";
import CreateContract from "@/app/create-contract/page";
import ContractView from "@/app/contract-view/page";
import Verification from "@/app/verification/page";
import Settings from "@/app/settings/page";
import SBTTokens from "@/app/sbt-tokens/page";
import SBTDetail from "@/app/sbt-detail/page";
import DisputeHandling from "@/app/dispute-handling/page";
import AuditReport from "@/app/audit-report/page";
import About from "@/app/about/page";

export type PageType =
  | "about"
  | "dashboard"
  | "create"
  | "contracts"
  | "verification"
  | "settings"
  | "sbt-tokens"
  | "sbt-detail"
  | "disputes"
  | "audit";

export default function HomePage() {
  const [currentPage, setCurrentPage] = useState<PageType>("about");
  const [selectedContractId, setSelectedContractId] = useState<string | null>(
    null
  );

  const renderPage = () => {
    switch (currentPage) {
      case "about":
        return <About onNavigate={setCurrentPage} />;
      case "dashboard":
        return (
          <Dashboard
            onNavigate={setCurrentPage}
            onSelectContract={setSelectedContractId}
          />
        );
      case "create":
        return <CreateContract onNavigate={setCurrentPage} />;
      case "contracts":
        return (
          <ContractView
            onNavigate={setCurrentPage}
            contractId={selectedContractId}
          />
        );
      case "verification":
        return <Verification />;
      case "settings":
        return <Settings />;
      case "sbt-tokens":
        return <SBTTokens onNavigate={setCurrentPage} />;
      case "sbt-detail":
        return <SBTDetail />;
      case "disputes":
        return <DisputeHandling onNavigate={setCurrentPage} />;
      case "audit":
        return <AuditReport onNavigate={setCurrentPage} />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 overflow-auto">{renderPage()}</main>
    </div>
  );
}
