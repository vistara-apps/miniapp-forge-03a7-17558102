
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Check, Zap } from "lucide-react";

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPurchase: (credits: number, price: number) => void;
  currentCredits: number;
}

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

  const handlePurchase = async () => {
    setIsProcessing(true);
    try {
      await onPurchase(selectedPackage.credits, selectedPackage.price);
      onOpenChange(false);
    } catch (error) {
      console.error("Payment failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Purchase Deployment Credits</DialogTitle>
          <DialogDescription>
            You currently have {currentCredits} credits. Select a package to continue.
          </DialogDescription>
        </DialogHeader>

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
            disabled={isProcessing}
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
        </div>

        <div className="text-xs text-muted-foreground text-center">
          Payment will be processed using USDC on Base network
        </div>
      </DialogContent>
    </Dialog>
  );
}
