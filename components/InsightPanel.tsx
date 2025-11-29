import React, { useEffect, useState } from 'react';
import { Transaction, Insight } from '../types';
import { generateFinancialInsights } from '../services/geminiService';
import { WECHAT_GREEN } from '../constants';

interface Props {
  transactions: Transaction[];
}

export const InsightPanel: React.FC<Props> = ({ transactions }) => {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoading(true);
      const results = await generateFinancialInsights(transactions);
      setInsights(results);
      setLoading(false);
    };

    if (transactions.length > 0) {
        fetchInsights();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        <div className="flex space-x-3 items-center">
            <div className="w-8 h-8 bg-slate-200 rounded-full animate-pulse"></div>
            <div className="h-4 w-32 bg-slate-200 rounded animate-pulse"></div>
        </div>
        <div className="h-32 bg-slate-100 rounded-xl animate-pulse"></div>
      </div>
    );
  }

  if (insights.length === 0) {
    return <div className="p-8 text-center text-slate-400 text-sm">Tap refresh to analyze your spending</div>;
  }

  return (
    <div className="space-y-6 pb-6">
      {insights.map((insight, idx) => (
        <div key={idx} className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 mx-4">
           {/* Header mimicking a WeChat Article push */}
           <div className="p-4 border-b border-slate-50 flex justify-between items-center">
               <div className="flex items-center space-x-2">
                   <div className={`w-2 h-2 rounded-full ${insight.type === 'positive' ? 'bg-green-500' : insight.type === 'warning' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                   <h3 className="font-bold text-slate-800 text-[15px]">{insight.title}</h3>
               </div>
               <span className="text-[10px] text-slate-400">Just now</span>
           </div>
           
           <div className="p-4">
              <p className="text-sm text-slate-600 leading-7 text-justify">
                  {insight.description}
              </p>
              
              {insight.actionable && (
                <div className="mt-4 bg-[#F7F7F7] p-3 rounded-lg">
                    <p className="text-xs font-bold text-slate-700 mb-1">💡 Suggestion</p>
                    <p className="text-xs text-slate-600">{insight.actionable}</p>
                </div>
              )}
           </div>
           
           <div className="px-4 py-3 bg-slate-50 flex justify-between items-center cursor-pointer active:bg-slate-100 transition-colors">
               <span className="text-xs text-slate-500">Read details</span>
               <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
           </div>
        </div>
      ))}
    </div>
  );
};
