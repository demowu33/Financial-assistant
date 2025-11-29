import React from 'react';
import { Transaction, TransactionType, Category } from '../types';
import { COLORS } from '../constants';

interface Props {
  transaction: Transaction;
}

const getIcon = (category: Category) => {
  switch (category) {
    case Category.FOOD: return '🍜';
    case Category.TRANSPORTATION: return '🚕';
    case Category.SHOPPING: return '🛍️';
    case Category.ENTERTAINMENT: return '🎮';
    case Category.UTILITIES: return '⚡';
    case Category.HOUSING: return '🏠';
    case Category.HEALTH: return '💊';
    case Category.INCOME: return '🧧';
    default: return '🏷️';
  }
};

export const TransactionItem: React.FC<Props> = ({ transaction }) => {
  const isIncome = transaction.type === TransactionType.INCOME;
  const date = new Date(transaction.date);
  
  // Format: "MM-dd HH:mm" for WeChat style
  const dateStr = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  
  return (
    <div className="flex items-center justify-between p-4 bg-white border-b border-gray-100 last:border-0 active:bg-gray-50 transition-colors">
      <div className="flex items-center space-x-3">
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center text-xl text-white shadow-sm"
          style={{ backgroundColor: COLORS[transaction.category] }}
        >
          {getIcon(transaction.category)}
        </div>
        <div>
          <p className="text-[15px] font-medium text-slate-900 leading-none mb-1">{transaction.merchant || transaction.description}</p>
          <p className="text-xs text-slate-400">{dateStr} • {transaction.category}</p>
        </div>
      </div>
      <div className={`text-[17px] font-semibold ${isIncome ? 'text-[#07C160]' : 'text-slate-900'}`}>
        {isIncome ? '+' : '-'}{transaction.amount.toFixed(2)}
      </div>
    </div>
  );
};