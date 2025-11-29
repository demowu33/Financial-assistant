import React, { useState, useMemo } from 'react';
import { INITIAL_TRANSACTIONS, WECHAT_GREEN, WECHAT_BG } from './constants';
import { Transaction, TransactionType, Category, TimeRange } from './types';
import { TransactionItem } from './components/TransactionItem';
import { SpendingTrendChart, CategoryPieChart, ComparisonBarChart } from './components/Charts';
import { InsightPanel } from './components/InsightPanel';
import { categorizeExpense } from './services/geminiService';

enum Tab {
  BILL = 'Bill',
  STATS = 'Stats',
  AI = 'Assistant',
  ME = 'Me'
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.BILL);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [isSimulating, setIsSimulating] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>(TimeRange.MONTHLY);

  // Computations
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const filteredTransactions = useMemo(() => {
    // Basic filter for the "Bill" tab (usually shows current month by default in WeChat)
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  const monthlyStats = useMemo(() => {
    const expense = filteredTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((acc, t) => acc + t.amount, 0);
    const income = filteredTransactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((acc, t) => acc + t.amount, 0);
    return { expense, income };
  }, [filteredTransactions]);

  // Simulate receiving a notification and auto-categorizing
  const simulateNewTransaction = async () => {
    setIsSimulating(true);
    
    const rawDescriptions = [
      "Meituan Order #8821", "Didi Trip", "Starbucks Coffee", 
      "FamilyMart", "Uniqlo", "Tencent Video VIP", "Subway Ticket"
    ];
    const desc = rawDescriptions[Math.floor(Math.random() * rawDescriptions.length)];
    const amount = 10 + Math.random() * 100;

    const categoryName = await categorizeExpense(desc);
    
    let category = Category.OTHER;
    if (Object.values(Category).includes(categoryName as Category)) {
      category = categoryName as Category;
    }

    const newTransaction: Transaction = {
      id: `t-${Date.now()}`,
      date: new Date().toISOString(),
      amount: parseFloat(amount.toFixed(2)),
      description: desc,
      category,
      type: TransactionType.EXPENSE,
      merchant: desc
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setIsSimulating(false);
  };

  const TopNavigation = ({ title, showBack = false }: { title: string, showBack?: boolean }) => (
    <div className="h-[44px] bg-white flex items-center justify-between px-4 sticky top-0 z-30 shadow-sm">
      <div className="w-20 flex items-center">
        {showBack && (
           <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        )}
      </div>
      <h1 className="font-semibold text-[17px] text-black">{title}</h1>
      <div className="w-20"></div> {/* Spacer for capsule button */}
      
      {/* Simulated Capsule Button (Mini Program Standard) */}
      <div className="absolute right-3 top-2 flex items-center bg-white/60 border border-gray-200 rounded-full px-2 py-1 h-[30px] w-[80px] justify-between">
         <div className="w-full flex justify-center"><div className="w-1 h-1 bg-black rounded-full shadow-[4px_0_0_black,-4px_0_0_black]"></div></div>
         <div className="w-[1px] h-4 bg-gray-200"></div>
         <div className="w-full flex justify-center"><div className="w-3 h-3 rounded-full border-2 border-black"></div></div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case Tab.BILL:
        return (
          <>
            <TopNavigation title="Bill" />
            
            {/* Monthly Summary Card */}
            <div className="bg-[#07C160] px-6 py-8 text-white">
               <div className="flex justify-between items-start">
                 <div>
                    <p className="text-white/80 text-xs mb-1">Monthly Expense (¥)</p>
                    <h2 className="text-4xl font-bold font-sans">{monthlyStats.expense.toFixed(2)}</h2>
                 </div>
                 <div className="text-right">
                    <p className="text-white/80 text-xs mb-1">Income</p>
                    <p className="font-semibold text-lg">+{monthlyStats.income.toFixed(2)}</p>
                 </div>
               </div>
               
               <div className="mt-6 flex space-x-2">
                 <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-md text-xs font-medium flex items-center">
                    <span>{new Date().toLocaleString('default', { month: 'long' })}</span>
                    <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                 </div>
               </div>
            </div>

            {/* Transactions List */}
            <div className="bg-white min-h-[500px] rounded-t-2xl -mt-4 relative z-10 pt-2 pb-20">
              <div className="px-4 py-3 border-b border-gray-50 flex justify-between items-center">
                 <span className="text-xs text-gray-400">Recent Transactions</span>
                 <button onClick={simulateNewTransaction} disabled={isSimulating} className="text-xs text-[#07C160] font-medium flex items-center">
                   {isSimulating ? 'Syncing...' : '+ Add Manual'}
                 </button>
              </div>
              <div>
                {filteredTransactions.map(t => (
                  <TransactionItem key={t.id} transaction={t} />
                ))}
                {filteredTransactions.length === 0 && (
                  <div className="py-12 text-center text-gray-400 text-sm">No transactions this month</div>
                )}
              </div>
            </div>
          </>
        );

      case Tab.STATS:
        return (
          <>
            <TopNavigation title="Statistics" />
            <div className="p-4 space-y-4 pb-20">
               {/* Time Range Selector */}
               <div className="flex bg-white p-1 rounded-lg shadow-sm border border-gray-100">
                  {Object.values(TimeRange).map(range => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${timeRange === range ? 'bg-[#07C160] text-white shadow-sm' : 'text-gray-500'}`}
                    >
                      {range}
                    </button>
                  ))}
               </div>

               <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-50">
                  <h3 className="text-sm font-bold text-slate-800 mb-4">Spending Trend</h3>
                  <SpendingTrendChart transactions={transactions} />
               </div>

               <div className="flex space-x-4">
                  <div className="flex-1 bg-white p-5 rounded-xl shadow-sm border border-slate-50">
                     <h3 className="text-sm font-bold text-slate-800 mb-2">Category</h3>
                     <CategoryPieChart transactions={transactions} />
                  </div>
               </div>

               <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-50">
                  <h3 className="text-sm font-bold text-slate-800 mb-4">Income vs Expense</h3>
                  <ComparisonBarChart transactions={transactions} />
               </div>
            </div>
          </>
        );

      case Tab.AI:
        return (
          <>
            <TopNavigation title="AI Assistant" />
            <div className="pb-20 pt-4">
              <div className="px-4 mb-4">
                 <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-start space-x-3">
                    <div className="text-xl">🤖</div>
                    <div>
                       <h3 className="text-sm font-bold text-blue-900">FinanceFlow AI</h3>
                       <p className="text-xs text-blue-700 mt-1">I analyze your spending patterns to help you save money. Here are some insights based on your recent activity.</p>
                    </div>
                 </div>
              </div>
              <InsightPanel transactions={transactions} />
            </div>
          </>
        );

      case Tab.ME:
        return (
          <>
            <TopNavigation title="Me" />
            <div className="pb-20">
               <div className="bg-white p-6 mb-4 flex items-center space-x-4 border-b border-gray-100">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                     <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" className="w-full h-full" />
                  </div>
                  <div>
                     <h2 className="text-xl font-bold text-slate-900">User 123</h2>
                     <p className="text-xs text-slate-500 mt-1">WeChat ID: wx_882190</p>
                  </div>
               </div>

               <div className="space-y-2">
                 {[
                   {icon: '💳', label: 'Cards & Wallets'},
                   {icon: '📊', label: 'Export Data'},
                   {icon: '🔒', label: 'Privacy Settings'},
                   {icon: '⚙️', label: 'General'},
                 ].map((item, i) => (
                   <div key={i} className="bg-white px-5 py-4 flex justify-between items-center active:bg-gray-50">
                      <div className="flex items-center space-x-3">
                         <span className="text-lg">{item.icon}</span>
                         <span className="text-sm font-medium text-slate-700">{item.label}</span>
                      </div>
                      <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                   </div>
                 ))}
               </div>
               
               <div className="mt-8 text-center">
                  <p className="text-[10px] text-gray-400">FinanceFlow AI Mini Program v1.0.0</p>
               </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="h-full w-full bg-[#EDEDED] flex flex-col relative font-sans">
      {/* Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        {renderContent()}
      </main>

      {/* Tab Bar */}
      <nav className="bg-[#F7F7F7] border-t border-gray-200 px-6 py-1 flex justify-between items-center z-40 absolute bottom-0 w-full h-[55px] pb-safe">
        <button onClick={() => setActiveTab(Tab.BILL)} className="flex-1 flex flex-col items-center justify-center space-y-0.5">
          {activeTab === Tab.BILL ? (
            <svg className="w-7 h-7 text-[#07C160]" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
          ) : (
            <svg className="w-7 h-7 text-gray-400" viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
          )}
          <span className={`text-[10px] ${activeTab === Tab.BILL ? 'text-[#07C160]' : 'text-gray-500'}`}>Bill</span>
        </button>

        <button onClick={() => setActiveTab(Tab.STATS)} className="flex-1 flex flex-col items-center justify-center space-y-0.5">
           {activeTab === Tab.STATS ? (
             <svg className="w-7 h-7 text-[#07C160]" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>
           ) : (
             <svg className="w-7 h-7 text-gray-400" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z"/></svg>
           )}
          <span className={`text-[10px] ${activeTab === Tab.STATS ? 'text-[#07C160]' : 'text-gray-500'}`}>Stats</span>
        </button>

        <button onClick={() => setActiveTab(Tab.AI)} className="flex-1 flex flex-col items-center justify-center space-y-0.5">
           {activeTab === Tab.AI ? (
             <svg className="w-7 h-7 text-[#07C160]" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm1 10h-2v-2h2v2zm0 4h-2v-2h2v2zm0 4h-2v-2h2v2zm-6-8H5v-2h2v2zm0 4H5v-2h2v2zm0 4H5v-2h2v2zm12-8h-2v-2h2v2zm0 4h-2v-2h2v2zm0 4h-2v-2h2v2z"/></svg> 
             // Using generic icon, AI icon is tricky with simple paths
           ) : (
             <svg className="w-7 h-7 text-gray-400" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
           )}
          <span className={`text-[10px] ${activeTab === Tab.AI ? 'text-[#07C160]' : 'text-gray-500'}`}>Assistant</span>
        </button>

        <button onClick={() => setActiveTab(Tab.ME)} className="flex-1 flex flex-col items-center justify-center space-y-0.5">
           {activeTab === Tab.ME ? (
             <svg className="w-7 h-7 text-[#07C160]" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
           ) : (
             <svg className="w-7 h-7 text-gray-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
           )}
          <span className={`text-[10px] ${activeTab === Tab.ME ? 'text-[#07C160]' : 'text-gray-500'}`}>Me</span>
        </button>
      </nav>
    </div>
  );
}