import React from 'react';
import {
  QrCode,
  Search,
  Check,
  X,
  CalendarClock,
  User,
  Clock,
  MapPin,
  Edit2,
  MessageSquare,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { DatePicker } from '../../components/ui/DatePicker';
import { useCheckinStore } from '../../store/useCheckinStore';
import { useCourseStore } from '../../store/useCourseStore';
import { useMemberStore } from '../../store/useMemberStore';
import { Checkin, Session } from '../../../shared/types';
import {
  formatDate,
  formatTime,
  formatDateTime,
  getCheckinStatusText,
  getCheckinStatusColor,
  getCourseTypeText,
  getCourseTypeColor,
} from '../../utils/format';
import { CHECKIN_STATUS_OPTIONS } from '../../utils/constants';

export const CheckinPage: React.FC = () => {
  const {
    checkins,
    sessionCheckins,
    pagination,
    loading,
    fetchCheckinHistory,
    fetchSessionCheckins,
    createCheckin,
    updateCheckinStatus,
  } = useCheckinStore();
  const { sessions, coaches, fetchTodaySessions, fetchSessionsByDate } = useCourseStore();
  const { members, fetchMembers } = useMemberStore();

  const [activeTab, setActiveTab] = React.useState<'checkin' | 'history'>('checkin');
  const [selectedSession, setSelectedSession] = React.useState<Session | null>(null);
  const [showQrModal, setShowQrModal] = React.useState(false);
  const [showMemberModal, setShowMemberModal] = React.useState(false);
  const [showStatusModal, setShowStatusModal] = React.useState(false);
  const [selectedCheckin, setSelectedCheckin] = React.useState<Checkin | null>(null);
  const [searchKeyword, setSearchKeyword] = React.useState('');
  const [selectedDate, setSelectedDate] = React.useState(formatDate(new Date()));
  const [statusFilter, setStatusFilter] = React.useState('');
  const [checkinType, setCheckinType] = React.useState<'checked' | 'leave' | 'makeup' | 'absent'>('checked');
  const [checkinRemark, setCheckinRemark] = React.useState('');
  const [selectedMemberId, setSelectedMemberId] = React.useState<number | null>(null);

  React.useEffect(() => {
    fetchTodaySessions();
    fetchMembers({ pageSize: 100 });
  }, [fetchTodaySessions, fetchMembers]);

  React.useEffect(() => {
    if (selectedSession) {
      fetchSessionCheckins(selectedSession.id);
    }
  }, [selectedSession, fetchSessionCheckins]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    fetchSessionsByDate(date);
  };

  const handleSearchMember = () => {
    fetchMembers({ keyword: searchKeyword || undefined, pageSize: 100 });
  };

  const handleQuickCheckin = async (memberId: number) => {
    if (!selectedSession) {
      alert('请先选择场次');
      return;
    }

    const success = await createCheckin({
      memberId,
      sessionId: selectedSession.id,
      status: checkinType,
      remark: checkinRemark || undefined,
    });

    if (success) {
      fetchSessionCheckins(selectedSession.id);
      setCheckinRemark('');
      setShowMemberModal(false);
      setSelectedMemberId(null);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedCheckin) return;

    const success = await updateCheckinStatus(
      selectedCheckin.id,
      checkinType,
      checkinRemark || undefined
    );

    if (success && selectedSession) {
      fetchSessionCheckins(selectedSession.id);
      setShowStatusModal(false);
      setCheckinRemark('');
    }
  };

  const openStatusModal = (checkin: Checkin) => {
    setSelectedCheckin(checkin);
    setCheckinType(checkin.status as any);
    setCheckinRemark(checkin.remark || '');
    setShowStatusModal(true);
  };

  const qrValue = selectedSession
    ? `${window.location.origin}/checkin/${selectedSession.id}`
    : '';

  const sessionColumns = [
    {
      key: 'course',
      title: '课程',
      render: (record: Session) => (
        <div>
          <p className="font-medium">{record.course?.name}</p>
          <Badge className={getCourseTypeColor(record.course?.type)}>
            {getCourseTypeText(record.course?.type)}
          </Badge>
        </div>
      ),
    },
    {
      key: 'coach',
      title: '教练',
      render: (record: Session) => {
        const coach = coaches.find((c) => c.id === record.coachId);
        return coach ? coach.name : '-';
      },
    },
    {
      key: 'time',
      title: '时间',
      render: (record: Session) => (
        <div>
          <p className="font-medium">{formatDate(record.date)}</p>
          <p className="text-sm text-gray-500">
            {formatTime(record.startTime)} - {formatTime(record.endTime)}
          </p>
        </div>
      ),
    },
    {
      key: 'venue',
      title: '场地',
      render: (record: Session) => (
        <div className="flex items-center">
          <MapPin className="w-4 h-4 mr-1 text-gray-400" />
          <span>{record.venue || '-'}</span>
        </div>
      ),
    },
    {
      key: 'capacity',
      title: '签到',
      render: (record: Session) => (
        <span>
          {record.checkedInCount || 0}/{record.capacity || 0}
        </span>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: '150px',
      render: (record: Session) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant={selectedSession?.id === record.id ? 'primary' : 'secondary'}
            onClick={() => setSelectedSession(record)}
          >
            {selectedSession?.id === record.id ? '已选中' : '选择'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<QrCode className="w-4 h-4" />}
            onClick={() => setShowQrModal(true)}
            disabled={!selectedSession || selectedSession.id !== record.id}
          >
            二维码
          </Button>
        </div>
      ),
    },
  ];

  const checkinColumns = [
    {
      key: 'member',
      title: '会员',
      render: (record: Checkin) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white mr-3">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="font-medium">{record.member?.name}</p>
            <p className="text-sm text-gray-500">{record.member?.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      title: '签到状态',
      render: (record: Checkin) => (
        <Badge className={getCheckinStatusColor(record.status)}>
          {getCheckinStatusText(record.status)}
        </Badge>
      ),
    },
    {
      key: 'checkinTime',
      title: '签到时间',
      render: (record: Checkin) =>
        record.checkinTime ? formatDateTime(record.checkinTime) : '-',
    },
    {
      key: 'remainingSessions',
      title: '剩余课时',
      render: (record: Checkin) => `${record.remainingSessions || 0}节`,
    },
    {
      key: 'remark',
      title: '备注',
      render: (record: Checkin) => record.remark || '-',
    },
    {
      key: 'actions',
      title: '操作',
      width: '100px',
      render: (record: Checkin) => (
        <Button
          size="sm"
          variant="ghost"
          icon={<Edit2 className="w-4 h-4" />}
          onClick={() => openStatusModal(record)}
        >
          修改
        </Button>
      ),
    },
  ];

  const historyColumns = [
    {
      key: 'member',
      title: '会员',
      render: (record: Checkin) => (
        <div>
          <p className="font-medium">{record.member?.name}</p>
          <p className="text-sm text-gray-500">{record.member?.phone}</p>
        </div>
      ),
    },
    {
      key: 'course',
      title: '课程',
      render: (record: Checkin) => record.session?.course?.name || '-',
    },
    {
      key: 'status',
      title: '状态',
      render: (record: Checkin) => (
        <Badge className={getCheckinStatusColor(record.status)}>
          {getCheckinStatusText(record.status)}
        </Badge>
      ),
    },
    {
      key: 'date',
      title: '日期',
      render: (record: Checkin) =>
        record.checkinTime ? formatDate(record.checkinTime) : '-',
    },
    {
      key: 'time',
      title: '时间',
      render: (record: Checkin) =>
        record.checkinTime ? formatTime(record.checkinTime) : '-',
    },
    {
      key: 'remark',
      title: '备注',
      render: (record: Checkin) => record.remark || '-',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">场次签到</h1>
          <p className="text-gray-500 mt-1">管理会员签到、请假、补课和爽约</p>
        </div>
      </div>

      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'checkin' ? 'bg-white text-[#1e3a5f] shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('checkin')}
        >
          签到管理
        </button>
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'history' ? 'bg-white text-[#1e3a5f] shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('history')}
        >
          签到历史
        </button>
      </div>

      {activeTab === 'checkin' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <Card.Header>
                <Card.Title className="flex items-center">
                  <CalendarClock className="w-5 h-5 mr-2" />
                  选择场次
                </Card.Title>
              </Card.Header>
              <Card.Body>
                <div className="mb-4">
                  <DatePicker
                    label="选择日期"
                    value={selectedDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                  />
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {sessions.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Clock className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>当日暂无场次</p>
                    </div>
                  ) : (
                    sessions.map((session) => (
                      <div
                        key={session.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedSession?.id === session.id ? 'border-[#1e3a5f] bg-[#1e3a5f]/5' : 'border-gray-200 hover:border-[#1e3a5f]/50'}`}
                        onClick={() => setSelectedSession(session)}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{session.course?.name}</p>
                            <p className="text-sm text-gray-500 mt-1">
                              {formatTime(session.startTime)} - {formatTime(session.endTime)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {session.venue || '未安排场地'}
                            </p>
                          </div>
                          <Badge className={getCourseTypeColor(session.course?.type)}>
                            {getCourseTypeText(session.course?.type)}
                          </Badge>
                        </div>
                        <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between text-sm">
                          <span className="text-gray-500">
                            教练: {coaches.find((c) => c.id === session.coachId)?.name || '-'}
                          </span>
                          <span className="text-gray-500">
                            {session.checkedInCount || 0}/{session.capacity || 0} 人
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <Card>
              <Card.Header>
                <div className="flex items-center justify-between">
                  <Card.Title>
                    {selectedSession
                      ? `${selectedSession.course?.name} - 签到列表`
                      : '请先选择场次'}
                  </Card.Title>
                  <div className="flex space-x-2">
                    <Button
                      variant="secondary"
                      icon={<QrCode className="w-4 h-4" />}
                      onClick={() => setShowQrModal(true)}
                      disabled={!selectedSession}
                    >
                      签到二维码
                    </Button>
                    <Button
                      variant="success"
                      icon={<User className="w-4 h-4" />}
                      onClick={() => setShowMemberModal(true)}
                      disabled={!selectedSession}
                    >
                      手动签到
                    </Button>
                  </div>
                </div>
              </Card.Header>
              <Card.Body>
                {selectedSession ? (
                  <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">日期：</span>
                        <span className="font-medium">{formatDate(selectedSession.date)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">时间：</span>
                        <span className="font-medium">
                          {formatTime(selectedSession.startTime)} - {formatTime(selectedSession.endTime)}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">场地：</span>
                        <span className="font-medium">{selectedSession.venue || '-'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">已签到：</span>
                        <span className="font-medium text-green-600">
                          {sessionCheckins.filter((c) => c.status === 'checked').length}/
                          {selectedSession.capacity}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : null}

                <Table
                  columns={checkinColumns}
                  data={sessionCheckins}
                  loading={loading}
                  rowKey="id"
                  emptyText={selectedSession ? '暂无签到记录' : '请选择场次查看签到列表'}
                />
              </Card.Body>
            </Card>

            {selectedSession && (
              <Card>
                <Card.Header>
                  <Card.Title className="flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2" />
                    快捷操作
                  </Card.Title>
                </Card.Header>
                <Card.Body>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Select
                      label="签到类型"
                      options={CHECKIN_STATUS_OPTIONS}
                      value={checkinType}
                      onChange={(e) => setCheckinType(e.target.value as any)}
                    />
                    <div className="col-span-2">
                      <Input
                        label="备注信息"
                        value={checkinRemark}
                        onChange={(e) => setCheckinRemark(e.target.value)}
                        placeholder="输入备注..."
                      />
                    </div>
                  </div>
                </Card.Body>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <Card>
          <Card.Body>
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="w-64">
                <Input
                  placeholder="搜索会员姓名、手机号"
                  search
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchMember()}
                />
              </div>
              <div className="w-48">
                <Select
                  placeholder="签到状态"
                  options={CHECKIN_STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                />
              </div>
              <DatePicker
                label="开始日期"
                className="w-48"
                onChange={(e) =>
                  fetchCheckinHistory({
                    startDate: e.target.value || undefined,
                    page: 1,
                  })
                }
              />
              <DatePicker
                label="结束日期"
                className="w-48"
                onChange={(e) =>
                  fetchCheckinHistory({
                    endDate: e.target.value || undefined,
                    page: 1,
                  })
                }
              />
              <Button
                onClick={handleSearchMember}
                icon={<Search className="w-4 h-4" />}
              >
                搜索
              </Button>
            </div>

            <Table
              columns={historyColumns}
              data={checkins}
              loading={loading}
              rowKey="id"
              pagination={{
                current: pagination.page,
                pageSize: pagination.pageSize,
                total: pagination.total,
                onChange: (page) => fetchCheckinHistory({ page }),
              }}
              emptyText="暂无签到历史"
            />
          </Card.Body>
        </Card>
      )}

      <Modal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title="签到二维码"
        size="sm"
      >
        <div className="flex flex-col items-center">
          <div className="p-4 bg-white border border-gray-200 rounded-lg mb-4">
            {selectedSession && (
              <QRCodeCanvas
                value={qrValue}
                size={256}
                level="H"
                includeMargin
              />
            )}
          </div>
          <p className="text-sm text-gray-500 mb-2">
            请让会员扫描二维码完成签到
          </p>
          <p className="text-sm font-medium">
            {selectedSession?.course?.name} - {formatDate(selectedSession?.date || '')}
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        title="选择会员签到"
        size="lg"
      >
        <div className="mb-4">
          <Input
            placeholder="搜索会员姓名、手机号"
            search
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchMember()}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
          {members.map((member) => (
            <div
              key={member.id}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedMemberId === member.id ? 'border-[#1e3a5f] bg-[#1e3a5f]/5' : 'border-gray-200 hover:border-[#1e3a5f]/50'}`}
              onClick={() => setSelectedMemberId(member.id)}
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white mr-3">
                  <User className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{member.name}</p>
                  <p className="text-sm text-gray-500">{member.phone}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    剩余课时: {member.remainingSessions} | 余额: ¥{member.balance.toFixed(2)}
                  </p>
                </div>
                {selectedMemberId === member.id && (
                  <Check className="w-6 h-6 text-[#1e3a5f]" />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <Button variant="secondary" onClick={() => setShowMemberModal(false)}>
            取消
          </Button>
          <Button
            variant="success"
            onClick={() => selectedMemberId && handleQuickCheckin(selectedMemberId)}
            disabled={!selectedMemberId}
          >
            确认{getCheckinStatusText(checkinType)}
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        title="修改签到状态"
        size="md"
      >
        {selectedCheckin && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-medium">{selectedCheckin.member?.name}</p>
              <p className="text-sm text-gray-500">{selectedCheckin.member?.phone}</p>
            </div>

            <Select
              label="签到状态"
              options={CHECKIN_STATUS_OPTIONS}
              value={checkinType}
              onChange={(e) => setCheckinType(e.target.value as any)}
            />

            <Textarea
              label="备注信息"
              value={checkinRemark}
              onChange={(e) => setCheckinRemark(e.target.value)}
              placeholder="输入备注信息..."
            />
          </div>
        )}

        <div className="flex justify-end space-x-3 mt-6">
          <Button variant="secondary" onClick={() => setShowStatusModal(false)}>
            取消
          </Button>
          <Button onClick={handleUpdateStatus}>保存修改</Button>
        </div>
      </Modal>
    </div>
  );
};
