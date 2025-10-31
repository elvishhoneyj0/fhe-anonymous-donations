"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Trophy, Medal, Award, Users, TrendingUp, Eye, RefreshCw, Loader2 } from "lucide-react";
import { useAccount, useReadContract, usePublicClient, useBlockNumber } from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract";
import { formatEther, parseAbiItem } from "viem";

interface DonorData {
  address: string;
  amount: bigint;
  rank: number;
  isCurrentUser: boolean;
}

export function Leaderboard() {
  const [mounted, setMounted] = useState(false);
  const { address } = useAccount();
  const [donors, setDonors] = useState<DonorData[]>([]);
  const [loading, setLoading] = useState(true);
  const publicClient = usePublicClient();
  const { data: blockNumber } = useBlockNumber({ watch: true });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get contract data with auto-refetch
  const { data: totalDonations, refetch: refetchTotal } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "getTotalDonations",
    query: {
      enabled: !!CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "",
    },
  });

  const { data: beneficiaryCount, refetch: refetchBeneficiaries } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "getBeneficiaryCount",
    query: {
      enabled: !!CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "",
    },
  });

  const { data: campaignActive } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "campaignActive",
    query: {
      enabled: !!CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "",
    },
  });

  const { data: minDonation } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "minDonation",
    query: {
      enabled: !!CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "",
    },
  });

  // Get current user's donation
  const { data: myDonation, refetch: refetchMyDonation } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "getMyDonation",
    query: {
      enabled: !!address && !!CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "",
    },
  });

  // Fetch donor data from blockchain
  useEffect(() => {
    const fetchDonorData = async () => {
      if (!mounted || !CONTRACT_ADDRESS || CONTRACT_ADDRESS === "" || !publicClient) {
        setLoading(false);
        return;
      }

      setLoading(true);
      
      try {
        const donorMap = new Map<string, bigint>();

        // Method 1: Try to fetch from events first
        try {
          const logs = await publicClient.getLogs({
            address: CONTRACT_ADDRESS as `0x${string}`,
            event: parseAbiItem('event DonationReceived(address indexed donor, uint256 timestamp)'),
            fromBlock: 0n,
            toBlock: 'latest',
          });

          console.log(`Found ${logs.length} donation events`);

          // Get unique donor addresses
          const uniqueDonors = new Set<string>();
          logs.forEach((log) => {
            if (log.args?.donor) {
              uniqueDonors.add(log.args.donor as string);
            }
          });

          console.log(`Found ${uniqueDonors.size} unique donors from events`);

          // Fetch amount for each donor using donorAmounts mapping
          for (const donorAddr of uniqueDonors) {
            try {
              const amount = await publicClient.readContract({
                address: CONTRACT_ADDRESS as `0x${string}`,
                abi: CONTRACT_ABI,
                functionName: 'donorAmounts',
                args: [donorAddr as `0x${string}`],
              }) as bigint;

              if (amount && amount > 0n) {
                donorMap.set(donorAddr.toLowerCase(), amount);
                console.log(`Donor ${donorAddr}: ${formatEther(amount)} ETH`);
              }
            } catch (error) {
              console.error(`Error reading amount for ${donorAddr}:`, error);
            }
          }
        } catch (error) {
          console.error("Error fetching events:", error);
        }

        // Method 2: If no events found, try to get current user's donation directly
        if (donorMap.size === 0 && address) {
          try {
            const myAmount = await publicClient.readContract({
              address: CONTRACT_ADDRESS as `0x${string}`,
              abi: CONTRACT_ABI,
              functionName: 'donorAmounts',
              args: [address as `0x${string}`],
            }) as bigint;

            if (myAmount && myAmount > 0n) {
              donorMap.set(address.toLowerCase(), myAmount);
              console.log(`Current user donation: ${formatEther(myAmount)} ETH`);
            }
          } catch (error) {
            console.error("Error reading current user amount:", error);
          }
        }

        // Method 3: Add current user if they have donations (from useReadContract)
        if (address && myDonation && myDonation > 0n) {
          donorMap.set(address.toLowerCase(), myDonation as bigint);
          console.log(`Current user from hook: ${formatEther(myDonation as bigint)} ETH`);
        }

        // Convert to array
        const donorArray: DonorData[] = Array.from(donorMap.entries()).map(([addr, amount]) => ({
          address: addr.toLowerCase() === address?.toLowerCase() 
            ? "You" 
            : `${addr.slice(0, 6)}...${addr.slice(-4)}`,
          amount,
          rank: 0,
          isCurrentUser: addr.toLowerCase() === address?.toLowerCase(),
        }));

        // Sort by amount (highest first)
        donorArray.sort((a, b) => Number(b.amount - a.amount));
        
        // Assign ranks
        donorArray.forEach((donor, index) => {
          donor.rank = index + 1;
        });

        console.log(`Total donors in leaderboard: ${donorArray.length}`);
        setDonors(donorArray);
      } catch (error) {
        console.error("Error in fetchDonorData:", error);
        setDonors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDonorData();
  }, [address, myDonation, mounted, publicClient, blockNumber, CONTRACT_ADDRESS]);

  const handleRefresh = async () => {
    setLoading(true);
    await refetchTotal();
    await refetchBeneficiaries();
    await refetchMyDonation();
    // Trigger re-fetch by updating the component
    setTimeout(() => setLoading(false), 500);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600";
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-500";
      case 3:
        return "bg-gradient-to-r from-amber-500 to-amber-700";
      default:
        return "bg-muted";
    }
  };

  if (!mounted) {
    return null;
  }

  if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Donation Leaderboard
          </CardTitle>
          <CardDescription>Contract not configured</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>Please add NEXT_PUBLIC_CONTRACT_ADDRESS to your .env file</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Donation Leaderboard
            </CardTitle>
            <CardDescription>
              Real-time data from Sepolia blockchain
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 p-3 rounded-lg bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/20"
          >
            <TrendingUp className="h-4 w-4 text-green-500" />
            <div>
              <p className="text-sm font-medium">Total Raised</p>
              <p className="text-lg font-bold">
                {totalDonations ? formatEther(totalDonations as bigint) : "0"} ETH
              </p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-2 p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20"
          >
            <Users className="h-4 w-4 text-blue-500" />
            <div>
              <p className="text-sm font-medium">Beneficiaries</p>
              <p className="text-lg font-bold">{beneficiaryCount?.toString() || "0"}</p>
            </div>
          </motion.div>
        </div>

        {/* Campaign Status */}
        <div className="mb-6 p-3 rounded-lg bg-muted/30 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Campaign Status</p>
              <p className="text-sm text-muted-foreground">
                {campaignActive ? "Accepting donations" : "Not accepting donations"}
              </p>
            </div>
            <Badge variant={campaignActive ? "default" : "secondary"}>
              {campaignActive ? "🟢 Active" : "🔴 Inactive"}
            </Badge>
          </div>
          {minDonation && (
            <p className="text-xs text-muted-foreground mt-2">
              Minimum: <strong>{formatEther(minDonation as bigint)} ETH</strong>
            </p>
          )}
        </div>

        {/* Donor Count */}
        {!loading && donors.length > 0 && (
          <div className="mb-4 flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              📊 {donors.length} donor{donors.length !== 1 ? 's' : ''} on-chain
            </p>
            <p className="text-xs text-muted-foreground">
              Block: {blockNumber?.toString() || "..."}
            </p>
          </div>
        )}

        {/* Leaderboard */}
        <div className="space-y-2">
          {loading ? (
            // Loading skeleton
            [...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted animate-pulse">
                <div className="w-10 h-10 rounded-full bg-muted-foreground/20" />
                <div className="flex-1">
                  <div className="h-4 bg-muted-foreground/20 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted-foreground/20 rounded w-1/2" />
                </div>
                <div className="h-4 bg-muted-foreground/20 rounded w-20" />
              </div>
            ))
          ) : donors.length > 0 ? (
            donors.map((donor, index) => (
              <motion.div
                key={donor.address + index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-3 p-4 rounded-lg transition-all hover:shadow-lg ${
                  donor.isCurrentUser 
                    ? "bg-gradient-to-r from-primary/20 to-primary/10 border-2 border-primary/40 shadow-md" 
                    : "bg-muted/40 hover:bg-muted/60 border border-muted-foreground/10"
                }`}
              >
                {/* Rank Badge */}
                <div className={`flex items-center justify-center w-12 h-12 rounded-full shadow-sm ${getRankColor(donor.rank)}`}>
                  {getRankIcon(donor.rank)}
                </div>

                {/* Donor Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-base truncate">
                      {donor.address}
                    </p>
                    {donor.isCurrentUser && (
                      <Badge variant="default" className="text-xs shrink-0">
                        ⭐ You
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {donor.isCurrentUser ? "Your total contribution" : "Anonymous contributor"}
                  </p>
                </div>

                {/* Amount */}
                <div className="text-right">
                  <p className="font-bold text-lg">{formatEther(donor.amount)}</p>
                  <p className="text-xs text-muted-foreground">ETH</p>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12 text-muted-foreground"
            >
              <Trophy className="h-20 w-20 mx-auto mb-4 opacity-20" />
              <p className="text-xl font-medium mb-2">No donations yet</p>
              <p className="text-sm">Be the first to donate and top the leaderboard!</p>
              <p className="text-xs mt-4 text-muted-foreground/50">
                Make a donation to appear here
              </p>
            </motion.div>
          )}
        </div>

        {/* Privacy & Info Section */}
        <div className="mt-6 space-y-3">
          {/* Privacy Notice */}
          <div className="p-4 rounded-lg bg-gradient-to-br from-purple-500/5 to-blue-500/5 border border-purple-500/20">
            <div className="flex items-start gap-3 text-sm">
              <Eye className="h-5 w-5 text-purple-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-purple-700 dark:text-purple-400 mb-1">
                  🔐 Mock Contract Data
                </p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  This is a mock contract for demonstration. Donations are fetched from blockchain events 
                  and donor amounts are read from the donorAmounts mapping. Your donation is highlighted automatically.
                </p>
              </div>
            </div>
          </div>

          {/* Blockchain Info */}
          <div className="p-3 rounded-lg bg-muted/20 border border-muted-foreground/10 text-xs text-muted-foreground">
            <p className="font-medium mb-2">📡 Mock Contract Data Source</p>
            <div className="space-y-1">
              <p>Contract: <code className="text-xs bg-muted px-1 py-0.5 rounded">{CONTRACT_ADDRESS.slice(0, 10)}...{CONTRACT_ADDRESS.slice(-8)}</code></p>
              <p>Network: Sepolia Testnet</p>
              <p>Events: DonationReceived (indexed by donor address)</p>
              <p>Storage: donorAmounts mapping (public for demo)</p>
              <p>Current Block: {blockNumber?.toString() || "Loading..."}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
