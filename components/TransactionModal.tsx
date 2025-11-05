
import React, { useState, useContext } from 'react';
import QRCode from 'qrcode.react';
import { AppContext } from '../App';
import { TransactionType } from '../types';
import { XMarkIcon } from './icons';

interface TransactionModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  mode: 'send' | 'request';
}

const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, setIsOpen, mode }) => {
  const context = useContext(AppContext);
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('merchant@erupi');
  const [qrValue, setQrValue] = useState<string | null>(null);

  if (!isOpen || !context) return null;

  const { user, addTransaction, setActivePaymentRequest } = context;

  const handleSend = () => {
    if (!user || !amount || !recipient) return;
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }
    
    addTransaction({
        type: TransactionType.DEBIT,
        amount: numericAmount,
        fromVpa: user.vpa,
        toVpa: recipient,
        description: `Paid to ${recipient}`
    });

    setAmount('');
    setRecipient('merchant@erupi');
    setIsOpen(false);
  };

  const handleRequest = () => {
    if (!user || !amount) return;
    const numericAmount = parseFloat(amount);
     if (isNaN(numericAmount) || numericAmount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }
    const transactionId = `req_${Date.now()}`;
    const paymentRequest = {
        amount: numericAmount,
        recipientVpa: user.vpa,
        transactionId
    };
    setQrValue(JSON.stringify(paymentRequest));
    setActivePaymentRequest(paymentRequest);
  };
  
  const closeModal = () => {
      setAmount('');
      setQrValue(null);
      setIsOpen(false);
  }

  const renderContent = () => {
    if (qrValue) {
      return (
        <div className="flex flex-col items-center">
          <h3 className="text-xl font-bold mb-2">Scan to Pay</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-4">Show this QR code to the sender.</p>
          <div className="p-4 bg-white rounded-lg">
             <QRCode value={qrValue} size={256} />
          </div>
          <p className="font-bold text-2xl mt-4">Amount: ₹{parseFloat(amount).toFixed(2)}</p>
          <p className="text-sm text-slate-500">to {user?.vpa}</p>
          <button onClick={closeModal} className="mt-6 bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg w-full">Done</button>
        </div>
      );
    }

    if (mode === 'request') {
      return (
        <>
          <h3 className="text-2xl font-bold mb-6">Request e₹</h3>
          <div className="mb-4">
            <label htmlFor="amount-req" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Amount</label>
            <input type="number" id="amount-req" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="mt-1 block w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <button onClick={handleRequest} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105">Generate QR Code</button>
        </>
      );
    }
    
    // Send Mode (Simulated)
    return (
       <>
          <h3 className="text-2xl font-bold mb-6">Send e₹ (Offline Pay)</h3>
          <div className="mb-4">
            <label htmlFor="recipient" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Recipient VPA</label>
            <input type="text" id="recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="vpa@erupi" className="mt-1 block w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div className="mb-6">
            <label htmlFor="amount-send" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Amount</label>
            <input type="number" id="amount-send" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="mt-1 block w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div className="text-center text-sm text-slate-500 dark:text-slate-400 mb-4">
              This simulates a direct device-to-device transfer. In a real scenario, you would scan a QR code.
          </div>
          <button onClick={handleSend} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105">Confirm & Send</button>
        </>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 w-full max-w-md relative transform transition-all">
        <button onClick={closeModal} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <XMarkIcon />
        </button>
        {renderContent()}
      </div>
    </div>
  );
};

export default TransactionModal;
