import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from './LoadingSpinner';
import { Tooltip } from './Tooltip';
import { mockTransactions } from '../data/mockData';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
}

interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
}

export function Finance() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<FinanceSummary>({ totalIncome: 0, totalExpenses: 0, netProfit: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFinanceData();
  }, []);

  async function loadFinanceData() {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw error;

      const transactions = data && data.length > 0 ? data : mockTransactions.map((t) => ({
        id: String(t.id),
        description: t.description,
        amount: t.amount,
        type: t.type as 'income' | 'expense',
        date: t.date,
      }));

      setTransactions(transactions);

      const income = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expenses = Math.abs(
        transactions
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + Number(t.amount), 0)
      );

      setSummary({
        totalIncome: income,
        totalExpenses: expenses,
        netProfit: income - expenses,
      });
    } catch (error) {
      console.error('Error loading finance data:', error);
      const transactions = mockTransactions.map((t) => ({
        id: String(t.id),
        description: t.description,
        amount: t.amount,
        type: t.type as 'income' | 'expense',
        date: t.date,
      }));
      setTransactions(transactions);

      const income = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expenses = Math.abs(
        transactions
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + Number(t.amount), 0)
      );

      setSummary({
        totalIncome: income,
        totalExpenses: expenses,
        netProfit: income - expenses,
      });
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner />;

  const summaryCards = [
    {
      title: 'Total Income',
      value: `$${summary.totalIncome.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-green-50 text-green-600 border-green-200',
      textColor: 'text-green-600',
      tooltip: 'The sum of all revenue and income transactions for the selected period',
    },
    {
      title: 'Total Expenses',
      value: `$${summary.totalExpenses.toLocaleString()}`,
      icon: TrendingDown,
      color: 'bg-red-50 text-red-600 border-red-200',
      textColor: 'text-red-600',
      tooltip: 'The sum of all costs and expenditures for the selected period',
    },
    {
      title: 'Net Profit',
      value: `$${summary.netProfit.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-blue-50 text-blue-600 border-blue-200',
      textColor: 'text-blue-600',
      tooltip: 'Total income minus total expenses, representing the overall financial gain or loss',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-50">Finance</h1>
        <p className="text-gray-600 dark:text-gray-300 mt-1">Track your income, expenses, and financial health.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        {summaryCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <Tooltip content={card.tooltip} position="top">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300 cursor-help">{card.title}</p>
                  </Tooltip>
                  <p className={`text-2xl sm:text-3xl font-bold mt-2 ${card.textColor}`}>{card.value}</p>
                </div>
                <div className={`p-3 rounded-lg border ${card.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-50">Recent Transactions</h2>
        </div>
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The date when the transaction occurred" position="top">
                    <span className="cursor-help">Date</span>
                  </Tooltip>
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="Details about the transaction or what it relates to" position="top">
                    <span className="cursor-help">Description</span>
                  </Tooltip>
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="Whether this is incoming revenue (Income) or outgoing cost (Expense)" position="top">
                    <span className="cursor-help">Type</span>
                  </Tooltip>
                </th>
                <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The monetary value of the transaction" position="top">
                    <span className="cursor-help">Amount</span>
                  </Tooltip>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {transactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-gray-100">
                      {new Date(transaction.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{transaction.description}</div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        transaction.type === 'income'
                          ? 'bg-green-100 dark:bg-green-900/70 text-green-800 dark:text-green-200 border-green-200 dark:border-green-700'
                          : 'bg-red-100 dark:bg-red-900/70 text-red-800 dark:text-red-200 border-red-200 dark:border-red-700'
                      }`}
                    >
                      {transaction.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-right">
                    <div
                      className={`text-sm font-bold ${
                        transaction.type === 'income' ? 'text-green-600 dark:text-green-300' : 'text-red-600 dark:text-red-300'
                      }`}
                    >
                      {transaction.type === 'income' ? '+' : ''}${Math.abs(Number(transaction.amount)).toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-700">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    {transaction.description}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {new Date(transaction.date).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${
                    transaction.type === 'income'
                      ? 'bg-green-100 dark:bg-green-900/70 text-green-800 dark:text-green-200 border-green-200 dark:border-green-700'
                      : 'bg-red-100 dark:bg-red-900/70 text-red-800 dark:text-red-200 border-red-200 dark:border-red-700'
                  }`}
                >
                  {transaction.type === 'income' ? 'Income' : 'Expense'}
                </span>
              </div>
              <div
                className={`text-xl font-bold text-right ${
                  transaction.type === 'income' ? 'text-green-600 dark:text-green-300' : 'text-red-600 dark:text-red-300'
                }`}
              >
                {transaction.type === 'income' ? '+' : ''}${Math.abs(Number(transaction.amount)).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {transactions.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No transactions found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
