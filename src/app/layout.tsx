import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Web3Provider from "@/components/providers/web3-provider";
import { WalletProvider } from "@/contexts/wallet-context";
import { ContractsProvider } from "@/contexts/contracts-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ledger",
  description: "Manage smart contracts, milestones, and verifications with trust",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Web3Provider>
          <WalletProvider>
            <ContractsProvider>{children}</ContractsProvider>
          </WalletProvider>
        </Web3Provider>
      </body>
    </html>
  );
}
