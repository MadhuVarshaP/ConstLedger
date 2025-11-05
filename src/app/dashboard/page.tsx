/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";
import { ArrowRight, Eye, FileSignature, CheckCircle2 } from "lucide-react";
import { useContracts } from "@/contexts/contracts-context";
import { useWallet } from "@/contexts/wallet-context";

interface DashboardProps {
  onNavigate: (page: any) => void;
  onSelectContract?: (contractId: string | null) => void;
}

export default function Dashboard({
  onNavigate,
  onSelectContract,
}: DashboardProps) {
  const { contracts } = useContracts();
  const { account } = useWallet();

  // Filter contracts for the connected wallet
  const userContracts = useMemo(() => {
    if (!account) return [];
    return contracts.filter(
      (c) =>
        c.parties.partyA.toLowerCase() === account.toLowerCase() ||
        c.parties.partyB.toLowerCase() === account.toLowerCase()
    );
  }, [contracts, account]);

  // Calculate stats from user contracts
  const stats = useMemo(() => {
    const active = userContracts.filter((c) => c.status === "ACTIVE").length;
    const pending = userContracts.filter((c) => c.status === "PENDING").length;
    const completed = userContracts.filter(
      (c) => c.status === "COMPLETED"
    ).length;
    return [
      { label: "Active", value: active.toString(), status: "active" as const },
      {
        label: "Pending",
        value: pending.toString(),
        status: "pending" as const,
      },
      {
        label: "Completed",
        value: completed.toString(),
        status: "completed" as const,
      },
    ];
  }, [userContracts]);

  // Get recent contracts (sorted by last updated)
  const recentContracts = useMemo(() => {
    return [...userContracts]
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
      .slice(0, 10)
      .map((contract) => ({
        id: contract.contractId,
        title: contract.metadata.title,
        counterpartyAddress:
          contract.parties.partyA.toLowerCase() === account?.toLowerCase()
            ? contract.parties.partyB
            : contract.parties.partyA,
        status: contract.status.toLowerCase() as
          | "active"
          | "pending"
          | "completed",
        lastUpdated: contract.updatedAt,
        contract, // Include full contract for actions
      }));
  }, [userContracts, account]);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}…${address.slice(-4)}`;
  };

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      <header className="space-y-2">
        <h2 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          Welcome back
        </h2>
        <p className="text-sm text-muted-foreground mt-2">
          {userContracts.length > 0
            ? `You have ${userContracts.length} contract${
                userContracts.length !== 1 ? "s" : ""
              }. Here's the latest:`
            : "You don't have any contracts yet. Create your first contract!"}
        </p>
      </header>

      <div className="grid grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <Card
            key={stat.label}
            className="p-6 card-hover gradient-card shadow-elevated border-2 border-transparent hover:border-primary/20 transition-all duration-300"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {stat.label}
            </p>
            <p className="text-4xl font-bold text-foreground mt-3 bg-gradient-to-br from-foreground to-foreground/80 bg-clip-text text-transparent">
              {stat.value}
            </p>
          </Card>
        ))}
      </div>

      <div>
        <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
          <FileSignature className="w-5 h-5 text-primary" />
          Recent Contracts
        </h3>
        <Card className="overflow-hidden shadow-elevated border-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-gradient-to-r from-muted/50 to-muted/30">
                  <th className="px-6 py-4 text-left font-semibold text-foreground">
                    Contract Title
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">
                    Counterparty Address
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">
                    Last Updated
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentContracts.map((contract) => (
                  <tr
                    key={contract.id}
                    className="border-b border-border/50 hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent transition-all duration-200 group"
                  >
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {contract.title}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {contract.id}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-muted/30 rounded-md border border-border/50">
                        <p
                          className="font-mono text-xs text-foreground"
                          title={contract.counterpartyAddress}
                        >
                          {formatAddress(contract.counterpartyAddress)}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge
                        status={
                          contract.status as "active" | "pending" | "completed"
                        }
                      />
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-xs">
                      {formatDate(contract.lastUpdated)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (onSelectContract && contract.contract) {
                              onSelectContract(contract.contract.contractId);
                            }
                            onNavigate("contracts");
                          }}
                          className="h-8 px-2 hover:bg-primary/10 hover:text-primary transition-all"
                          title="View Contract"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {contract.status === "pending" && contract.contract && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              if (onSelectContract && contract.contract) {
                                onSelectContract(contract.contract.contractId);
                              }
                              onNavigate("contracts");
                            }}
                            className="h-8 px-2 hover:bg-primary/10 hover:text-primary transition-all"
                            title="Sign Contract - Click to view and sign"
                          >
                            <FileSignature className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onNavigate("verification")}
                          className="h-8 px-2 hover:bg-primary/10 hover:text-primary transition-all"
                          title="Verify Contract"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="flex gap-4 pt-4">
        <Button
          onClick={() => onNavigate("create")}
          className="gap-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 gradient-primary"
        >
          Create New Contract
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          onClick={() => onNavigate("contracts")}
          className="hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
        >
          View All Contracts
        </Button>
      </div>
    </div>
  );
}
