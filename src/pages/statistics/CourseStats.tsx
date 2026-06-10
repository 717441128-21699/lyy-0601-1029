import React from 'react';
import {
  BookOpen,
  Users,
  TrendingUp,
  Target,
  CalendarDays,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { useStatsStore } from '../../store/useStatsStore';
import {
  formatMoney,
  getCourseTypeText,
  getCourseTypeColor,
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
  LineChart,
  Line,
} from 'recharts';

export const CourseStats: React.FC = () => {
  const { courseStats, loading, fetchCourseStats } = useStatsStore();

  React.useEffect(() => {
    fetchCourseStats();
  }, [fetchCourseStats]);

  const chartData = courseStats.map((course) => ({
    name: course.name,
    报名人数: course.enrollmentCount,
    容量: course.capacity,
    满班率: course.fillRate,
  }));

  const columns = [
    {
      key: 'course',
      title: '课程名称',
      render: (record: any) => (
        <div>
          <p className="font-medium">{record.name}</p>
          <Badge className={getCourseTypeColor(record.type)}>
            {getCourseTypeText(record.type)}
          </Badge>
        </div>
      ),
    },
    {
      key: 'enrollment',
      title: '报名情况',
      render: (record: any) => (
        <div>
          <p className="font-medium">
            {record.enrollmentCount}/{record.capacity}人
          </p>
          <p className="text-sm text-gray-500">
            剩余 {record.capacity - record.enrollmentCount} 个名额
          </p>
        </div>
      ),
    },
    {
      key: 'fillRate',
      title: '满班率',
      render: (record: any) => {
        const rate = record.fillRate;
        const getVariant = (r: number) => {
          if (r >= 90) return 'success';
          if (r >= 70) return 'warning';
          return 'danger';
        };
        return (
          <div>
            <Badge variant={getVariant(rate) as any}>
              <Target className="w-3 h-3 mr-1" />
              {rate.toFixed(1)}%
            </Badge>
            <div className="w-24 h-2 bg-gray-200 rounded-full mt-2">
              <div
                className="h-full bg-[#1e3a5f] rounded-full"
                style={{ width: `${Math.min(100, rate)}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: 'attendanceRate',
      title: '出勤率',
      render: (record: any) => {
        const rate = record.attendanceRate;
        const getVariant = (r: number) => {
          if (r >= 90) return 'success';
          if (r >= 70) return 'warning';
          return 'danger';
        };
        return (
          <div>
            <Badge variant={getVariant(rate) as any}>
              <CheckCircle2 className="w-3 h-3 mr-1" />
              {rate.toFixed(1)}%
            </Badge>
            <div className="w-24 h-2 bg-gray-200 rounded-full mt-2">
              <div
                className="h-full bg-green-500 rounded-full"
                style={{ width: `${Math.min(100, rate)}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: 'totalSessions',
      title: '总场次',
      render: (record: any) => (
        <div className="flex items-center">
          <CalendarDays className="w-4 h-4 mr-1 text-gray-400" />
          <span>{record.totalSessions}节</span>
        </div>
      ),
    },
    {
      key: 'totalAttendance',
      title: '总签到',
      render: (record: any) => (
        <div className="flex items-center">
          <Users className="w-4 h-4 mr-1 text-gray-400" />
          <span>{record.totalAttendance}人</span>
        </div>
      ),
    },
    {
      key: 'price',
      title: '价格',
      render: (record: any) => formatMoney(record.price),
    },
  ];

  const avgFillRate =
    courseStats.length > 0
      ? courseStats.reduce((sum, c) => sum + c.fillRate, 0) / courseStats.length
      : 0;
  const avgAttendanceRate =
    courseStats.length > 0
      ? courseStats.reduce((sum, c) => sum + c.attendanceRate, 0) / courseStats.length
      : 0;
  const totalEnrollments = courseStats.reduce((sum, c) => sum + c.enrollmentCount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">课程统计</h1>
        <p className="text-gray-500 mt-1">查看课程满班率、出勤率和报名情况</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="课程总数"
          value={courseStats.length}
          icon={<BookOpen className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="总报名人数"
          value={totalEnrollments}
          icon={<Users className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="平均满班率"
          value={`${avgFillRate.toFixed(1)}%`}
          icon={<Target className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="平均出勤率"
          value={`${avgAttendanceRate.toFixed(1)}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <Card.Title>课程报名对比</Card.Title>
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
                  <Bar dataKey="报名人数" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="容量" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>满班率趋势</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [`${value.toFixed(1)}%`, '满班率']}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="满班率"
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={{ fill: '#f97316' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card.Body>
        </Card>
      </div>

      <Card>
        <Card.Header>
          <Card.Title>课程详细数据</Card.Title>
        </Card.Header>
        <Card.Body>
          <Table
            columns={columns}
            data={courseStats}
            loading={loading}
            rowKey="id"
            emptyText="暂无课程数据"
          />
        </Card.Body>
      </Card>
    </div>
  );
};
