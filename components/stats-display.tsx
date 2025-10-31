"use client";

import { useReadContract, useAccount } from "wagmi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract";
import { formatEther } from "@/lib/utils";
import { motion } from "framer-motion";
import { TrendingUp, Users, DollarSign, Lock } from "lucide-react";

export function StatsDisplay() {
  const { address, isConnected } = useAccount();

  const { data: totalDonations } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "getTotalDonations",
    query: {
      refetchInterval: 5000,
    },
  });

  const { data: totalDistributed } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "getTotalDistributed",
    query: {
      refetchInterval: 5000,
    },
  });

  const { data: beneficiaryCount } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "getBeneficiaryCount",
    query: {
      refetchInterval: 5000,
    },
  });

  const { data: myDonation } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "getMyDonation",
    account: address,
    query: {
      enabled: isConnected,
      refetchInterval: 5000,
    },
  });

  const stats = [
    {
      title: "Total Donations",
      value: totalDonations ? `${formatEther(totalDonations as bigint)} ETH` : "0 ETH",
      description: "Aggregate donations received",
      icon: TrendingUp,
      color: "text-green-500",
    },
    {
      title: "Total Distributed",
      value: totalDistributed ? `${formatEther(totalDistributed as bigint)} ETH` : "0 ETH",
      description: "Funds allocated to beneficiaries",
      icon: DollarSign,
      color: "text-blue-500",
    },
    {
      title: "Beneficiaries",
      value: beneficiaryCount ? beneficiaryCount.toString() : "0",
      description: "Active beneficiaries",
      icon: Users,
      color: "text-purple-500",
    },
  ];

  return (
    <div className="space-y-6 w-full">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {isConnected && myDonation && BigInt(myDonation.toString()) > 0n && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="border-primary/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                Your Private Donation
              </CardTitle>
              <CardDescription>
                Only you can see this amount
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {formatEther(myDonation as bigint)} ETH
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Your total anonymous contribution
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

