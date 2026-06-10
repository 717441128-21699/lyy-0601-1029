import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  QrCode,
  Wallet,
  UserCheck,
  BarChart3,
  TrendingUp,
  PieChart,
  Printer,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { NAV_ITEMS } from '../../utils/constants';

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  CalendarDays: <CalendarDays className="w-5 h-5" />,
  QrCode: <QrCode className="w-5 h-5" />,
  Wallet: <Wallet className="w-5 h-5" />,
  UserCheck: <UserCheck className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />,
  TrendingUp: <TrendingUp className="w-5 h-5" />,
  PieChart: <PieChart className="w-5 h-5" />,
  Printer: <Printer className="w-5 h-5" />,
};

export const Sidebar: React.FC = () => {
  const [expanded, setExpanded] = React.useState(true);
  const [statsOpen, setStatsOpen] = React.useState(true);

  const mainNavItems = NAV_ITEMS.filter((item) => !item.path.startsWith('/statistics/'));
  const statsNavItems = NAV_ITEMS.filter((item) => item.path.startsWith('/statistics/'));

  return (
    <div
      className={`h-screen bg-[#1e3a5f] text-white flex flex-col transition-all duration-300 ${expanded ? 'w-64' : 'w-20'}`}
    >
      <div className="p-4 border-b border-[#2a4a7a]">
        <div className="flex items-center justify-between">
          {expanded && (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#f97316] rounded-lg flex items-center justify-center">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold">智慧体育</h1>
                <p className="text-xs text-gray-300">俱乐部管理系统</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 hover:bg-[#2a4a7a] rounded-lg transition-colors"
          >
            {expanded ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <div className="px-3 space-y-1">
          {mainNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-[#f97316] text-white' : 'text-gray-300 hover:bg-[#2a4a7a] hover:text-white'} ${!expanded ? 'justify-center' : ''}`
              }
            >
              {iconMap[item.icon]}
              {expanded && <span className="ml-3">{item.label}</span>}
            </NavLink>
          ))}
        </div>

        <div className="mt-4">
          {expanded && (
            <button
              onClick={() => setStatsOpen(!statsOpen)}
              className="w-full flex items-center justify-between px-6 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider"
            >
              <span>统计分析</span>
              {statsOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
          {statsOpen && (
            <div className="px-3 space-y-1 mt-1">
              {statsNavItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-[#f97316] text-white' : 'text-gray-300 hover:bg-[#2a4a7a] hover:text-white'} ${!expanded ? 'justify-center' : ''}`
                  }
                >
                  {iconMap[item.icon]}
                  {expanded && <span className="ml-3">{item.label}</span>}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-[#2a4a7a]">
        <div className={`flex items-center ${expanded ? 'space-x-3' : 'justify-center'}`}>
          <div className="w-10 h-10 bg-[#2a4a7a] rounded-full flex items-center justify-center">
            <span className="text-sm font-medium">前</span>
          </div>
          {expanded && (
            <div>
              <p className="text-sm font-medium">前台员工</p>
              <p className="text-xs text-gray-400">管理员</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
