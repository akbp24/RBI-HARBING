
import React, { useContext } from 'react';
import { AppContext } from '../App';

const PrivacyConsent: React.FC = () => {
  const context = useContext(AppContext);

  if (!context) return null;
  
  const { handleConsent } = context;

  return (
    <div className="flex flex-col items-center justify-center h-[80vh]">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-lg max-w-md text-center">
        <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-4">Welcome to e₹-Connect</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          This is a prototype simulating offline Digital Rupee transactions. By continuing, you agree to the simulated collection and storage of transaction data locally on your device for demonstration purposes.
        </p>
        <div className="space-y-4">
            <h3 className="font-semibold text-lg">Key Features:</h3>
            <ul className="text-left list-disc list-inside text-slate-500 dark:text-slate-400">
                <li>Create a secure, mock KYC-linked profile.</li>
                <li>Simulate offline peer-to-peer transfers.</li>
                <li>Track your balance and transaction history.</li>
                <li>Sync your local ledger when reconnected.</li>
            </ul>
        </div>
        <button
          onClick={handleConsent}
          className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300"
        >
          Agree & Create My e₹ Wallet
        </button>
      </div>
    </div>
  );
};

export default PrivacyConsent;
