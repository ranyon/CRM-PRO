import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Users, CheckSquare, ArrowUp, ArrowDown, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from './LoadingSpinner';
import { mockRevenue, mockDepartments, mockActivity, mockDeals, mockEmployees, mockTransactions } from '../data/mockData';

interface KPIData {
  totalRevenue: number;
  activeDeals: number;
  totalEmployees: number;
  pendingTasks: number;
}

interface RevenueData {
  month: string;
  value: number;
}

interface Activity {
  id: string;
  description: string;
  type: string;
  timestamp: string;
}

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      const [dealsRes, employeesRes, revenueRes, activitiesRes, transactionsRes] = await Promise.all([
        supabase.from('deals').select('deal_value'),
        supabase.from('employees').select('id'),
        supabase.from('revenue_data').select('*').order('created_at', { ascending: true }),
        supabase.from('activities').select('*').order('timestamp', { ascending: false }).limit(5),
        supabase.from('transactions').select('amount').eq('type', 'income'),
      ]);

      const hasData = dealsRes.data?.length || employeesRes.data?.length || revenueRes.data?.length;

      const totalRevenue = hasData && transactionsRes.data?.length
        ? transactionsRes.data.reduce((sum, t) => sum + Number(t.amount), 0)
        : mockTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);

      const activeDeals = dealsRes.data?.length || mockDeals.length;
      const totalEmployees = employeesRes.data?.length || mockEmployees.length;

      setKpiData({
        totalRevenue,
        activeDeals,
        totalEmployees,
        pendingTasks: 8,
      });

      const revenue = revenueRes.data && revenueRes.data.length > 0
        ? revenueRes.data
        : mockRevenue;

      const activities = activitiesRes.data && activitiesRes.data.length > 0
        ? activitiesRes.data
        : mockActivity.map((act, idx) => ({
            id: `mock-${idx}`,
            description: act.action,
            type: 'general',
            timestamp: new Date(Date.now() - idx * 86400000).toISOString(),
          }));

      setRevenueData(revenue);
      setActivities(activities);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      const totalRevenue = mockTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      setKpiData({
        totalRevenue,
        activeDeals: mockDeals.length,
        totalEmployees: mockEmployees.length,
        pendingTasks: 8,
      });
      setRevenueData(mockRevenue);
      setActivities(mockActivity.map((act, idx) => ({
        id: `mock-${idx}`,
        description: act.action,
        type: 'general',
        timestamp: new Date(Date.now() - idx * 86400000).toISOString(),
      })));
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner />;

  const kpiCards = [
    {
      title: 'Total Revenue',
      value: `$${kpiData?.totalRevenue.toLocaleString() || 0}`,
      icon: DollarSign,
      trend: '+12%',
      isPositive: true,
      color: 'bg-green-50 dark:bg-green-900/50 text-green-700 dark:text-green-300',
    },
    {
      title: 'Active Deals',
      value: kpiData?.activeDeals || 0,
      icon: TrendingUp,
      trend: '+5',
      isPositive: true,
      color: 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300',
    },
    {
      title: 'Total Employees',
      value: kpiData?.totalEmployees || 0,
      icon: Users,
      trend: '+2',
      isPositive: true,
      color: 'bg-purple-50 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300',
    },
    {
      title: 'Pending Tasks',
      value: kpiData?.pendingTasks || 0,
      icon: CheckSquare,
      trend: '-3',
      isPositive: true,
      color: 'bg-orange-50 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300',
    },
  ];

  const departmentData = mockDepartments;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-300 mt-1">Welcome back! Here's your business overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{card.title}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-50 mt-2">{card.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {card.isPositive ? (
                      <ArrowUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <ArrowDown className="w-4 h-4 text-red-600" />
                    )}
                    <span className={`text-sm font-medium ${card.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                      {card.trend}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-300">vs last month</span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-50 mb-4">Revenue Overview</h2>
          <div className="w-full h-[200px] sm:h-[250px] md:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
              <XAxis dataKey="month" stroke="#6b7280" className="dark:stroke-gray-400" />
              <YAxis stroke="#6b7280" className="dark:stroke-gray-400" />
              <RechartsTooltip
                contentStyle={{ backgroundColor: 'var(--tooltip-bg, #fff)', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                labelStyle={{ color: 'var(--tooltip-text, #000)' }}
              />
              <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-50 mb-4">Department Distribution</h2>
          <div className="w-full h-[250px] sm:h-[280px] md:h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="45%"
                labelLine={false}
                label={false}
                outerRadius={60}
                fill="#8884d8"
                dataKey="value"
              >
                {departmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                verticalAlign="bottom"
                height={60}
                formatter={(value) => {
                  const item = departmentData.find(d => d.name === value);
                  const percent = item ? ((item.value / departmentData.reduce((sum, d) => sum + d.value, 0)) * 100).toFixed(0) : 0;
                  return `${value} ${percent}%`;
                }}
              />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-50 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-gray-900 dark:text-gray-100 font-medium">{activity.description}</p>
                <p className="text-sm text-gray-500 dark:text-gray-300 mt-1">
                  {new Date(activity.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
