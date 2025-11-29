import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid, Legend
} from 'recharts';
import { Transaction, TransactionType, Category } from '../types';
import { COLORS, WECHAT_GREEN } from '../constants';

interface ChartProps {
  transactions: Transaction[];
  height?: number;
}

export const SpendingTrendChart: React.FC<ChartProps> = ({ transactions, height = 200 }) => {
  // Aggregate by month for the last 6 months
  const dataMap = new Map<string, number>();
  const now = new Date();
  
  // Initialize last 6 months
  for(let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString('default', { month: 'short' });
      dataMap.set(key, 0);
  }

  transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .forEach(t => {
      const d = new Date(t.date);
      // Only check if it falls within our range roughly
      const diffTime = Math.abs(now.getTime() - d.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      if(diffDays < 180) {
          const key = d.toLocaleString('default', { month: 'short' });
          if(dataMap.has(key)) {
              dataMap.set(key, (dataMap.get(key) || 0) + t.amount);
          }
      }
    });

  const data = Array.from(dataMap.entries()).map(([name, value]) => ({ name, value }));

  return (
    <div style={{ height: `${height}px` }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={WECHAT_GREEN} stopOpacity={0.2}/>
              <stop offset="95%" stopColor={WECHAT_GREEN} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
          <Tooltip 
            cursor={{ stroke: WECHAT_GREEN, strokeWidth: 1 }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            formatter={(value: number) => [`¥${value.toFixed(0)}`, 'Spent']}
          />
          <Area type="monotone" dataKey="value" stroke={WECHAT_GREEN} strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const CategoryPieChart: React.FC<ChartProps> = ({ transactions, height = 220 }) => {
  const categoryMap = new Map<Category, number>();

  transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .forEach(t => {
      categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + t.amount);
    });

  const data = Array.from(categoryMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5); // Top 5 only for cleanliness

  // Add "Others" if needed
  // ...

  return (
    <div style={{ height: `${height}px` }} className="w-full flex items-center justify-center relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={70}
            paddingAngle={2}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.name as Category] || '#cbd5e1'} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `¥${value.toFixed(2)}`} />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '11px' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -mt-4 text-center pointer-events-none">
        <p className="text-[10px] text-slate-400">Total</p>
        <p className="text-sm font-bold text-slate-700">Top 5</p>
      </div>
    </div>
  );
};

export const ComparisonBarChart: React.FC<ChartProps> = ({ transactions, height = 200 }) => {
  // Compare Income vs Expense for last 6 months
  const dataMap = new Map<string, {expense: number, income: number}>();
  const now = new Date();
  
  for(let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString('default', { month: 'short' });
      dataMap.set(key, {expense: 0, income: 0});
  }

  transactions.forEach(t => {
      const d = new Date(t.date);
      const diffTime = Math.abs(now.getTime() - d.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      if(diffDays < 180) {
          const key = d.toLocaleString('default', { month: 'short' });
          if(dataMap.has(key)) {
              const curr = dataMap.get(key)!;
              if (t.type === TransactionType.EXPENSE) curr.expense += t.amount;
              else curr.income += t.amount;
          }
      }
  });

  const data = Array.from(dataMap.entries()).map(([name, val]) => ({
      name,
      Income: val.income,
      Expense: val.expense
  }));

  return (
    <div style={{ height: `${height}px` }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
          <Tooltip 
             cursor={{fill: 'rgba(0,0,0,0.02)'}}
             contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          />
          <Bar dataKey="Income" fill={COLORS[Category.INCOME]} radius={[4, 4, 0, 0]} />
          <Bar dataKey="Expense" fill={COLORS[Category.SHOPPING]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
