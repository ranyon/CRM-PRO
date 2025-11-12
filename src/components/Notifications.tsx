import { ArrowLeft, Bell, MessageSquare, DollarSign, Users, Check } from 'lucide-react';
import { useState } from 'react';

interface Notification {
  id: string;
  type: 'message' | 'deal' | 'employee' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface NotificationsProps {
  onNavigate: (view: string) => void;
}

export function Notifications({ onNavigate }: NotificationsProps) {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'deal',
      title: 'New Deal Closed',
      message: 'Acme Corp deal has been successfully closed for $150,000',
      timestamp: '2 hours ago',
      read: false,
    },
    {
      id: '2',
      type: 'employee',
      title: 'New Employee Onboarding',
      message: 'Sarah Johnson has joined the Marketing department',
      timestamp: '5 hours ago',
      read: false,
    },
    {
      id: '3',
      type: 'message',
      title: 'Team Message',
      message: 'John Doe mentioned you in a comment',
      timestamp: '1 day ago',
      read: true,
    },
    {
      id: '4',
      type: 'system',
      title: 'System Update',
      message: 'The CRM system will undergo maintenance on Sunday at 2 AM',
      timestamp: '2 days ago',
      read: true,
    },
    {
      id: '5',
      type: 'deal',
      title: 'Deal Status Changed',
      message: 'Tech Solutions deal moved to negotiation stage',
      timestamp: '3 days ago',
      read: true,
    },
  ]);

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'deal':
        return <DollarSign className="w-5 h-5" />;
      case 'employee':
        return <Users className="w-5 h-5" />;
      case 'message':
        return <MessageSquare className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'deal':
        return 'bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400';
      case 'employee':
        return 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400';
      case 'message':
        return 'bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button
          onClick={() => onNavigate('dashboard')}
          className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Stay updated with your latest activities and alerts.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <p className="text-gray-900 dark:text-white font-medium">
            {unreadCount > 0 ? (
              <>
                You have <span className="text-blue-600 dark:text-blue-400 font-bold">{unreadCount}</span> unread notification{unreadCount !== 1 ? 's' : ''}
              </>
            ) : (
              'All caught up! No new notifications'
            )}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all"
          >
            <Check className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`bg-white dark:bg-gray-800 rounded-lg shadow-md border ${
              notification.read
                ? 'border-gray-100 dark:border-gray-700'
                : 'border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10'
            } p-4 hover:shadow-lg transition-all cursor-pointer`}
            onClick={() => markAsRead(notification.id)}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${getIconColor(notification.type)}`}>
                {getIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                    {notification.title}
                  </h3>
                  {!notification.read && (
                    <span className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full flex-shrink-0 mt-2"></span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  {notification.timestamp}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 p-12 text-center">
          <Bell className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No notifications yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            When you receive notifications, they'll appear here.
          </p>
        </div>
      )}
    </div>
  );
}
