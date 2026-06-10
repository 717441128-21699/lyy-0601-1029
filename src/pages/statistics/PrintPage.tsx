import React from 'react';
import {
  Printer,
  Search,
  CalendarDays,
  MapPin,
  Clock,
  User,
  Download,
  FileText,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DatePicker } from '../../components/ui/DatePicker';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { useStatsStore } from '../../store/useStatsStore';
import { useCourseStore } from '../../store/useCourseStore';
import {
  formatDate,
  formatTime,
  getCheckinStatusText,
  getCheckinStatusColor,
  getCourseTypeText,
  getCourseTypeColor,
} from '../../utils/format';

export const PrintPage: React.FC = () => {
  const { printData, loading, fetchPrintData } = useStatsStore();
  const { sessions, fetchSessionsByDate } = useCourseStore();

  const [selectedDate, setSelectedDate] = React.useState(formatDate(new Date()));
  const [selectedSessionId, setSelectedSessionId] = React.useState<number | ''>('');
  const [showPrintPreview, setShowPrintPreview] = React.useState(false);

  React.useEffect(() => {
    fetchSessionsByDate(selectedDate);
  }, [selectedDate, fetchSessionsByDate]);

  const handleLoadData = () => {
    fetchPrintData({
      sessionId: selectedSessionId || undefined,
      date: selectedDate,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const sessionOptions = React.useMemo(() => {
    return sessions.map((s) => ({
      value: s.id,
      label: `${s.course?.name || '课程'} - ${formatTime(s.startTime)} - ${s.venue || ''}`,
    }));
  }, [sessions]);

  const columns = [
    {
      key: 'member',
      title: '会员姓名',
      width: '120px',
      render: (record: any) => (
        <div className="flex items-center">
          <div className="w-8 h-8 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white mr-2">
            <User className="w-4 h-4" />
          </div>
          <span>{record.name}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      title: '联系电话',
      width: '120px',
      render: (record: any) => record.phone,
    },
    {
      key: 'remainingSessions',
      title: '剩余课时',
      width: '80px',
      render: (record: any) => `${record.remainingSessions}节`,
    },
    {
      key: 'checkinStatus',
      title: '签到状态',
      width: '100px',
      render: (record: any) => (
        <Badge className={getCheckinStatusColor(record.checkinStatus)}>
          {getCheckinStatusText(record.checkinStatus)}
        </Badge>
      ),
    },
    {
      key: 'checkinTime',
      title: '签到时间',
      width: '120px',
      render: (record: any) => record.checkinTime || '-',
    },
    {
      key: 'signature',
      title: '会员签字',
      width: '150px',
      render: () => (
        <div className="border-b-2 border-dashed border-gray-300 pb-1">
          <span className="text-gray-400 text-sm">________________</span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">报表打印</h1>
          <p className="text-gray-500 mt-1">打印签到表和各类经营报表</p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="secondary"
            icon={<FileText className="w-4 h-4" />}
            onClick={() => setShowPrintPreview(!showPrintPreview)}
          >
            预览
          </Button>
          <Button
            icon={<Printer className="w-4 h-4" />}
            onClick={handlePrint}
            disabled={printData.length === 0}
          >
            打印
          </Button>
        </div>
      </div>

      <Card>
        <Card.Body>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="w-48">
              <DatePicker
                label="选择日期"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <div className="w-72">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                选择场次
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] transition-all duration-200"
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(Number(e.target.value) || '')}
              >
                <option value="">全部场次</option>
                {sessionOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <Button
              onClick={handleLoadData}
              icon={<Search className="w-4 h-4" />}
            >
              加载数据
            </Button>
            <Button
              variant="secondary"
              icon={<Download className="w-4 h-4" />}
              disabled={printData.length === 0}
            >
              导出Excel
            </Button>
          </div>
        </Card.Body>
      </Card>

      {printData.length > 0 ? (
        <div className="space-y-6">
          {printData.map((session) => (
            <Card key={session.sessionId} className="print:shadow-none print:border-gray-400">
              <Card.Header className="print:border-b-2 print:border-gray-400">
                <div className="flex items-center justify-between">
                  <div>
                    <Card.Title className="text-xl">{session.courseName}</Card.Title>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Badge className={getCourseTypeColor(session.courseType)}>
                          {getCourseTypeText(session.courseType)}
                        </Badge>
                      </div>
                      <div className="flex items-center">
                        <CalendarDays className="w-4 h-4 mr-1" />
                        {formatDate(session.sessionDate)}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {session.startTime} - {session.endTime}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {session.venue}
                      </div>
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-1" />
                        教练: {session.coachName}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">应到人数</p>
                    <p className="text-2xl font-bold text-[#1e3a5f]">
                      {session.members.length}人
                    </p>
                  </div>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="print:block">
                  <Table
                    columns={columns}
                    data={session.members}
                    rowKey="memberId"
                    emptyText="暂无会员报名"
                  />
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200 grid grid-cols-3 gap-8 print:border-t-2 print:border-gray-400">
                  <div>
                    <p className="text-sm text-gray-500 mb-2">填表人签字：</p>
                    <div className="border-b border-gray-400 pb-1">
                      <span className="text-gray-400">________________</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-2">教练签字：</p>
                    <div className="border-b border-gray-400 pb-1">
                      <span className="text-gray-400">________________</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-2">日期：</p>
                    <div className="border-b border-gray-400 pb-1">
                      <span className="text-gray-400">________________</span>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}

          <div className="flex justify-end space-x-3 print:hidden">
            <Button variant="secondary" onClick={() => window.print()}>
              打印
            </Button>
          </div>
        </div>
      ) : (
        <Card>
          <Card.Body className="flex flex-col items-center justify-center py-16">
            <Printer className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">请选择日期和场次加载数据</p>
            <p className="text-gray-400 text-sm mt-2">
              选择日期后点击"加载数据"按钮查看可打印的签到表
            </p>
          </Card.Body>
        </Card>
      )}

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print, .print * {
            visibility: visible;
          }
          .print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            size: A4;
            margin: 15mm;
          }
        }
      `}</style>
    </div>
  );
};
