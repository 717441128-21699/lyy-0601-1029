import React from 'react';
import {
  DollarSign,
  TrendingUp,
  Wallet,
  CreditCard,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { useStatsStore } from '../../store/useStatsStore';
import {
  formatMoney,
  getTransactionTypeText,
  getTransactionTypeColor,
} from '../../utils/format';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts';

export const RevenueStats: React.FC = () => {
  const {
    revenueStats,
    monthlyRevenue,
    loading,
    fetchRevenueStats,
    fetchMonthlyRevenue,
  } = useStatsStore();

  React.useEffect(() => {
    fetchRevenueStats();
    fetchMonthlyRevenue(6);
  }, [fetchRevenueStats, fetchMonthlyRevenue]);

  const COLORS = ['#1e3a5f', '#f97316', '#10b981', '#8b5cf6'];

  const totalRevenue = revenueStats?.total || 0;
  const avgMonthlyRevenue =
    monthlyRevenue.length > 0
      ? monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0) / monthlyRevenue.length
      : 0;

  const revenueByTypeData = revenueStats?.byType.map((item, index) => ({
    name: getTransactionTypeText(item.type),
    value: item.total,
    count: item.count,
    percentage: item.percentage,
    color: COLORS[index % COLORS.length],
  })) || [];

  const columns = [
    {
      key: 'type',
      title: '收入类型',
      render: (record: any) => {
        const typeData = revenueByTypeData.find(
          (d) => d.name === getTransactionTypeText(record.type)
        );
        return (
          <div className="flex items-center">
            <div
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: typeData?.color || '#ccc' }}
            />
            <span className={getTransactionTypeColor(record.type)}>
              {getTransactionTypeText(record.type)}
            </span>
          </div>
        );
      },
    },
    {
      key: 'total',
      title: '总收入',
      render: (record: any) => (
        <span className="font-medium text-green-600">
          {formatMoney(record.total)}
        </span>
      ),
    },
    {
      key: 'count',
      title: '交易笔数',
      render: (record: any) => `${record.count}笔`,
    },
    {
      key: 'percentage',
      title: '占比',
      render: (record: any) => {
        const percentage = record.percentage;
        const getVariant = (p: number) => {
          if (p >= 30) return 'success';
          if (p >= 15) return 'warning';
          return 'info';
        };
        return (
          <div>
            <Badge variant={getVariant(percentage) as any}>
              {percentage.toFixed(1)}%
            </Badge>
            <div className="w-32 h-2 bg-gray-200 rounded-full mt-2">
              <div
                className="h-full bg-[#1e3a5f] rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">收入分析</h1>
        <p className="text-gray-500 mt-1">查看收入构成、月度趋势和交易明细</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="总收入"
          value={formatMoney(totalRevenue)}
          icon={<DollarSign className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="月均收入"
          value={formatMoney(avgMonthlyRevenue)}
          icon={<TrendingUp className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="充值收入"
          value={formatMoney(
            revenueStats?.byType.find((t) => t.type === 'recharge')?.total || 0
          )}
          icon={<Wallet className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="消费收入"
          value={formatMoney(
            revenueStats?.byType.find((t) => t.type === 'consume')?.total || 0
          )}
          icon={<CreditCard className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <Card.Header>
            <Card.Title className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              月度收入趋势（近6个月）
            </Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => formatMoney(value)}
                  />
                  <Legend />
                  <Bar
                    dataKey="revenue"
                    name="收入"
                    fill="#1e3a5f"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title className="flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              收入构成
            </Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={revenueByTypeData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percentage }) => `${name} ${percentage.toFixed(1)}%`}
                  >
                    {revenueByTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatMoney(value)}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4">
              {revenueByTypeData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center">
                    <div
                      className="w-3 h-3 rounded-full mr-2"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatMoney(item.value)}</p>
                    <p className="text-xs text-gray-500">{item.count}笔</p>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>

      <Card>
        <Card.Header>
          <Card.Title>收入类型明细</Card.Title>
        </Card.Header>
        <Card.Body>
          <Table
            columns={columns}
            data={revenueStats?.byType || []}
            loading={loading}
            rowKey="type"
            emptyText="暂无收入数据"
          />
        </Card.Body>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <Card.Title className="flex items-center">
              <ArrowUpRight className="w-5 h-5 mr-2 text-green-500" />
              收入增长分析
            </Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="space-y-4">
              {monthlyRevenue.map((item, index) => {
                const prevRevenue = index > 0 ? monthlyRevenue[index - 1].revenue : 0;
                const growth =
                  prevRevenue > 0
                    ? ((item.revenue - prevRevenue) / prevRevenue) * 100
                    : 0;
                return (
                  <div
                    key={item.month}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{item.month}</p>
                      <p className="text-2xl font-bold text-[#1e3a5f]">
                        {formatMoney(item.revenue)}
                      </p>
                    </div>
                    {index > 0 && (
                      <div
                        className={`flex items-center ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {growth >= 0 ? (
                          <ArrowUpRight className="w-5 h-5 mr-1" />
                        ) : (
                          <ArrowDownRight className="w-5 h-5 mr-1" />
                        )}
                        <span className="font-medium">
                          {growth >= 0 ? '+' : ''}
                          {growth.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title className="flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              支付方式分布
            </Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="space-y-4">
              {[
                { name: '微信支付', amount: totalRevenue * 0.45, color: '#07c160' },
                { name: '支付宝', amount: totalRevenue * 0.3, color: '#1677ff' },
                { name: '现金', amount: totalRevenue * 0.15, color: '#8b5cf6' },
                { name: '银行转账', amount: totalRevenue * 0.1, color: '#f97316' },
              ].map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-medium">{formatMoney(item.amount)}</span>
                      <span className="text-sm text-gray-500 ml-2">
                        {((item.amount / totalRevenue) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(item.amount / totalRevenue) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};
