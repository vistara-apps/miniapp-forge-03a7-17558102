"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Check, Zap, AlertCircle, CheckCircle2 } from "lucide-react";
import { useWalletClient } from "wagmi";
import { processPayment, checkTransactionStatus } from "../lib/payment";

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPurchase: (credits: number, price: number) => void;
  currentCredits: number;
}

// Recipient address for payments
const RECIPIENT_ADDRESS = "0x03a7ad0d58e4471badaa66a38333c366";

const creditPackages = [
  {
    credits: 5,
    price: 10,
    popular: false,
    description: "Perfect for testing"
  },
  {
    credits: 20,
    price: 30,
    popular: true,
    description: "Best value for builders"
  },
  {
    credits: 50,
    price: 60,
    popular: false,
    description: "For power users"
  }
];

export function PaymentDialog({ open, onOpenChange, onPurchase, currentCredits }: PaymentDialogProps) {
  const [selectedPackage, setSelectedPackage] = useState(creditPackages[1]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'confirming' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  
  // Get wallet client from wagmi
  const { data: walletClient } = useWalletClient();

  const handlePurchase = async () => {
    if (!walletClient) {
      setErrorMessage("Wallet not connected. Please connect your wallet to continue.");
      setPaymentStatus('error');
      return;
    }

    setIsProcessing(true);
    setPaymentStatus('processing');
    setErrorMessage(null);
    
    try {
      // Process payment using x402
      const result = await processPayment(
        walletClient,
        selectedPackage.price,
        RECIPIENT_ADDRESS
      );

      if (!result.success) {
        throw new Error(result.error || "Payment failed");
      }

      // Store transaction hash
      setTransactionHash(result.transactionHash || null);
      setPaymentStatus('confirming');

      // Check transaction confirmation
      if (result.transactionHash) {
        // Poll for transaction confirmation
        let confirmed = false;
        let attempts = 0;
        const maxAttempts = 10;

        while (!confirmed && attempts < maxAttempts) {
          attempts++;
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between checks
          
          const status = await checkTransactionStatus(result.transactionHash);
          
          if (status.confirmed) {
            confirmed = true;
          } else if (status.error) {
            console.warn(`Attempt ${attempts}: ${status.error}`);
          }
        }

        if (confirmed) {
          // Complete the purchase process
          await onPurchase(selectedPackage.credits, selectedPackage.price);
          setPaymentStatus('success');
          
          // Close dialog after 2 seconds on success
          setTimeout(() => {
            onOpenChange(false);
            setPaymentStatus('idle');
          }, 2000);
        } else {
          // Transaction not confirmed after max attempts
          setErrorMessage("Transaction is taking longer than expected. Please check your wallet for status.");
          setPaymentStatus('error');
        }
      }
    } catch (error) {
      console.error("Payment failed:", error);
      setErrorMessage(error instanceof Error ? error.message : "Payment failed. Please try again.");
      setPaymentStatus('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderPaymentStatus = () => {
    switch (paymentStatus) {
      case 'processing':
        return (
          <div className="text-center py-4">
            <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="font-medium">Processing payment...</p>
            <p className="text-sm text-muted-foreground">Please confirm the transaction in your wallet</p>
          </div>
        );
      
      case 'confirming':
        return (
          <div className="text-center py-4">
            <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="font-medium">Confirming transaction...</p>
            <p className="text-sm text-muted-foreground">This may take a few moments</p>
            {transactionHash && (
              <a 
                href={`https://basescan.org/tx/${transactionHash}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-accent hover:underline mt-2 inline-block"
              >
                View on BaseScan
              </a>
            )}
          </div>
        );
      
      case 'success':
        return (
          <div className="text-center py-4 text-success">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4" />
            <p className="font-medium">Payment successful!</p>
            <p className="text-sm">Your credits have been added to your account</p>
          </div>
        );
      
      case 'error':
        return (
          <div className="text-center py-4 text-danger">
            <AlertCircle className="w-12 h-12 mx-auto mb-4" />
            <p className="font-medium">Payment failed</p>
            <p className="text-sm">{errorMessage || "An error occurred during payment"}</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPaymentStatus('idle')}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        );
      
      default:
        return (
          <>
            <div className="space-y-4">
              {creditPackages.map((pkg) => (
                <Card
                  key={pkg.credits}
                  className={`cursor-pointer transition-all duration-150 ${
                    selectedPackage.credits === pkg.credits ? "ring-2 ring-accent" : ""
                  } ${pkg.popular ? "border-accent" : ""}`}
                  onClick={() => setSelectedPackage(pkg)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full border-2 ${
                          selectedPackage.credits === pkg.credits ? "bg-accent border-accent" : "border-border"
                        }`}>
                          {selectedPackage.credits === pkg.credits && (
                            <Check className="w-2 h-2 text-white m-0.5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{pkg.credits} Credits</span>
                            {pkg.popular && (
                              <span className="px-2 py-1 bg-accent text-accent-foreground text-xs rounded-full">
                                Popular
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">{pkg.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">${pkg.price} USDC</div>
                        <div className="text-sm text-muted-foreground">
                          ${(pkg.price / pkg.credits).toFixed(2)} per credit
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="font-medium">Total:</span>
                <span className="text-xl font-bold">${selectedPackage.price} USDC</span>
              </div>
              <Button 
                className="w-full" 
                onClick={handlePurchase}
                disabled={isProcessing || !walletClient}
              >
                {isProcessing ? (
                  "Processing..."
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Purchase {selectedPackage.credits} Credits
                  </>
                )}
              </Button>
              {!walletClient && (
                <p className="text-xs text-danger mt-2 text-center">
                  Please connect your wallet to make a purchase
                </p>
              )}
            </div>

            <div className="text-xs text-muted-foreground text-center">
              Payment will be processed using USDC on Base network
            </div>
          </>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      // Only allow closing if not in processing or confirming state
      if (paymentStatus !== 'processing' && paymentStatus !== 'confirming') {
        onOpenChange(newOpen);
        // Reset state when dialog closes
        if (!newOpen) {
          setPaymentStatus('idle');
          setErrorMessage(null);
          setTransactionHash(null);
        }
      }
    }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Purchase Deployment Credits</DialogTitle>
          <DialogDescription>
            You currently have {currentCredits} credits. Select a package to continue.
          </DialogDescription>
        </DialogHeader>

        {renderPaymentStatus()}
      </DialogContent>
    </Dialog>
  );
}
