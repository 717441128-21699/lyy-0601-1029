import dayjs from 'dayjs';

export const formatDate = (date: string | Date, format: string = 'YYYY-MM-DD') => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date, format: string = 'YYYY-MM-DD HH:mm:ss') => {
  return dayjs(date).format(format);
};

export const formatTime = (time: string | Date, format: string = 'HH:mm') => {
  return dayjs(time).format(format);
};

export const formatMoney = (amount: number) => {
  return `¥${amount.toFixed(2)}`;
};

export const formatPhone = (phone: string) => {
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3');
};

export const getGenderText = (gender: string) => {
  const map: Record<string, string> = {
    male: '男',
    female: '女',
  };
  return map[gender] || '未知';
};

export const getCourseTypeText = (type: string) => {
  const map: Record<string, string> = {
    group: '团课',
    private: '私教课',
    activity: '活动',
  };
  return map[type] || type;
};

export const getCourseTypeColor = (type: string) => {
  const map: Record<string, string> = {
    group: 'bg-blue-100 text-blue-800',
    private: 'bg-purple-100 text-purple-800',
    activity: 'bg-orange-100 text-orange-800',
  };
  return map[type] || 'bg-gray-100 text-gray-800';
};

export const getCheckinStatusText = (status: string) => {
  const map: Record<string, string> = {
    checked: '已签到',
    leave: '已请假',
    makeup: '补课',
    absent: '爽约',
  };
  return map[status] || status;
};

export const getCheckinStatusColor = (status: string) => {
  const map: Record<string, string> = {
    checked: 'bg-green-100 text-green-800',
    leave: 'bg-yellow-100 text-yellow-800',
    makeup: 'bg-blue-100 text-blue-800',
    absent: 'bg-red-100 text-red-800',
  };
  return map[status] || 'bg-gray-100 text-gray-800';
};

export const getTransactionTypeText = (type: string) => {
  const map: Record<string, string> = {
    recharge: '充值',
    consume: '消费',
    refund: '退款',
    present: '赠送',
  };
  return map[type] || type;
};

export const getTransactionTypeColor = (type: string) => {
  const map: Record<string, string> = {
    recharge: 'text-green-600',
    consume: 'text-red-600',
    refund: 'text-blue-600',
    present: 'text-purple-600',
  };
  return map[type] || 'text-gray-600';
};

export const getPaymentMethodText = (method: string) => {
  const map: Record<string, string> = {
    wechat: '微信支付',
    alipay: '支付宝',
    cash: '现金',
    bank: '银行转账',
    balance: '余额支付',
    system: '系统',
  };
  return map[method] || method;
};

export const getReminderTypeText = (type: string) => {
  const map: Record<string, string> = {
    expire: '到期提醒',
    low_balance: '余额不足',
    absent: '连续缺席',
  };
  return map[type] || type;
};

export const getReminderTypeColor = (type: string) => {
  const map: Record<string, string> = {
    expire: 'border-red-500 bg-red-50',
    low_balance: 'border-yellow-500 bg-yellow-50',
    absent: 'border-orange-500 bg-orange-50',
  };
  return map[type] || 'border-gray-500 bg-gray-50';
};

export const getLevelColor = (color: string) => {
  return {
    backgroundColor: color + '20',
    color: color,
    borderColor: color,
  };
};
