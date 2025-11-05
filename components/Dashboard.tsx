
import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../App';
import TransactionModal from './TransactionModal';
import AnalyticsChart from './AnalyticsChart';
import { Transaction, TransactionStatus, TransactionType } from '../types';
import { ArrowDownLeftIcon, ArrowUpRightIcon, QrCodeIcon, CheckCircleIcon, ClockIcon, SyncIcon } from './icons';

const Dashboard: React.FC = () => {
  const context = useContext(AppContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'send' | 'request'>('send');
  const [isSyncing, setIsSyncing] = useState(false);
  const [justSynced, setJustSynced] = useState(false);

  useEffect(() => {
    if (justSynced) {
      const timer = setTimeout(() => setJustSynced(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [justSynced]);

  if (!context) return null;

  const { user, balance, transactions, syncTransactions, activePaymentRequest, addTransaction, setActivePaymentRequest } = context;

  const openModal = (mode: 'send' | 'request') => {
    setModalMode(mode);
    setIsModalOpen(true);
  };
  
  const handlePayRequest = () => {
      if(!activePaymentRequest || !user) return;
      
      addTransaction({
          type: TransactionType.DEBIT,
          amount: activePaymentRequest.amount,
          fromVpa: user.vpa,
          toVpa: activePaymentRequest.recipientVpa,
          description: `Paid to ${activePaymentRequest.recipientVpa}`
      });
      alert(`Payment of ${activePaymentRequest.amount} e₹ successful!`);
      setActivePaymentRequest(null);
  }

  const handleSync = async () => {
    setIsSyncing(true);
    await syncTransactions();
    setIsSyncing(false);
    setJustSynced(true);
  };

  const pendingTxCount = transactions.filter(tx => tx.status === TransactionStatus.PENDING).length;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back,</p>
          <p className="text-xl font-semibold text-slate-700 dark:text-slate-200">{user?.name}</p>
          <p className="text-xs text-blue-500 dark:text-blue-400 font-mono">{user?.vpa}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500 dark:text-slate-400">e₹ Wallet Balance</p>
          <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
            ₹ {balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button onClick={() => openModal('send')} className="p-4 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition-all transform hover:scale-105 flex items-center justify-center space-x-3">
            <ArrowUpRightIcon />
            <span className="font-bold text-lg">Send e₹</span>
        </button>
        <button onClick={() => openModal('request')} className="p-4 bg-green-500 text-white rounded-xl shadow-md hover:bg-green-600 transition-all transform hover:scale-105 flex items-center justify-center space-x-3">
            <ArrowDownLeftIcon />
            <span className="font-bold text-lg">Request e₹</span>
        </button>
        <button onClick={handleSync} disabled={isSyncing || pendingTxCount === 0} className="p-4 bg-slate-700 text-white rounded-xl shadow-md hover:bg-slate-800 transition-all transform hover:scale-105 flex items-center justify-center space-x-3 disabled:bg-slate-500 disabled:cursor-not-allowed disabled:transform-none">
            {isSyncing ? <SyncIcon className="animate-spin" /> : (justSynced ? <CheckCircleIcon /> : <SyncIcon />)}
            <span className="font-bold text-lg">{isSyncing ? 'Syncing...' : (justSynced ? 'Synced!' : `Sync Ledger (${pendingTxCount})`)}</span>
        </button>
      </div>

      {activePaymentRequest && (
         <div className="bg-yellow-100 dark:bg-yellow-900 border-l-4 border-yellow-500 text-yellow-800 dark:text-yellow-200 p-4 rounded-r-lg shadow-md" role="alert">
            <div className="flex justify-between items-center">
                <div>
                    <p className="font-bold">Incoming Payment Request</p>
                    <p>Pay {activePaymentRequest.amount} e₹ to {activePaymentRequest.recipientVpa}?</p>
                </div>
                <button onClick={handlePayRequest} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg transition">
                    Pay Now
                </button>
            </div>
        </div>
      )}


      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold mb-4">Transaction History</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {transactions.length > 0 ? transactions.map(tx => (
              <TransactionItem key={tx.id} transaction={tx} currentUserVpa={user?.vpa || ''}/>
            )) : (
              <p className="text-slate-500 dark:text-slate-400 text-center py-8">No transactions yet.</p>
            )}
          </div>
        </div>
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg">
          <AnalyticsChart />
        </div>
      </div>
      
      <TransactionModal isOpen={isModalOpen} setIsOpen={setIsModalOpen} mode={modalMode} />
    </div>
  );
};

const TransactionItem: React.FC<{transaction: Transaction, currentUserVpa: string}> = ({ transaction, currentUserVpa }) => {
    const isDebit = transaction.type === TransactionType.DEBIT && transaction.fromVpa === currentUserVpa;

    return (
        <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
            <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-full ${isDebit ? 'bg-red-100 dark:bg-red-900/50' : 'bg-green-100 dark:bg-green-900/50'}`}>
                    {isDebit ? <ArrowUpRightIcon className="text-red-500" /> : <ArrowDownLeftIcon className="text-green-500"/>}
                </div>
                <div>
                    <p className="font-semibold">{transaction.description}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(transaction.timestamp).toLocaleString()}</p>
                </div>
            </div>
            <div className="text-right">
                <p className={`font-bold ${isDebit ? 'text-red-500' : 'text-green-500'}`}>
                    {isDebit ? '-' : '+'} ₹{transaction.amount.toFixed(2)}
                </p>
                <div className={`flex items-center justify-end space-x-1 text-xs font-semibold ${transaction.status === TransactionStatus.SYNCED ? 'text-green-500' : 'text-yellow-500'}`}>
                    {transaction.status === TransactionStatus.SYNCED ? <CheckCircleIcon className="w-3 h-3" /> : <ClockIcon className="w-3 h-3" />}
                    <span>{transaction.status}</span>
                </div>
            </div>
        </div>
    );
}


export default Dashboard;
