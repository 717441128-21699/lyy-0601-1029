export const GENDER_OPTIONS = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
];

export const COURSE_TYPE_OPTIONS = [
  { value: 'group', label: '团课' },
  { value: 'private', label: '私教课' },
  { value: 'activity', label: '活动' },
];

export const CHECKIN_STATUS_OPTIONS = [
  { value: 'checked', label: '正常签到' },
  { value: 'leave', label: '请假' },
  { value: 'makeup', label: '补课' },
  { value: 'absent', label: '爽约' },
];

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'wechat', label: '微信支付' },
  { value: 'alipay', label: '支付宝' },
  { value: 'cash', label: '现金' },
  { value: 'bank', label: '银行转账' },
];

export const TRANSACTION_TYPE_OPTIONS = [
  { value: 'recharge', label: '充值' },
  { value: 'consume', label: '消费' },
  { value: 'refund', label: '退款' },
  { value: 'present', label: '赠送' },
];

export const NAV_ITEMS = [
  { path: '/', label: '数据概览', icon: 'LayoutDashboard' },
  { path: '/members', label: '会员档案', icon: 'Users' },
  { path: '/courses', label: '课程报名', icon: 'CalendarDays' },
  { path: '/checkin', label: '场次签到', icon: 'QrCode' },
  { path: '/wallet', label: '储值消费', icon: 'Wallet' },
  { path: '/statistics/coaches', label: '教练统计', icon: 'UserCheck' },
  { path: '/statistics/courses', label: '课程统计', icon: 'BarChart3' },
  { path: '/statistics/members', label: '会员分析', icon: 'TrendingUp' },
  { path: '/statistics/revenue', label: '收入分析', icon: 'PieChart' },
  { path: '/statistics/print', label: '报表打印', icon: 'Printer' },
];

export const PAGE_SIZE = 10;
