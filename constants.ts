import { Category, Transaction, TransactionType } from './types';

export const WECHAT_GREEN = '#07C160';
export const WECHAT_BG = '#EDEDED';

export const COLORS = {
  [Category.FOOD]: '#FF9C00', // Orange
  [Category.TRANSPORTATION]: '#07C160', // WeChat Green
  [Category.SHOPPING]: '#FA5151', // Red
  [Category.ENTERTAINMENT]: '#10AEFF', // Blue
  [Category.UTILITIES]: '#FFC300', // Yellow
  [Category.HOUSING]: '#6467F0', // Indigo
  [Category.HEALTH]: '#00C777', // Teal
  [Category.INCOME]: '#07C160', // Green
  [Category.OTHER]: '#888888', // Gray
};

// Generate some realistic looking mock data for the past 12 months for better analysis
const generateMockData = (): Transaction[] => {
  const transactions: Transaction[] = [];
  const now = new Date();
  
  const merchants = {
    [Category.FOOD]: ['Meituan', 'Starbucks', 'KFC', 'HeyTea', 'Local Noodle Shop'],
    [Category.TRANSPORTATION]: ['Didi Chuxing', 'Metro Card', 'Railway 12306', 'Mobike'],
    [Category.SHOPPING]: ['Taobao', 'JD.com', 'Pinduoduo', 'Uniqlo', '7-Eleven'],
    [Category.ENTERTAINMENT]: ['Tencent Video', 'NetEase Music', 'Maoyan Movie', 'Steam'],
    [Category.UTILITIES]: ['State Grid', 'China Mobile', 'Water Bill'],
    [Category.HOUSING]: ['Rent - Ziroom'],
    [Category.HEALTH]: ['Pharmacy', 'Hospital Reg.'],
    [Category.OTHER]: ['Convenience Store', 'Transfer'],
    [Category.INCOME]: ['Salary', 'Red Packet (Hongbao)']
  };

  for (let i = 0; i < 150; i++) {
    const daysAgo = Math.floor(Math.random() * 365);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    
    const isIncome = Math.random() > 0.85; 
    const type = isIncome ? TransactionType.INCOME : TransactionType.EXPENSE;
    
    let category = Category.OTHER;
    if (isIncome) {
      category = Category.INCOME;
    } else {
      const categories = Object.values(Category).filter(c => c !== Category.INCOME);
      category = categories[Math.floor(Math.random() * categories.length)];
    }

    const merchantList = merchants[category] || merchants[Category.OTHER];
    const merchant = merchantList[Math.floor(Math.random() * merchantList.length)];
    
    // Amount variation
    let amount = 0;
    if (category === Category.HOUSING) amount = 2500 + Math.random() * 100;
    else if (category === Category.INCOME) amount = 5000 + Math.random() * 1000;
    else amount = 10 + Math.random() * 300;

    transactions.push({
      id: `t-${i}`,
      date: date.toISOString(),
      amount: parseFloat(amount.toFixed(2)),
      category,
      type,
      description: `${merchant}`,
      merchant
    });
  }
  
  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const INITIAL_TRANSACTIONS = generateMockData();