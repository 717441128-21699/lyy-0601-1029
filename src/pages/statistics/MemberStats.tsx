import React from 'react';
import {
  Users,
  UserPlus,
  TrendingUp,
  Repeat,
  Award,
  CalendarDays,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { useStatsStore } from '../../store/useStatsStore';
import { formatDate } from '../../utils/format';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export const MemberStats: React.FC = () => {
  const {
    memberGrowth,
    levelDistribution,
    loading,
    fetchMemberGrowth,
    fetchLevelDistribution,
  } = useStatsStore();

  React.useEffect(() => {
    fetchMemberGrowth(30);
    fetchLevelDistribution();
  }, [fetchMemberGrowth, fetchLevelDistribution]);

  const COLORS = ['#1e3a5f', '#f97316', '#10b981', '#8b5cf6'];

  const totalMembers = memberGrowth.length > 0 ? memberGrowth[memberGrowth.length - 1]?.total || 0 : 0;
  const newMembers = memberGrowth.reduce((sum, d) => sum + d.new, 0);
  const avgGrowth = memberGrowth.length > 1
    ? ((memberGrowth[memberGrowth.length - 1]?.total || 0) - (memberGrowth[0]?.total || 0)) / memberGrowth.length
    : 0;

  const columns = [
    {
      key: 'date',
      title: '日期',
      render: (record: any) => formatDate(record.date),
    },
    {
      key: 'new',
      title: '新增会员',
      render: (record: any) => (
        <span className="text-green-600 font-medium">+{record.new}</span>
      ),
    },
    {
      key: 'total',
      title: '会员总数',
      render: (record: any) => (
        <span className="font-medium">{record.total}</span>
      ),
    },
    {
      key: 'growth',
      title: '增长率',
      render: (record: any, index: number) => {
        if (index === 0) return <span className="text-gray-400">-</span>;
        const prevTotal = memberGrowth[index - 1]?.total || 0;
        if (prevTotal === 0) return <span className="text-gray-400">-</span>;
        const rate = ((record.total - prevTotal) / prevTotal) * 100;
        return (
          <Badge variant={rate >= 0 ? 'success' : 'danger'}>
            <TrendingUp className="w-3 h-3 mr-1" />
            {rate >= 0 ? '+' : ''}{rate.toFixed(2)}%
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">会员分析</h1>
        <p className="text-gray-500 mt-1">查看会员增长趋势、等级分布和复购分析</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="会员总数"
          value={totalMembers}
          icon={<Users className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="本月新增"
          value={newMembers}
          icon={<UserPlus className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="日均增长"
          value={`${avgGrowth.toFixed(1)}人`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="会员等级"
          value={levelDistribution.length}
          icon={<Award className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <Card.Header>
            <Card.Title>会员增长趋势（近30天）</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={memberGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="new"
                    name="新增会员"
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={{ fill: '#f97316' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="会员总数"
                    stroke="#1e3a5f"
                    strokeWidth={2}
                    dot={{ fill: '#1e3a5f' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>等级分布</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={levelDistribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percentage }) => `${name} ${percentage}%`}
                  >
                    {levelDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color || COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4">
              {levelDistribution.map((level, index) => (
                <div key={level.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className="w-3 h-3 rounded-full mr-2"
                      style={{ backgroundColor: level.color || COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm">{level.name}</span>
                  </div>
                  <span className="text-sm font-medium">{level.count}人</span>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <Card.Title>每日新增明细</Card.Title>
          </Card.Header>
          <Card.Body>
            <Table
              columns={columns}
              data={memberGrowth}
              loading={loading}
              rowKey="date"
              emptyText="暂无增长数据"
            />
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>复购分析</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="space-y-6">
              <div className="text-center py-8">
                <Repeat className="w-16 h-16 text-[#1e3a5f] mx-auto mb-4" />
                <p className="text-4xl font-bold text-gray-900">78.5%</p>
                <p className="text-gray-500 mt-2">总体复购率</p>
              </div>

              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: '普通会员', rate: 65 },
                      { name: '银卡会员', rate: 78 },
                      { name: '金卡会员', rate: 89 },
                      { name: '钻石会员', rate: 95 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`${value}%`, '复购率']}
                    />
                    <Bar
                      dataKey="rate"
                      name="复购率"
                      fill="#1e3a5f"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-[#1e3a5f]">3.2次</p>
                  <p className="text-sm text-gray-500">平均购买次数</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-[#f97316]">45天</p>
                  <p className="text-sm text-gray-500">平均复购周期</p>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};
