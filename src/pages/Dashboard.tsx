import React from 'react';
import {
  Users,
  CalendarCheck,
  DollarSign,
  UserPlus,
  Repeat,
  BookOpen,
  Clock,
} from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { useStatsStore } from '../store/useStatsStore';
import { useMemberStore } from '../store/useMemberStore';
import { useCourseStore } from '../store/useCourseStore';
import { formatMoney, formatDate, formatTime, getCourseTypeText, getCourseTypeColor } from '../utils/format';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export const Dashboard: React.FC = () => {
  const {
    overview,
    memberGrowth,
    levelDistribution,
    monthlyRevenue,
    fetchOverview,
    fetchMemberGrowth,
    fetchLevelDistribution,
    fetchMonthlyRevenue,
    loading,
  } = useStatsStore();
  const { reminders, fetchReminders } = useMemberStore();
  const { sessions, fetchTodaySessions } = useCourseStore();

  React.useEffect(() => {
    fetchOverview();
    fetchMemberGrowth(7);
    fetchLevelDistribution();
    fetchMonthlyRevenue(6);
    fetchReminders();
    fetchTodaySessions();
  }, [
    fetchOverview,
    fetchMemberGrowth,
    fetchLevelDistribution,
    fetchMonthlyRevenue,
    fetchReminders,
    fetchTodaySessions,
  ]);

  const COLORS = ['#1e3a5f', '#f97316', '#10b981', '#8b5cf6'];

  const sessionColumns = [
    { key: 'courseName', title: '课程名称' },
    {
      key: 'type',
      title: '类型',
      render: (record: any) => (
        <Badge className={getCourseTypeColor(record.course?.type)}>
          {getCourseTypeText(record.course?.type)}
        </Badge>
      ),
    },
    { key: 'coachName', title: '教练' },
    {
      key: 'time',
      title: '时间',
      render: (record: any) => (
        <div>
          <p className="font-medium">{formatDate(record.date)}</p>
          <p className="text-sm text-gray-500">
            {formatTime(record.startTime)} - {formatTime(record.endTime)}
          </p>
        </div>
      ),
    },
    { key: 'venue', title: '场地' },
    {
      key: 'capacity',
      title: '报名',
      render: (record: any) => (
        <span>
          {record.checkedInCount || 0}/{record.capacity || 0}
        </span>
      ),
    },
  ];

  const reminderColumns = [
    {
      key: 'type',
      title: '类型',
      render: (record: any) => {
        const colorMap: Record<string, 'danger' | 'warning' | 'orange'> = {
          expire: 'danger',
          low_balance: 'warning',
          absent: 'orange',
        };
        const textMap: Record<string, string> = {
          expire: '到期提醒',
          low_balance: '余额不足',
          absent: '连续缺席',
        };
        return <Badge variant={colorMap[record.type]}>{textMap[record.type]}</Badge>;
      },
    },
    { key: 'memberName', title: '会员' },
    { key: 'message', title: '提醒内容' },
    {
      key: 'date',
      title: '日期',
      render: (record: any) => formatDate(record.date),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">数据概览</h1>
        <p className="text-gray-500 mt-1">查看今日运营数据和关键指标</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="今日签到"
          value={overview?.todayCheckins || 0}
          icon={<CalendarCheck className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="今日营收"
          value={formatMoney(overview?.todayRevenue || 0)}
          icon={<DollarSign className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="本月新增会员"
          value={overview?.newMembersThisMonth || 0}
          icon={<UserPlus className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="复购率"
          value={`${(overview?.repeatPurchaseRate || 0).toFixed(1)}%`}
          icon={<Repeat className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="会员总数"
          value={overview?.totalMembers || 0}
          icon={<Users className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="活跃会员"
          value={overview?.activeMembers || 0}
          icon={<Users className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="课程总数"
          value={overview?.totalCourses || 0}
          icon={<BookOpen className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="今日场次"
          value={overview?.todaySessions || 0}
          icon={<Clock className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <Card.Title>会员增长趋势</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="h-72">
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
            <Card.Title>月度营收</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="h-72">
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
                  <Bar
                    dataKey="revenue"
                    name="营收"
                    fill="#1e3a5f"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card.Body>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <Card.Header>
            <Card.Title>会员等级分布</Card.Title>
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
          </Card.Body>
        </Card>

        <Card className="lg:col-span-2">
          <Card.Header>
            <Card.Title>今日场次</Card.Title>
          </Card.Header>
          <Card.Body>
            <Table
              columns={sessionColumns}
              data={sessions}
              loading={loading}
              rowKey="id"
              emptyText="今日暂无场次安排"
            />
          </Card.Body>
        </Card>
      </div>

      <Card>
        <Card.Header>
          <Card.Title>待处理提醒</Card.Title>
        </Card.Header>
        <Card.Body>
          <Table
            columns={reminderColumns}
            data={reminders}
            rowKey="memberId"
            emptyText="暂无待处理提醒"
          />
        </Card.Body>
      </Card>
    </div>
  );
};
