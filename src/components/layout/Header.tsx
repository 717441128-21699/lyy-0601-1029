import React from 'react';
import { Bell, Search, Menu } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useMemberStore } from '../../store/useMemberStore';
import { formatDate } from '../../utils/format';

interface HeaderProps {
  onMenuClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { reminders, fetchReminders } = useMemberStore();
  const [showNotifications, setShowNotifications] = React.useState(false);

  React.useEffect(() => {
    fetchReminders();
    const interval = setInterval(fetchReminders, 60000);
    return () => clearInterval(interval);
  }, [fetchReminders]);

  const getReminderTypeColor = (type: string) => {
    const map: Record<string, 'danger' | 'warning' | 'orange'> = {
      expire: 'danger',
      low_balance: 'warning',
      absent: 'orange',
    };
    return map[type] || 'default';
  };

  const getReminderTypeText = (type: string) => {
    const map: Record<string, string> = {
      expire: '到期提醒',
      low_balance: '余额不足',
      absent: '连续缺席',
    };
    return map[type] || type;
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="p-2 hover:bg-gray-100 rounded-lg lg:hidden"
        >
          <Menu className="w-6 h-6 text-gray-600" />
        </button>
        <div className="relative w-96">
          <input
            type="text"
            placeholder="搜索会员姓名、手机号..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] transition-all duration-200"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Bell className="w-6 h-6 text-gray-600" />
            {reminders.length > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {reminders.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">通知提醒</h3>
                <p className="text-sm text-gray-500">共 {reminders.length} 条待处理</p>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {reminders.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>暂无通知</p>
                  </div>
                ) : (
                  reminders.map((reminder, index) => (
                    <div
                      key={index}
                      className={`p-4 border-l-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${getReminderTypeColor(reminder.type) === 'danger' ? 'border-red-500 bg-red-50' : getReminderTypeColor(reminder.type) === 'warning' ? 'border-yellow-500 bg-yellow-50' : 'border-orange-500 bg-orange-50'}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <Badge variant={getReminderTypeColor(reminder.type)}>
                              {getReminderTypeText(reminder.type)}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {formatDate(reminder.date)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-medium text-gray-900">
                            {reminder.memberName}
                          </p>
                          <p className="text-sm text-gray-600">{reminder.message}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
