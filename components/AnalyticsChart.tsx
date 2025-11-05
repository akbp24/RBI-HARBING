
import React, { useContext, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AppContext } from '../App';
import { Transaction, TransactionType } from '../types';

const AnalyticsChart: React.FC = () => {
  const context = useContext(AppContext);

  const chartData = useMemo(() => {
    if (!context) return [];
    const { transactions, user } = context;
    
    const debits = transactions.filter(
        tx => tx.type === TransactionType.DEBIT && tx.fromVpa === user?.vpa
    );

    const spendingByDay: { [key: string]: number } = {};

    debits.forEach(tx => {
      const date = new Date(tx.timestamp).toLocaleDateString('en-CA'); // YYYY-MM-DD format
      if (spendingByDay[date]) {
        spendingByDay[date] += tx.amount;
      } else {
        spendingByDay[date] = tx.amount;
      }
    });

    return Object.keys(spendingByDay)
      .map(date => ({
        name: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric'}),
        spending: spendingByDay[date]
      }))
      .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime())
      .slice(-7); // Last 7 days of activity

  }, [context]);

  if (!context) return null;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Spending Summary</h2>
       <div style={{ width: '100%', height: 300 }}>
        {chartData.length > 0 ? (
          <ResponsiveContainer>
            <BarChart
              data={chartData}
              margin={{
                top: 5,
                right: 20,
                left: -10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
              <XAxis dataKey="name" tick={{ fill: 'rgb(100 116 139)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'rgb(100 116 139)', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ 
                    backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                    borderColor: 'rgb(51 65 85)',
                    color: 'white',
                    borderRadius: '0.5rem'
                }} 
                cursor={{fill: 'rgba(100, 116, 139, 0.1)'}}
              />
              <Legend />
              <Bar dataKey="spending" fill="#3b82f6" name="Spending (e₹)" />
            </BarChart>
          </ResponsiveContainer>
         ) : (
            <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
                <p>Not enough spending data to display chart.</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default AnalyticsChart;
