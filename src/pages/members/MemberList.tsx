import React from 'react';
import { Plus, Search, Edit2, Trash2, User, CalendarDays } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DatePicker } from '../../components/ui/DatePicker';
import { Textarea } from '../../components/ui/Textarea';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useMemberStore } from '../../store/useMemberStore';
import { Member } from '../../../shared/types';
import {
  formatDate,
  formatPhone,
  getGenderText,
  formatMoney,
} from '../../utils/format';
import { GENDER_OPTIONS } from '../../utils/constants';

export const MemberList: React.FC = () => {
  const {
    members,
    levels,
    pagination,
    loading,
    fetchMembers,
    fetchLevels,
    createMember,
    updateMember,
    deleteMember,
  } = useMemberStore();

  const [keyword, setKeyword] = React.useState('');
  const [levelId, setLevelId] = React.useState<number | ''>('');
  const [showModal, setShowModal] = React.useState(false);
  const [editingMember, setEditingMember] = React.useState<Member | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);

  const [formData, setFormData] = React.useState({
    name: '',
    phone: '',
    gender: '' as 'male' | 'female' | '',
    birthday: '',
    levelId: '' as number | '',
    expireDate: '',
    balance: 0,
    remainingSessions: 0,
    remark: '',
  });

  React.useEffect(() => {
    fetchLevels();
    fetchMembers();
  }, [fetchMembers, fetchLevels]);

  const handleSearch = () => {
    fetchMembers({
      keyword: keyword || undefined,
      levelId: levelId || undefined,
      page: 1,
    });
  };

  const handlePageChange = (page: number) => {
    fetchMembers({
      keyword: keyword || undefined,
      levelId: levelId || undefined,
      page,
    });
  };

  const openCreateModal = () => {
    setEditingMember(null);
    setFormData({
      name: '',
      phone: '',
      gender: '',
      birthday: '',
      levelId: '',
      expireDate: '',
      balance: 0,
      remainingSessions: 0,
      remark: '',
    });
    setShowModal(true);
  };

  const openEditModal = (member: Member) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      phone: member.phone,
      gender: member.gender || '',
      birthday: member.birthday || '',
      levelId: member.levelId || '',
      expireDate: member.expireDate || '',
      balance: member.balance,
      remainingSessions: member.remainingSessions,
      remark: member.remark || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) {
      alert('请填写姓名和手机号');
      return;
    }

    const data = {
      ...formData,
      levelId: formData.levelId || undefined,
    };

    let success;
    if (editingMember) {
      success = await updateMember(editingMember.id, data);
    } else {
      success = await createMember(data);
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
      const success = await deleteMember(deletingId);
      if (success) {
        setShowDeleteDialog(false);
        setDeletingId(null);
        handleSearch();
      }
    }
  };

  const columns = [
    {
      key: 'avatar',
      title: '头像',
      width: '60px',
      render: () => (
        <div className="w-10 h-10 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white">
          <User className="w-5 h-5" />
        </div>
      ),
    },
    {
      key: 'name',
      title: '姓名',
      render: (record: Member) => (
        <div>
          <p className="font-medium">{record.name}</p>
          <p className="text-sm text-gray-500">{formatPhone(record.phone)}</p>
        </div>
      ),
    },
    {
      key: 'gender',
      title: '性别',
      render: (record: Member) => getGenderText(record.gender),
    },
    {
      key: 'level',
      title: '等级',
      render: (record: Member) => {
        const level = levels.find((l) => l.id === record.levelId);
        return level ? (
          <Badge
            className="border"
            style={{
              backgroundColor: level.color + '20',
              color: level.color,
              borderColor: level.color,
            }}
          >
            {level.name}
          </Badge>
        ) : (
          '-'
        );
      },
    },
    {
      key: 'balance',
      title: '余额',
      render: (record: Member) => formatMoney(record.balance),
    },
    {
      key: 'remainingSessions',
      title: '剩余课时',
      render: (record: Member) => (
        <span>
          {record.remainingSessions}
          {record.makeupSessions > 0 && (
            <span className="text-sm text-green-600 ml-1">
              (+{record.makeupSessions}补)
            </span>
          )}
        </span>
      ),
    },
    {
      key: 'expireDate',
      title: '到期日',
      render: (record: Member) =>
        record.expireDate ? (
          <div className="flex items-center">
            <CalendarDays className="w-4 h-4 mr-1 text-gray-400" />
            <span>{formatDate(record.expireDate)}</span>
          </div>
        ) : (
          '-'
        ),
    },
    {
      key: 'consecutiveAbsences',
      title: '连续缺席',
      render: (record: Member) =>
        record.consecutiveAbsences > 0 ? (
          <Badge variant="danger">{record.consecutiveAbsences}次</Badge>
        ) : (
          <span className="text-gray-400">0次</span>
        ),
    },
    {
      key: 'actions',
      title: '操作',
      width: '120px',
      render: (record: Member) => (
        <div className="flex space-x-2">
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">会员档案</h1>
          <p className="text-gray-500 mt-1">管理俱乐部会员信息和等级</p>
        </div>
        <Button icon={<Plus className="w-5 h-5" />} onClick={openCreateModal}>
          新建会员
        </Button>
      </div>

      <Card>
        <Card.Body>
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="w-64">
              <Input
                placeholder="搜索姓名、手机号"
                search
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="w-48">
              <Select
                placeholder="会员等级"
                options={levels.map((l) => ({
                  value: l.id,
                  label: l.name,
                }))}
                value={levelId}
                onChange={(e) => setLevelId(Number(e.target.value) || '')}
              />
            </div>
            <Button onClick={handleSearch} icon={<Search className="w-4 h-4" />}>
              搜索
            </Button>
          </div>

          <Table
            columns={columns}
            data={members}
            loading={loading}
            rowKey="id"
            pagination={{
              current: pagination.page,
              pageSize: pagination.pageSize,
              total: pagination.total,
              onChange: handlePageChange,
            }}
            emptyText="暂无会员数据"
          />
        </Card.Body>
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingMember ? '编辑会员' : '新建会员'}
        size="lg"
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="姓名"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <Input
            label="手机号"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Select
            label="性别"
            options={GENDER_OPTIONS}
            value={formData.gender}
            onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'male' | 'female' | '' })}
          />
          <DatePicker
            label="生日"
            value={formData.birthday}
            onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
          />
          <Select
            label="会员等级"
            options={levels.map((l) => ({
              value: l.id,
              label: l.name,
            }))}
            value={formData.levelId}
            onChange={(e) => setFormData({ ...formData, levelId: Number(e.target.value) || '' })}
          />
          <DatePicker
            label="到期日期"
            value={formData.expireDate}
            onChange={(e) => setFormData({ ...formData, expireDate: e.target.value })}
          />
          <Input
            label="账户余额"
            type="number"
            value={formData.balance}
            onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) })}
          />
          <Input
            label="剩余课时"
            type="number"
            value={formData.remainingSessions}
            onChange={(e) => setFormData({ ...formData, remainingSessions: Number(e.target.value) })}
          />
          <div className="col-span-2">
            <Textarea
              label="备注"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              placeholder="输入备注信息..."
            />
          </div>
        </div>
        <div className="flex justify-end space-x-3 mt-6">
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>{editingMember ? '保存修改' : '创建会员'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setDeletingId(null);
        }}
        onConfirm={confirmDelete}
        title="确认删除"
        message="确定要删除该会员吗？此操作不可恢复。"
        confirmText="删除"
        confirmVariant="danger"
      />
    </div>
  );
};
