import React from 'react';
import {
  Plus,
  Search,
  Wallet,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Gift,
  User,
  DollarSign,
  CalendarDays,
  FileText,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { DatePicker } from '../../components/ui/DatePicker';
import { StatCard } from '../../components/ui/StatCard';
import { useWalletStore } from '../../store/useWalletStore';
import { useMemberStore } from '../../store/useMemberStore';
import { Transaction, Wallet as WalletType } from '../../../shared/types';
import {
  formatMoney,
  formatDateTime,
  getTransactionTypeText,
  getTransactionTypeColor,
  getPaymentMethodText,
} from '../../utils/format';
import {
  TRANSACTION_TYPE_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
} from '../../utils/constants';

type OperationType = 'recharge' | 'consume' | 'refund' | 'present';

export const WalletPage: React.FC = () => {
  const {
    wallet,
    transactions,
    pagination,
    loading,
    fetchWallet,
    fetchTransactions,
    recharge,
    consume,
    refund,
    present,
  } = useWalletStore();
  const { members, fetchMembers } = useMemberStore();

  const [selectedMember, setSelectedMember] = React.useState<number | null>(null);
  const [searchKeyword, setSearchKeyword] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('');
  const [showOperationModal, setShowOperationModal] = React.useState(false);
  const [operationType, setOperationType] = React.useState<OperationType>('recharge');

  const [formData, setFormData] = React.useState({
    amount: 0,
    sessions: 0,
    paymentMethod: '',
    remark: '',
  });

  React.useEffect(() => {
    fetchMembers({ pageSize: 100 });
  }, [fetchMembers]);

  React.useEffect(() => {
    if (selectedMember) {
      fetchWallet(selectedMember);
      fetchTransactions({ memberId: selectedMember, page: 1 });
    }
  }, [selectedMember, fetchWallet, fetchTransactions]);

  const handleSearchMember = () => {
    fetchMembers({ keyword: searchKeyword || undefined, pageSize: 100 });
  };

  const handlePageChange = (page: number) => {
    if (selectedMember) {
      fetchTransactions({ memberId: selectedMember, page });
    }
  };

  const openOperationModal = (type: OperationType) => {
    if (!selectedMember) {
      alert('请先选择会员');
      return;
    }
    setOperationType(type);
    setFormData({
      amount: 0,
      sessions: 0,
      paymentMethod: '',
      remark: '',
    });
    setShowOperationModal(true);
  };

  const handleSubmit = async () => {
    if (!selectedMember) return;

    let success;
    const commonData = {
      memberId: selectedMember,
      amount: formData.amount,
      remark: formData.remark || undefined,
    };

    switch (operationType) {
      case 'recharge':
        if (!formData.paymentMethod) {
          alert('请选择支付方式');
          return;
        }
        success = await recharge({
          ...commonData,
          paymentMethod: formData.paymentMethod,
          sessions: formData.sessions || undefined,
        });
        break;
      case 'consume':
        success = await consume({
          ...commonData,
          sessions: formData.sessions || undefined,
        });
        break;
      case 'refund':
        success = await refund(commonData);
        break;
      case 'present':
        if (!formData.remark) {
          alert('请填写赠送原因');
          return;
        }
        success = await present({
          ...commonData,
          amount: formData.amount || undefined,
          sessions: formData.sessions || undefined,
          remark: formData.remark,
        });
        break;
    }

    if (success) {
      setShowOperationModal(false);
      if (selectedMember) {
        fetchWallet(selectedMember);
        fetchTransactions({ memberId: selectedMember, page: 1 });
      }
    }
  };

  const getOperationTitle = (type: OperationType) => {
    const map: Record<OperationType, string> = {
      recharge: '储值充值',
      consume: '消费扣款',
      refund: '退款',
      present: '赠送',
    };
    return map[type];
  };

  const getOperationIcon = (type: OperationType) => {
    const map: Record<OperationType, React.ReactNode> = {
      recharge: <Plus className="w-5 h-5" />,
      consume: <ArrowDownRight className="w-5 h-5" />,
      refund: <RefreshCw className="w-5 h-5" />,
      present: <Gift className="w-5 h-5" />,
    };
    return map[type];
  };

  const transactionColumns = [
    {
      key: 'type',
      title: '类型',
      render: (record: Transaction) => (
        <div className="flex items-center">
          {record.type === 'recharge' && (
            <ArrowUpRight className={`w-4 h-4 mr-2 ${getTransactionTypeColor(record.type)}`} />
          )}
          {record.type === 'consume' && (
            <ArrowDownRight className={`w-4 h-4 mr-2 ${getTransactionTypeColor(record.type)}`} />
          )}
          {record.type === 'refund' && (
            <RefreshCw className={`w-4 h-4 mr-2 ${getTransactionTypeColor(record.type)}`} />
          )}
          {record.type === 'present' && (
            <Gift className={`w-4 h-4 mr-2 ${getTransactionTypeColor(record.type)}`} />
          )}
          <span className={getTransactionTypeColor(record.type)}>
            {getTransactionTypeText(record.type)}
          </span>
        </div>
      ),
    },
    {
      key: 'amount',
      title: '金额',
      render: (record: Transaction) => (
        <span
          className={`font-medium ${record.type === 'recharge' || record.type === 'present' ? 'text-green-600' : 'text-red-600'}`}
        >
          {record.type === 'recharge' || record.type === 'present' ? '+' : '-'}
          {formatMoney(Math.abs(record.amount))}
        </span>
      ),
    },
    {
      key: 'sessions',
      title: '课时变动',
      render: (record: Transaction) => {
        if (record.sessions === 0) return '-';
        return (
          <span
            className={`font-medium ${record.sessions > 0 ? 'text-green-600' : 'text-red-600'}`}
          >
            {record.sessions > 0 ? '+' : ''}
            {record.sessions}节
          </span>
        );
      },
    },
    {
      key: 'paymentMethod',
      title: '支付方式',
      render: (record: Transaction) =>
        record.paymentMethod ? getPaymentMethodText(record.paymentMethod) : '-',
    },
    {
      key: 'balanceAfter',
      title: '变动后余额',
      render: (record: Transaction) => formatMoney(record.balanceAfter),
    },
    {
      key: 'sessionsAfter',
      title: '变动后课时',
      render: (record: Transaction) => `${record.sessionsAfter}节`,
    },
    {
      key: 'createdAt',
      title: '时间',
      render: (record: Transaction) => formatDateTime(record.createdAt),
    },
    {
      key: 'remark',
      title: '备注',
      render: (record: Transaction) => record.remark || '-',
    },
  ];

  const member = selectedMember
    ? members.find((m) => m.id === selectedMember)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">储值消费</h1>
          <p className="text-gray-500 mt-1">管理会员储值、消费和退款</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <Card.Header>
              <Card.Title className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                选择会员
              </Card.Title>
            </Card.Header>
            <Card.Body>
              <div className="mb-4">
                <Input
                  placeholder="搜索会员姓名、手机号"
                  search
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchMember()}
                />
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {members.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <User className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>暂无会员数据</p>
                  </div>
                ) : (
                  members.map((m) => (
                    <div
                      key={m.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedMember === m.id ? 'border-[#1e3a5f] bg-[#1e3a5f]/5' : 'border-gray-200 hover:border-[#1e3a5f]/50'}`}
                      onClick={() => setSelectedMember(m.id)}
                    >
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white mr-3">
                          <User className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{m.name}</p>
                          <p className="text-sm text-gray-500">{m.phone}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card.Body>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {selectedMember && member && wallet ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  title="账户余额"
                  value={formatMoney(wallet.balance)}
                  icon={<DollarSign className="w-6 h-6" />}
                  color="green"
                />
                <StatCard
                  title="剩余课时"
                  value={`${wallet.remainingSessions}节`}
                  icon={<CalendarDays className="w-6 h-6" />}
                  color="blue"
                />
                <StatCard
                  title="累计充值"
                  value={formatMoney(wallet.totalRecharge)}
                  icon={<ArrowUpRight className="w-6 h-6" />}
                  color="orange"
                />
                <StatCard
                  title="累计消费"
                  value={formatMoney(wallet.totalConsume)}
                  icon={<ArrowDownRight className="w-6 h-6" />}
                  color="purple"
                />
              </div>

              <Card>
                <Card.Header>
                  <div className="flex items-center justify-between">
                    <Card.Title>快捷操作</Card.Title>
                  </div>
                </Card.Header>
                <Card.Body>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Button
                      variant="success"
                      icon={<Plus className="w-5 h-5" />}
                      onClick={() => openOperationModal('recharge')}
                    >
                      储值充值
                    </Button>
                    <Button
                      variant="danger"
                      icon={<ArrowDownRight className="w-5 h-5" />}
                      onClick={() => openOperationModal('consume')}
                    >
                      消费扣款
                    </Button>
                    <Button
                      variant="secondary"
                      icon={<RefreshCw className="w-5 h-5" />}
                      onClick={() => openOperationModal('refund')}
                    >
                      退款
                    </Button>
                    <Button
                      variant="primary"
                      icon={<Gift className="w-5 h-5" />}
                      onClick={() => openOperationModal('present')}
                    >
                      赠送
                    </Button>
                  </div>
                </Card.Body>
              </Card>

              <Card>
                <Card.Header>
                  <div className="flex items-center justify-between">
                    <Card.Title className="flex items-center">
                      <FileText className="w-5 h-5 mr-2" />
                      交易明细
                    </Card.Title>
                    <div className="flex space-x-2">
                      <Select
                        placeholder="交易类型"
                        options={TRANSACTION_TYPE_OPTIONS}
                        value={typeFilter}
                        onChange={(e) => {
                          setTypeFilter(e.target.value);
                          if (selectedMember) {
                            fetchTransactions({
                              memberId: selectedMember,
                              type: e.target.value || undefined,
                              page: 1,
                            });
                          }
                        }}
                        className="w-36"
                      />
                    </div>
                  </div>
                </Card.Header>
                <Card.Body>
                  <Table
                    columns={transactionColumns}
                    data={transactions}
                    loading={loading}
                    rowKey="id"
                    pagination={{
                      current: pagination.page,
                      pageSize: pagination.pageSize,
                      total: pagination.total,
                      onChange: handlePageChange,
                    }}
                    emptyText="暂无交易记录"
                  />
                </Card.Body>
              </Card>
            </>
          ) : (
            <Card>
              <Card.Body className="flex flex-col items-center justify-center py-16">
                <Wallet className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">请选择会员查看账户信息</p>
                <p className="text-gray-400 text-sm mt-2">
                  从左侧列表选择一位会员，查看其储值账户详情和交易记录
                </p>
              </Card.Body>
            </Card>
          )}
        </div>
      </div>

      <Modal
        isOpen={showOperationModal}
        onClose={() => setShowOperationModal(false)}
        title={getOperationTitle(operationType)}
        size="md"
      >
        {member && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white mr-3">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium">{member.name}</p>
                  <p className="text-sm text-gray-500">{member.phone}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                <div>
                  <span className="text-gray-500">当前余额：</span>
                  <span className="font-medium text-green-600">
                    {formatMoney(wallet?.balance || 0)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">剩余课时：</span>
                  <span className="font-medium text-blue-600">
                    {wallet?.remainingSessions || 0}节
                  </span>
                </div>
              </div>
            </div>

            {(operationType === 'recharge' ||
              operationType === 'consume' ||
              operationType === 'refund' ||
              (operationType === 'present' && formData.amount > 0)) && (
              <Input
                label="金额 (元)"
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                placeholder="请输入金额"
              />
            )}

            {(operationType === 'recharge' ||
              operationType === 'consume' ||
              (operationType === 'present' && formData.sessions > 0)) && (
              <Input
                label="课时 (节)"
                type="number"
                value={formData.sessions}
                onChange={(e) => setFormData({ ...formData, sessions: Number(e.target.value) })}
                placeholder="请输入课时数量"
              />
            )}

            {(operationType === 'recharge') && (
              <Select
                label="支付方式"
                options={PAYMENT_METHOD_OPTIONS}
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                placeholder="请选择支付方式"
              />
            )}

            <Textarea
              label={operationType === 'present' ? '赠送原因 *' : '备注'}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              placeholder={operationType === 'present' ? '请填写赠送原因' : '输入备注信息...'}
            />
          </div>
        )}

        <div className="flex justify-end space-x-3 mt-6">
          <Button variant="secondary" onClick={() => setShowOperationModal(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit} icon={getOperationIcon(operationType)}>
            确认{getOperationTitle(operationType)}
          </Button>
        </div>
      </Modal>
    </div>
  );
};
