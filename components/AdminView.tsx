
import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { Transaction, TransactionStatus, TransactionType } from '../types';
import { CheckCircleIcon, ClockIcon } from './icons';

const AdminView: React.FC = () => {
  const context = useContext(AppContext);
  const [issueAmount, setIssueAmount] = useState('');
  const [targetVpa, setTargetVpa] = useState('ravi.k@erupi');

  if (!context) return null;

  const { allTransactions, issueFunds, reconcileTransactions } = context;

  const handleIssueFunds = () => {
    const amount = parseFloat(issueAmount);
    if (!isNaN(amount) && amount > 0 && targetVpa) {
      issueFunds(amount, targetVpa);
      setIssueAmount('');
      alert(`Successfully issued ${amount} e₹ to ${targetVpa}`);
    } else {
        alert("Please enter a valid amount and VPA.");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-200">Admin / Bank Node</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold mb-4">Issue Digital Rupee (e₹)</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="targetVpa" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Target VPA</label>
              <input 
                type="text" 
                id="targetVpa" 
                value={targetVpa}
                onChange={(e) => setTargetVpa(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="issueAmount" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Amount to Issue</label>
              <input 
                type="number" 
                id="issueAmount" 
                value={issueAmount}
                onChange={(e) => setIssueAmount(e.target.value)}
                placeholder="e.g., 10000" 
                className="mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button onClick={handleIssueFunds} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
              Issue Funds
            </button>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold mb-2">Reconciliation</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-4">Verify and sync all pending offline transactions from the network.</p>
          </div>
          <button onClick={reconcileTransactions} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg">
            Reconcile All Pending Transactions
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg">
        <h2 className="text-xl font-bold mb-4">Master Transaction Ledger</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
              <tr>
                <th scope="col" className="px-6 py-3">Timestamp</th>
                <th scope="col" className="px-6 py-3">From VPA</th>
                <th scope="col" className="px-6 py-3">To VPA</th>
                <th scope="col" className="px-6 py-3">Amount</th>
                <th scope="col" className="px-6 py-3">Type</th>
                <th scope="col" className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {allTransactions.map(tx => (
                <tr key={tx.id} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600/50">
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">{new Date(tx.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4 font-mono text-xs">{tx.fromVpa}</td>
                  <td className="px-6 py-4 font-mono text-xs">{tx.toVpa}</td>
                  <td className={`px-6 py-4 font-bold ${tx.type === TransactionType.DEBIT ? 'text-red-500' : 'text-green-500'}`}>₹{tx.amount.toFixed(2)}</td>
                  <td className="px-6 py-4">{tx.type}</td>
                  <td className="px-6 py-4">
                    <span className={`flex items-center space-x-1 px-2 py-1 text-xs font-semibold rounded-full ${tx.status === TransactionStatus.SYNCED ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'}`}>
                      {tx.status === TransactionStatus.SYNCED ? <CheckCircleIcon className="w-3 h-3"/> : <ClockIcon className="w-3 h-3"/>}
                      <span>{tx.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {allTransactions.length === 0 && <p className="text-center py-4">No transactions in the ledger.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminView;
