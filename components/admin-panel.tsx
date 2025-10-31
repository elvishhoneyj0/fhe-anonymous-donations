"use client";

import { useState } from "react";
import { useAccount, useReadContract, useWriteContract } from "wagmi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Shield, UserPlus, Send, Loader2 } from "lucide-react";

export function AdminPanel() {
  const [beneficiaryAddress, setBeneficiaryAddress] = useState("");
  const { address, isConnected } = useAccount();
  const { toast } = useToast();

  const { data: owner } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "owner",
  });

  const { data: campaignActive } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: "campaignActive",
    query: {
      refetchInterval: 5000,
    },
  });

  const { writeContract: addBeneficiary, isPending: isAddingBeneficiary } = useWriteContract();
  const { writeContract: distributeFunds, isPending: isDistributing } = useWriteContract();
  const { writeContract: toggleCampaign, isPending: isToggling } = useWriteContract();

  const isOwner = isConnected && address && owner && address.toLowerCase() === (owner as string).toLowerCase();

  const handleAddBeneficiary = () => {
    if (!beneficiaryAddress || !beneficiaryAddress.startsWith("0x")) {
      toast({
        title: "Invalid Address",
        description: "Please enter a valid Ethereum address",
        variant: "destructive",
      });
      return;
    }

    addBeneficiary(
      {
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: "addBeneficiary",
        args: [beneficiaryAddress as `0x${string}`],
      },
      {
        onSuccess: () => {
          toast({
            title: "Beneficiary Added",
            description: "New beneficiary has been registered",
          });
          setBeneficiaryAddress("");
        },
        onError: (error) => {
          toast({
            title: "Failed to Add Beneficiary",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleDistributeFunds = () => {
    distributeFunds(
      {
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: "distributeFunds",
      },
      {
        onSuccess: () => {
          toast({
            title: "Funds Distributed",
            description: "Funds have been distributed to all beneficiaries",
          });
        },
        onError: (error) => {
          toast({
            title: "Distribution Failed",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleToggleCampaign = () => {
    toggleCampaign(
      {
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: "toggleCampaign",
      },
      {
        onSuccess: () => {
          toast({
            title: "Campaign Status Changed",
            description: `Campaign is now ${campaignActive ? "inactive" : "active"}`,
          });
        },
        onError: (error) => {
          toast({
            title: "Failed to Toggle Campaign",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  if (!isOwner) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto"
    >
      <Card className="border-primary/50 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Admin Panel
          </CardTitle>
          <CardDescription>
            Manage beneficiaries and distribute funds
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Add Beneficiary Section */}
          <div className="space-y-3">
            <h3 className="font-semibold">Add Beneficiary</h3>
            <div className="flex gap-2">
              <Input
                placeholder="0x..."
                value={beneficiaryAddress}
                onChange={(e) => setBeneficiaryAddress(e.target.value)}
                disabled={isAddingBeneficiary}
              />
              <Button
                onClick={handleAddBeneficiary}
                disabled={isAddingBeneficiary}
              >
                {isAddingBeneficiary ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Campaign Controls */}
          <div className="flex gap-4">
            <Button
              onClick={handleDistributeFunds}
              disabled={isDistributing}
              variant="default"
              size="lg"
            >
              {isDistributing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Distributing...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Distribute Funds
                </>
              )}
            </Button>

            <Button
              onClick={handleToggleCampaign}
              disabled={isToggling}
              variant="outline"
              size="lg"
            >
              {isToggling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Toggling...
                </>
              ) : (
                <>
                  {campaignActive ? "Pause Campaign" : "Activate Campaign"}
                </>
              )}
            </Button>
          </div>

          {/* Campaign Status */}
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Campaign Status:{" "}
              <span className={campaignActive ? "text-green-500 font-semibold" : "text-red-500 font-semibold"}>
                {campaignActive ? "Active" : "Inactive"}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

