"use client";

import { WalletButton } from "@/components/wallet-button";
import { DonationForm } from "@/components/donation-form";
import { StatsDisplay } from "@/components/stats-display";
import { AdminPanel } from "@/components/admin-panel";
import { Leaderboard } from "@/components/leaderboard";
import { motion } from "framer-motion";
import { Shield, Lock, Eye, Globe } from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Lock,
      title: "Fully Encrypted",
      description: "Donations are encrypted using Fully Homomorphic Encryption",
    },
    {
      icon: Shield,
      title: "Complete Privacy",
      description: "Your identity and donation amount remain anonymous",
    },
    {
      icon: Eye,
      title: "Transparent Aggregates",
      description: "View total statistics without revealing individual donations",
    },
    {
      icon: Globe,
      title: "On-Chain Trust",
      description: "All transactions are verifiable on the blockchain",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-background/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2"
          >
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <Lock className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                FHE Donations
              </h1>
              <p className="text-xs text-muted-foreground">Privacy-Preserving Charity</p>
            </div>
          </motion.div>
          
          <WalletButton />
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
              Anonymous Donations
            </h2>
            <h3 className="text-3xl md:text-5xl font-bold mt-2 text-muted-foreground">
              Powered by FHE
            </h3>
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Donate to charitable causes while keeping your identity and donation amounts completely private using{" "}
            <span className="text-primary font-semibold">Fully Homomorphic Encryption</span> on the blockchain.
          </motion.p>
        </div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
              className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all hover:scale-105"
            >
              <feature.icon className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-8">
        <StatsDisplay />
      </section>

      {/* Leaderboard Section */}
      <section className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <Leaderboard />
        </motion.div>
      </section>

      {/* Donation Form Section */}
      <section className="container mx-auto px-4 py-16 flex justify-center">
        <DonationForm />
      </section>

      {/* Admin Panel Section */}
      <section className="container mx-auto px-4 py-8">
        <AdminPanel />
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-16 mb-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="space-y-6">
            {[
              {
                step: "1",
                title: "Connect Your Wallet",
                description: "Connect your Ethereum wallet to the Sepolia testnet.",
              },
              {
                step: "2",
                title: "Make an Encrypted Donation",
                description: "Your donation amount is encrypted before being sent on-chain, ensuring complete privacy.",
              },
              {
                step: "3",
                title: "Homomorphic Computation",
                description: "The smart contract aggregates donations without decrypting individual amounts.",
              },
              {
                step: "4",
                title: "Transparent Distribution",
                description: "Funds are distributed to beneficiaries while maintaining donor anonymity.",
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Built with Zama FHE • Sepolia Testnet</p>
          <p className="mt-2">Privacy-Preserving Donations on Blockchain</p>
        </div>
      </footer>
    </div>
  );
}

