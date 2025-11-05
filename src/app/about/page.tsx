"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Shield,
  FileCheck,
  Lock,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Users,
  TrendingUp,
  Zap,
  Search,
  FileText,
  ArrowRight,
} from "lucide-react";
import type { PageType } from "@/app/page";

interface AboutProps {
  onNavigate: (page: PageType) => void;
}

export default function About({ onNavigate }: AboutProps) {
  return (
    <div className="p-8 space-y-12 animate-fade-in max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
          <Shield className="w-5 h-5 text-primary" />
          <span className="text-sm font-semibold text-primary">
            Trusted Contract Management
          </span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
          The Problem with Digital Contracts
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Digital contracts lack verifiable proof. Traditional e-signatures
          don&apos;t provide complete evidence. Disputes become costly and
          messy.{" "}
          <span className="font-semibold text-foreground">
            We&apos;re solving this.
          </span>
        </p>
        <div className="flex gap-4 justify-center pt-4">
          <Button
            onClick={() => onNavigate("create")}
            className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 gradient-primary gap-2"
            size="lg"
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            onClick={() => onNavigate("dashboard")}
            className="hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
            size="lg"
          >
            View Dashboard
          </Button>
        </div>
      </section>

      {/* Problems Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-foreground">
            The Problems We Solve
          </h2>
          <p className="text-muted-foreground">
            Real challenges in digital contract management
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6 card-hover gradient-card shadow-elevated border-2 border-red-200/50 dark:border-red-800/30">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-100 dark:bg-red-950/30 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  No Verifiable Proof
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Digital contracts often lack verifiable proof of who signed
                  what, when, and what exactly the terms were. The contract
                  might be signed electronically but there is no immutable
                  record that the terms weren&apos;t altered later.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 card-hover gradient-card shadow-elevated border-2 border-orange-200/50 dark:border-orange-800/30">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-950/30 rounded-lg">
                <FileCheck className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  Incomplete Evidence
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Traditional e-signatures are convenient but they don&apos;t
                  always provide complete evidence of consent, changed terms, or
                  authentic signatories. Proving authenticity becomes difficult
                  when disputes arise.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 card-hover gradient-card shadow-elevated border-2 border-yellow-200/50 dark:border-yellow-800/30">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-950/30 rounded-lg">
                <Users className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  Creator Economy Mistrust
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  In the creator economy (content creators, collaborators, brand
                  deals, influencers) there is often mistrust or disputes over:
                  who did what, when deliverables were completed, whether the
                  partner signed, whether terms were changed, and how
                  rights/royalties should be handled.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 card-hover gradient-card shadow-elevated border-2 border-purple-200/50 dark:border-purple-800/30">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-950/30 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  Costly Disputes
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Without a tamper-proof ledger or audit trail, disputes can
                  become costly, messy, or unenforceable. Legal battles drain
                  resources and damage relationships.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Solution Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-foreground">Our Solution</h2>
          <p className="text-muted-foreground">
            Blockchain-powered immutable contract management
          </p>
        </div>

        <Card className="p-8 gradient-card shadow-elevated border-2 border-primary/20">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">
                Immutable Blockchain Ledger
              </h3>
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Our use of a blockchain-style ledger (via Constellation Network
              Hypergraph) gives an{" "}
              <span className="font-semibold text-foreground">
                immutable, timestamped, verifiable record
              </span>{" "}
              of the contract + signatures + status changes. That reduces risk,
              builds trust, and enables easier audit/compliance.
            </p>
          </div>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 card-hover gradient-card shadow-elevated border-2 text-center">
            <div className="p-4 bg-green-100 dark:bg-green-950/30 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Lock className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">
              Tamper-Proof
            </h3>
            <p className="text-sm text-muted-foreground">
              Once recorded on the blockchain, contracts cannot be altered or
              deleted. Every change is permanently tracked.
            </p>
          </Card>

          <Card className="p-6 card-hover gradient-card shadow-elevated border-2 text-center">
            <div className="p-4 bg-blue-100 dark:bg-blue-950/30 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Clock className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">
              Timestamped Records
            </h3>
            <p className="text-sm text-muted-foreground">
              Every signature, change, and status update is recorded with an
              immutable timestamp. Know exactly when things happened.
            </p>
          </Card>

          <Card className="p-6 card-hover gradient-card shadow-elevated border-2 text-center">
            <div className="p-4 bg-purple-100 dark:bg-purple-950/30 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Search className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">
              Fully Verifiable
            </h3>
            <p className="text-sm text-muted-foreground">
              Verify any contract&apos;s authenticity, signatures, and history
              anytime. Complete transparency and audit trail.
            </p>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-foreground">Key Features</h2>
          <p className="text-muted-foreground">
            Everything you need for secure contract management
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: FileText,
              title: "Contract Creation",
              description:
                "Create digital contracts with clear terms, deliverables, and payment structures.",
              color: "blue",
            },
            {
              icon: CheckCircle2,
              title: "Digital Signatures",
              description:
                "Secure blockchain-verified signatures that prove authenticity and consent.",
              color: "green",
            },
            {
              icon: Shield,
              title: "Immutable Storage",
              description:
                "All contracts stored on Constellation Network Hypergraph for permanent record.",
              color: "purple",
            },
            {
              icon: FileCheck,
              title: "Verification Tools",
              description:
                "Verify any contract's authenticity and complete history instantly.",
              color: "orange",
            },
            {
              icon: Clock,
              title: "Audit Trail",
              description:
                "Complete timeline of all contract events, changes, and signatures.",
              color: "indigo",
            },
            {
              icon: Users,
              title: "Multi-Party Support",
              description:
                "Manage contracts between multiple parties with clear roles and permissions.",
              color: "pink",
            },
          ].map((feature, index) => {
            const Icon = feature.icon;
            const colorClasses = {
              blue: "bg-blue-100 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
              green:
                "bg-green-100 dark:bg-green-950/30 text-green-600 dark:text-green-400",
              purple:
                "bg-purple-100 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400",
              orange:
                "bg-orange-100 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400",
              indigo:
                "bg-indigo-100 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400",
              pink: "bg-pink-100 dark:bg-pink-950/30 text-pink-600 dark:text-pink-400",
            };
            return (
              <Card
                key={index}
                className="p-6 card-hover gradient-card shadow-elevated border-2"
              >
                <div
                  className={`p-3 rounded-lg w-fit mb-4 ${
                    colorClasses[feature.color as keyof typeof colorClasses]
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12">
        <Card className="p-12 gradient-card shadow-elevated border-2 border-primary/20 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Start creating tamper-proof, verifiable contracts today. Reduce
            disputes, build trust, and protect your business relationships.
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => onNavigate("create")}
              className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 gradient-primary gap-2"
              size="lg"
            >
              Create Your First Contract
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              onClick={() => onNavigate("dashboard")}
              className="hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
              size="lg"
            >
              Explore Dashboard
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
