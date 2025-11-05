
import React, { useState, createContext, useCallback } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import { User, Transaction, TransactionStatus, TransactionType, PaymentRequest } from './types';

import PrivacyConsent from './components/PrivacyConsent';
import Dashboard from './components/Dashboard';
import AdminView from './components/AdminView';
import Header from './components/Header';

type View = 'consent' | 'user' | 'admin';

interface AppContextType {
  user: User | null;
  balance: number;
  transactions: Transaction[];
  allTransactions: Transaction[];
  view: View;
  activePaymentRequest: PaymentRequest | null;
  setView: (view: View) => void;
  handleConsent: () => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp' | 'status'>) => void;
  syncTransactions: () => Promise<void>;
  issueFunds: (amount: number, targetVpa: string) => void;
  reconcileTransactions: () => void;
  setActivePaymentRequest: (request: PaymentRequest | null) => void;
}

export const AppContext = createContext<AppContextType | null>(null);

const App: React.FC = () => {
  const [user, setUser] = useLocalStorage<User | null>('er-user', null);
  const [balance, setBalance] = useLocalStorage<number>('er-balance', 0);
  const [allTransactions, setAllTransactions] = useLocalStorage<Transaction[]>('er-all-transactions', []);
  const [view, setView] = useState<View>(user ? 'user' : 'consent');
  const [activePaymentRequest, setActivePaymentRequest] = useState<PaymentRequest | null>(null);

  const handleConsent = () => {
    const newUser: User = {
      id: `user_${Date.now()}`,
      name: 'Ravi Kumar',
      vpa: 'ravi.k@erupi',
    };
    setUser(newUser);
    setBalance(5000);
    setAllTransactions([]);
    setView('user');
  };

  const addTransaction = useCallback((tx: Omit<Transaction, 'id' | 'timestamp' | 'status'>) => {
    const newTransaction: Transaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      timestamp: Date.now(),
      status: TransactionStatus.PENDING,
    };

    setAllTransactions(prev => [newTransaction, ...prev]);

    if (tx.type === TransactionType.DEBIT && tx.fromVpa === user?.vpa) {
      setBalance(prev => prev - tx.amount);
    } else if (tx.type === TransactionType.CREDIT && tx.toVpa === user?.vpa) {
      setBalance(prev => prev + tx.amount);
    }
  }, [user, setAllTransactions, setBalance]);

  const syncTransactions = async (): Promise<void> => {
    return new Promise(resolve => {
      setTimeout(() => {
        setAllTransactions(prev =>
          prev.map(tx =>
            tx.status === TransactionStatus.PENDING ? { ...tx, status: TransactionStatus.SYNCED } : tx
          )
        );
        resolve();
      }, 1500);
    });
  };

  const issueFunds = (amount: number, targetVpa: string) => {
    const issueTx: Transaction = {
      id: `issue_${Date.now()}`,
      timestamp: Date.now(),
      type: TransactionType.CREDIT,
      amount: amount,
      fromVpa: 'bank.admin@erupi',
      toVpa: targetVpa,
      description: 'Funds Issued by Admin',
      status: TransactionStatus.SYNCED,
    };
    setAllTransactions(prev => [issueTx, ...prev]);
    if (targetVpa === user?.vpa) {
        setBalance(prev => prev + amount);
    }
  };
    
  const reconcileTransactions = () => {
    setAllTransactions(prev =>
      prev.map(tx =>
        tx.status === TransactionStatus.PENDING ? { ...tx, status: TransactionStatus.SYNCED } : tx
      )
    );
  };

  const contextValue: AppContextType = {
    user,
    balance,
    transactions: allTransactions.filter(tx => tx.fromVpa === user?.vpa || tx.toVpa === user?.vpa),
    allTransactions,
    view,
    activePaymentRequest,
    setView,
    handleConsent,
    addTransaction,
    syncTransactions,
    issueFunds,
    reconcileTransactions,
    setActivePaymentRequest,
  };

  const renderView = () => {
    switch (view) {
      case 'consent':
        return <PrivacyConsent />;
      case 'user':
        return <Dashboard />;
      case 'admin':
        return <AdminView />;
      default:
        return <PrivacyConsent />;
    }
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200">
        <div className="max-w-4xl mx-auto p-4">
          <Header />
          <main className="mt-6">{renderView()}</main>
        </div>
      </div>
    </AppContext.Provider>
  );
};

export default App;
