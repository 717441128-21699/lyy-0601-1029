import React from 'react';
import { Plus, Search, Edit2, Trash2, Users, CalendarDays, MapPin } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useCourseStore } from '../../store/useCourseStore';
import { Course, Session, Enrollment } from '../../../shared/types';
import {
  formatMoney,
  getCourseTypeText,
  getCourseTypeColor,
  formatDate,
  formatTime,
} from '../../utils/format';
import { COURSE_TYPE_OPTIONS } from '../../utils/constants';

export const CourseList: React.FC = () => {
  const {
    courses,
    coaches,
    sessions,
    enrollments,
    pagination,
    loading,
    fetchCourses,
    fetchCoaches,
    fetchTodaySessions,
    fetchCourseEnrollments,
    createCourse,
    updateCourse,
    deleteCourse,
    enrollMember,
    cancelEnrollment,
  } = useCourseStore();

  const [keyword, setKeyword] = React.useState('');
  const [type, setType] = React.useState('');
  const [showModal, setShowModal] = React.useState(false);
  const [showEnrollModal, setShowEnrollModal] = React.useState(false);
  const [selectedCourse, setSelectedCourse] = React.useState<Course | null>(null);
  const [editingCourse, setEditingCourse] = React.useState<Course | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);
  const [selectedMemberId, setSelectedMemberId] = React.useState<number | ''>('');
  const [activeTab, setActiveTab] = React.useState<'courses' | 'sessions'>('courses');

  const [formData, setFormData] = React.useState({
    name: '',
    type: '' as 'group' | 'private' | 'activity' | '',
    coachId: '' as number | '',
    capacity: 0,
    price: 0,
    sessions: 0,
    duration: 60,
    description: '',
    venue: '',
  });

  React.useEffect(() => {
    fetchCoaches();
    fetchCourses();
    fetchTodaySessions();
  }, [fetchCourses, fetchCoaches, fetchTodaySessions]);

  const handleSearch = () => {
    fetchCourses({
      keyword: keyword || undefined,
      type: type || undefined,
      page: 1,
    });
  };

  const handlePageChange = (page: number) => {
    fetchCourses({
      keyword: keyword || undefined,
      type: type || undefined,
      page,
    });
  };

  const openCreateModal = () => {
    setEditingCourse(null);
    setFormData({
      name: '',
      type: '',
      coachId: '',
      capacity: 0,
      price: 0,
      sessions: 0,
      duration: 60,
      description: '',
      venue: '',
    });
    setShowModal(true);
  };

  const openEditModal = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      name: course.name,
      type: course.type,
      coachId: course.coachId || '',
      capacity: course.capacity,
      price: course.price,
      sessions: course.totalSessions,
      duration: course.duration,
      description: course.description || '',
      venue: course.venue || '',
    });
    setShowModal(true);
  };

  const openEnrollModal = async (course: Course) => {
    setSelectedCourse(course);
    await fetchCourseEnrollments(course.id);
    setShowEnrollModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.type) {
      alert('请填写课程名称和类型');
      return;
    }

    const data = {
      ...formData,
      coachId: formData.coachId || undefined,
      totalSessions: formData.sessions,
    };

    let success;
    if (editingCourse) {
      success = await updateCourse(editingCourse.id, data);
    } else {
      success = await createCourse(data);
    }

    if (success) {
      setShowModal(false);
      handleSearch();
    }
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (deletingId) {
      const success = await deleteCourse(deletingId);
      if (success) {
        setShowDeleteDialog(false);
        setDeletingId(null);
        handleSearch();
      }
    }
  };

  const handleEnroll = async () => {
    if (!selectedCourse || !selectedMemberId) {
      alert('请选择会员');
      return;
    }

    const success = await enrollMember(selectedCourse.id, Number(selectedMemberId));
    if (success) {
      await fetchCourseEnrollments(selectedCourse.id);
      setSelectedMemberId('');
    }
  };

  const courseColumns = [
    {
      key: 'name',
      title: '课程名称',
      render: (record: Course) => (
        <div>
          <p className="font-medium">{record.name}</p>
          <p className="text-sm text-gray-500">{record.description}</p>
        </div>
      ),
    },
    {
      key: 'type',
      title: '类型',
      render: (record: Course) => (
        <Badge className={getCourseTypeColor(record.type)}>
          {getCourseTypeText(record.type)}
        </Badge>
      ),
    },
    {
      key: 'coach',
      title: '教练',
      render: (record: Course) => {
        const coach = coaches.find((c) => c.id === record.coachId);
        return coach ? coach.name : '-';
      },
    },
    {
      key: 'capacity',
      title: '名额',
      render: (record: Course) => (
        <div className="flex items-center">
          <Users className="w-4 h-4 mr-1 text-gray-400" />
          <span>
            {record.enrollmentCount || 0}/{record.capacity}
          </span>
        </div>
      ),
    },
    {
      key: 'price',
      title: '价格',
      render: (record: Course) => formatMoney(record.price),
    },
    {
      key: 'sessions',
      title: '总课时',
      render: (record: Course) => `${record.totalSessions}节`,
    },
    {
      key: 'venue',
      title: '场地',
      render: (record: Course) => (
        <div className="flex items-center">
          <MapPin className="w-4 h-4 mr-1 text-gray-400" />
          <span>{record.venue || '-'}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: '180px',
      render: (record: Course) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="success"
            onClick={() => openEnrollModal(record)}
          >
            报名
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<Edit2 className="w-4 h-4" />}
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>
          <Button
            size="sm"
            variant="danger"
            icon={<Trash2 className="w-4 h-4" />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  const sessionColumns = [
    {
      key: 'courseName',
      title: '课程名称',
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
      key: 'date',
      title: '日期',
      render: (record: Session) => (
        <div className="flex items-center">
          <CalendarDays className="w-4 h-4 mr-1 text-gray-400" />
          <span>{formatDate(record.date)}</span>
        </div>
      ),
    },
    {
      key: 'time',
      title: '时间',
      render: (record: Session) => (
        <span>
          {formatTime(record.startTime)} - {formatTime(record.endTime)}
        </span>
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
  ];

  const enrollmentColumns = [
    {
      key: 'memberName',
      title: '会员姓名',
      render: (record: Enrollment) => record.member?.name || '-',
    },
    {
      key: 'memberPhone',
      title: '手机号',
      render: (record: Enrollment) => record.member?.phone || '-',
    },
    {
      key: 'remainingSessions',
      title: '剩余课时',
      render: (record: Enrollment) => `${record.remainingSessions}节`,
    },
    {
      key: 'enrolledAt',
      title: '报名时间',
      render: (record: Enrollment) => formatDate(record.enrolledAt),
    },
    {
      key: 'actions',
      title: '操作',
      width: '100px',
      render: (record: Enrollment) => (
        <Button
          size="sm"
          variant="danger"
          onClick={() => cancelEnrollment(record.id)}
        >
          取消
        </Button>
      ),
    },
  ];

  // For demo purposes, create a list of members from enrollments
  const memberOptions = React.useMemo(() => {
    const uniqueMembers = new Map<number, { id: number; name: string; phone: string }>();
    enrollments.forEach((e) => {
      if (e.member) {
        uniqueMembers.set(e.member.id, {
          id: e.member.id,
          name: e.member.name,
          phone: e.member.phone,
        });
      }
    });
    return Array.from(uniqueMembers.values()).map((m) => ({
      value: m.id,
      label: `${m.name} (${m.phone})`,
    }));
  }, [enrollments]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">课程报名</h1>
          <p className="text-gray-500 mt-1">管理课程安排和会员报名</p>
        </div>
        <Button icon={<Plus className="w-5 h-5" />} onClick={openCreateModal}>
          新建课程
        </Button>
      </div>

      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'courses' ? 'bg-white text-[#1e3a5f] shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('courses')}
        >
          课程管理
        </button>
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'sessions' ? 'bg-white text-[#1e3a5f] shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('sessions')}
        >
          今日场次
        </button>
      </div>

      {activeTab === 'courses' ? (
        <Card>
          <Card.Body>
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="w-64">
                <Input
                  placeholder="搜索课程名称"
                  search
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="w-48">
                <Select
                  placeholder="课程类型"
                  options={COURSE_TYPE_OPTIONS}
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                />
              </div>
              <Button onClick={handleSearch} icon={<Search className="w-4 h-4" />}>
                搜索
              </Button>
            </div>

            <Table
              columns={courseColumns}
              data={courses}
              loading={loading}
              rowKey="id"
              pagination={{
                current: pagination.page,
                pageSize: pagination.pageSize,
                total: pagination.total,
                onChange: handlePageChange,
              }}
              emptyText="暂无课程数据"
            />
          </Card.Body>
        </Card>
      ) : (
        <Card>
          <Card.Body>
            <Table
              columns={sessionColumns}
              data={sessions}
              loading={loading}
              rowKey="id"
              emptyText="今日暂无场次"
            />
          </Card.Body>
        </Card>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingCourse ? '编辑课程' : '新建课程'}
        size="lg"
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="课程名称"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <Select
            label="课程类型"
            options={COURSE_TYPE_OPTIONS}
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as 'group' | 'private' | 'activity' | '' })}
          />
          <Select
            label="授课教练"
            options={coaches.map((c) => ({
              value: c.id,
              label: `${c.name} - ${c.specialty}`,
            }))}
            value={formData.coachId}
            onChange={(e) => setFormData({ ...formData, coachId: Number(e.target.value) || '' })}
          />
          <Input
            label="场地"
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            placeholder="如：羽毛球馆1号场"
          />
          <Input
            label="最大名额"
            type="number"
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
          />
          <Input
            label="课程价格"
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
          />
          <Input
            label="总课时"
            type="number"
            value={formData.sessions}
            onChange={(e) => setFormData({ ...formData, sessions: Number(e.target.value) })}
          />
          <Input
            label="课时时长(分钟)"
            type="number"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
          />
          <div className="col-span-2">
            <Textarea
              label="课程描述"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="描述课程内容、适合人群等..."
            />
          </div>
        </div>
        <div className="flex justify-end space-x-3 mt-6">
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>{editingCourse ? '保存修改' : '创建课程'}</Button>
        </div>
      </Modal>

      <Modal
        isOpen={showEnrollModal}
        onClose={() => setShowEnrollModal(false)}
        title={`课程报名 - ${selectedCourse?.name}`}
        size="lg"
      >
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-500">课程类型：</span>
              <Badge className={getCourseTypeColor(selectedCourse?.type || '')}>
                {getCourseTypeText(selectedCourse?.type || '')}
              </Badge>
            </div>
            <div>
              <span className="text-gray-500">价格：</span>
              <span className="font-medium">{formatMoney(selectedCourse?.price || 0)}</span>
            </div>
            <div>
              <span className="text-gray-500">名额：</span>
              <span className="font-medium">
                {selectedCourse?.enrollmentCount || 0}/{selectedCourse?.capacity}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <Select
              label="选择会员"
              options={memberOptions}
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(Number(e.target.value) || '')}
              placeholder="请选择要报名的会员"
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleEnroll}>确认报名</Button>
          </div>
        </div>

        <h4 className="font-medium mb-3">已报名会员 ({enrollments.length}人)</h4>
        <Table
          columns={enrollmentColumns}
          data={enrollments}
          rowKey="id"
          emptyText="暂无报名会员"
        />
      </Modal>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setDeletingId(null);
        }}
        onConfirm={confirmDelete}
        title="确认删除"
        message="确定要删除该课程吗？此操作不可恢复。"
        confirmText="删除"
        confirmVariant="danger"
      />
    </div>
  );
};
