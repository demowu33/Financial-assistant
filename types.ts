export enum TransactionType {
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME'
}

export enum Category {
  FOOD = 'Food',
  TRANSPORTATION = 'Transportation',
  SHOPPING = 'Shopping',
  ENTERTAINMENT = 'Entertainment',
  UTILITIES = 'Utilities',
  HOUSING = 'Housing',
  HEALTH = 'Health',
  INCOME = 'Income',
  OTHER = 'Other'
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: Category;
  date: string; // ISO Date string
  type: TransactionType;
  merchant?: string;
}

export interface Insight {
  title: string;
  description: string;
  type: 'warning' | 'positive' | 'neutral';
  actionable?: string;
}

export enum TimeRange {
  WEEKLY = 'Weekly',
  MONTHLY = 'Monthly',
  YEARLY = 'Yearly'
}
