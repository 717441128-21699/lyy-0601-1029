import React from 'react';
import {
  UserCheck,
  Clock,
  DollarSign,
  BookOpen,
  Users,
  Award,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { useStatsStore } from '../../store/useStatsStore';
import { formatMoney } from '../../utils/format';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export const CoachStats: React.FC = () => {
  const { coachStats, loading, fetchCoachStats } = useStatsStore();

  React.useEffect(() => {
    fetchCoachStats();
  }, [fetchCoachStats]);

  const chartData = coachStats.map((coach) => ({
    name: coach.name,
    课时数: coach.totalHours,
    签到人数: coach.totalCheckins,
    营收: coach.revenue,
  }));

  const columns = [
    {
      key: 'coach',
      title: '教练',
      render: (record: any) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white mr-3">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="font-medium">{record.name}</p>
            <p className="text-sm text-gray-500">{record.specialty}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'hourlyRate',
      title: '时薪',
      render: (record: any) => formatMoney(record.hourlyRate),
    },
    {
      key: 'totalCourses',
      title: '负责课程',
      render: (record: any) => (
        <div className="flex items-center">
          <BookOpen className="w-4 h-4 mr-1 text-gray-400" />
          <span>{record.totalCourses}门</span>
        </div>
      ),
    },
    {
      key: 'totalSessions',
      title: '课时数',
      render: (record: any) => (
        <div className="flex items-center">
          <Clock className="w-4 h-4 mr-1 text-gray-400" />
          <span>{record.totalHours}小时</span>
        </div>
      ),
    },
    {
      key: 'totalCheckins',
      title: '签到人次',
      render: (record: any) => (
        <div className="flex items-center">
          <Users className="w-4 h-4 mr-1 text-gray-400" />
          <span>{record.totalCheckins}人</span>
        </div>
      ),
    },
    {
      key: 'revenue',
      title: '创造营收',
      render: (record: any) => (
        <span className="font-medium text-green-600">
          {formatMoney(record.revenue)}
        </span>
      ),
    },
    {
      key: 'efficiency',
      title: '效率评分',
      render: (record: any) => {
        const avgAttendance = record.totalCheckins / Math.max(record.totalSessions, 1);
        const score = Math.min(100, Math.round(avgAttendance * 10));
        const getVariant = (s: number) => {
          if (s >= 80) return 'success';
          if (s >= 60) return 'warning';
          return 'danger';
        };
        return (
          <Badge variant={getVariant(score) as any}>
            <Award className="w-3 h-3 mr-1" />
            {score}分
          </Badge>
        );
      },
    },
  ];

  const totalHours = coachStats.reduce((sum, c) => sum + c.totalHours, 0);
  const totalRevenue = coachStats.reduce((sum, c) => sum + c.revenue, 0);
  const totalCheckins = coachStats.reduce((sum, c) => sum + c.totalCheckins, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">教练统计</h1>
        <p className="text-gray-500 mt-1">查看教练课时、签到和营收统计</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="总课时"
          value={`${totalHours}小时`}
          icon={<Clock className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="总签到人次"
          value={totalCheckins}
          icon={<Users className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="总营收"
          value={formatMoney(totalRevenue)}
          icon={<DollarSign className="w-6 h-6" />}
          color="orange"
        />
      </div>

      <Card>
        <Card.Header>
          <Card.Title>教练业绩对比</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="课时数" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                <Bar dataKey="签到人数" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>教练详细数据</Card.Title>
        </Card.Header>
        <Card.Body>
          <Table
            columns={columns}
            data={coachStats}
            loading={loading}
            rowKey="id"
            emptyText="暂无教练数据"
          />
        </Card.Body>
      </Card>
    </div>
  );
};
