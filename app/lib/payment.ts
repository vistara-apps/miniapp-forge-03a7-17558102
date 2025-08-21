import { WalletClient } from 'wagmi';
import { createX402Client } from 'x402-axios';
import { parseUnits } from 'viem';

// USDC contract address on Base
const USDC_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';

// x402 API endpoint
const X402_API_URL = 'https://api.x402.org';

export interface PaymentResult {
  success: boolean;
  transactionHash?: string;
  error?: string;
}

export async function processPayment(
  walletClient: WalletClient,
  amount: number,
  recipientAddress: string
): Promise<PaymentResult> {
  try {
    // Create x402 client
    const x402Client = createX402Client({
      baseURL: X402_API_URL,
    });

    // Convert amount to proper units (USDC has 6 decimals)
    const amountInUnits = parseUnits(amount.toString(), 6);

    // Get the account address from wallet client
    const [account] = await walletClient.getAddresses();
    
    if (!account) {
      return {
        success: false,
        error: 'No account found in wallet client',
      };
    }

    // Prepare the payment transaction
    const { data: paymentData } = await x402Client.post('/payments', {
      token: USDC_ADDRESS,
      amount: amountInUnits.toString(),
      from: account,
      to: recipientAddress,
    });

    // Sign and send the transaction
    const hash = await walletClient.sendTransaction({
      account,
      to: paymentData.to as `0x${string}`,
      data: paymentData.data as `0x${string}`,
    });

    return {
      success: true,
      transactionHash: hash,
    };
  } catch (error) {
    console.error('Payment processing error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown payment error',
    };
  }
}

export async function checkTransactionStatus(
  transactionHash: string
): Promise<{ confirmed: boolean; error?: string }> {
  try {
    // Create x402 client
    const x402Client = createX402Client({
      baseURL: X402_API_URL,
    });

    // Check transaction status
    const { data: statusData } = await x402Client.get(`/transactions/${transactionHash}`);

    return {
      confirmed: statusData.status === 'confirmed',
    };
  } catch (error) {
    console.error('Transaction status check error:', error);
    return {
      confirmed: false,
      error: error instanceof Error ? error.message : 'Unknown error checking transaction',
    };
  }
}

