"use client";

import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Heart, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

export function DonationForm() {
  const [amount, setAmount] = useState("");
  const [mounted, setMounted] = useState(false);
  const { isConnected } = useAccount();
  const { toast } = useToast();
  
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isSuccess && hash) {
      setAmount("");
      toast({
        title: "Donation Successful! 🎉",
        description: "Thank you for your anonymous donation",
      });
    }
  }, [isSuccess, hash, toast]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Transaction Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleDonate = async () => {
    if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "") {
      toast({
        title: "Contract Not Configured",
        description: "Please add NEXT_PUBLIC_CONTRACT_ADDRESS to your .env file",
        variant: "destructive",
      });
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid donation amount",
        variant: "destructive",
      });
      return;
    }

    if (!isConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return;
    }

    try {
      writeContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: "donate",
        value: parseEther(amount),
      });
      
      toast({
        title: "Transaction Submitted",
        description: "Your donation is being processed...",
      });
    } catch (error: unknown) {
      console.error("Donation error:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            Make an Anonymous Donation
          </CardTitle>
          <CardDescription>
            Your donation amount is encrypted and kept private using FHE technology
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Contract Status */}
          {CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "" ? (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-4 w-4" />
                <div>
                  <p className="font-medium">Contract Connected</p>
                  <p className="text-xs opacity-70">
                    {CONTRACT_ADDRESS.slice(0, 6)}...{CONTRACT_ADDRESS.slice(-4)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              <div className="flex items-center gap-2 text-sm text-yellow-700 dark:text-yellow-400">
                <AlertCircle className="h-4 w-4" />
                <div>
                  <p className="font-medium">Contract Not Configured</p>
                  <p className="text-xs">Add NEXT_PUBLIC_CONTRACT_ADDRESS to .env</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="amount" className="text-sm font-medium">
              Amount (ETH)
            </label>
            <Input
              id="amount"
              type="number"
              step="0.0000001"
              placeholder="0.0000001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={!mounted || !isConnected || isPending || isConfirming || !CONTRACT_ADDRESS}
            />
            <p className="text-xs text-muted-foreground">
              Minimum donation: 0.0000001 ETH
            </p>
          </div>
          
          <Button
            onClick={handleDonate}
            className="w-full"
            size="lg"
            disabled={!mounted || !isConnected || isPending || isConfirming || !CONTRACT_ADDRESS}
          >
            {isPending || isConfirming ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isPending ? "Confirming..." : "Processing..."}
              </>
            ) : (
              <>
                <Heart className="mr-2 h-4 w-4" />
                Donate {amount ? `${amount} ETH` : ""}
              </>
            )}
          </Button>

          {!isConnected && (
            <p className="text-sm text-muted-foreground text-center">
              Connect your wallet to make a donation
            </p>
          )}

          {/* Transaction Hash */}
          {hash && (
            <div className="p-3 rounded-lg bg-muted/50 text-xs">
              <p className="font-medium mb-1">Transaction Hash:</p>
              <a 
                href={`https://sepolia.etherscan.io/tx/${hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline break-all"
              >
                {hash}
              </a>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
