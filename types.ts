
export interface User {
  id: string;
  name: string;
  vpa: string; // Virtual Payment Address
}

export interface Wallet {
  balance: number;
}

export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  SYNCED = 'SYNCED',
  FAILED = 'FAILED',
}

export interface Transaction {
  id: string;
  timestamp: number;
  type: TransactionType;
  amount: number;
  fromVpa: string;
  toVpa: string;
  description: string;
  status: TransactionStatus;
}

export interface PaymentRequest {
  amount: number;
  recipientVpa: string;
  transactionId: string;
}
