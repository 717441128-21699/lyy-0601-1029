export type MemberLevel = {
  id: number;
  name: string;
  price: number;
  durationDays: number;
  sessionsIncluded: number;
  discount: number;
  color: string;
  createdAt: string;
};

export type Coach = {
  id: number;
  name: string;
  phone: string;
  specialty: string;
  avatar?: string;
  hourlyRate: number;
  createdAt: string;
};

export type Member = {
  id: number;
  name: string;
  phone: string;
  gender: 'male' | 'female' | '';
  birthday?: string;
  levelId?: number;
  level?: MemberLevel;
  expireDate?: string;
  balance: number;
  remainingSessions: number;
  makeupSessions: number;
  consecutiveAbsences: number;
  avatar?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
};

export type CourseType = 'group' | 'private' | 'activity';

export type Course = {
  id: number;
  name: string;
  type: CourseType;
  coachId?: number;
  coach?: Coach;
  venue: string;
  capacity: number;
  price: number;
  sessionsTotal: number;
  isActive: boolean;
  createdAt: string;
};

export type Session = {
  id: number;
  courseId: number;
  course?: Course;
  sessionDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  actualAttendance: number;
  createdAt: string;
};

export type Enrollment = {
  id: number;
  memberId: number;
  member?: Member;
  courseId: number;
  course?: Course;
  enrollDate: string;
  remainingSessions: number;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
};

export type CheckinStatus = 'checked' | 'leave' | 'makeup' | 'absent';

export type Checkin = {
  id: number;
  memberId: number;
  member?: Member;
  sessionId: number;
  session?: Session;
  status: CheckinStatus;
  checkinTime?: string;
  remark?: string;
  createdAt: string;
};

export type Wallet = {
  id: number;
  memberId: number;
  member?: Member;
  balance: number;
  totalRecharge: number;
  totalConsume: number;
  updatedAt: string;
};

export type TransactionType = 'recharge' | 'consume' | 'refund' | 'present';

export type Transaction = {
  id: number;
  memberId: number;
  member?: Member;
  type: TransactionType;
  amount: number;
  sessions: number;
  paymentMethod?: string;
  remark?: string;
  relatedId?: number;
  createdAt: string;
};

export type ReminderType = 'expire' | 'low_balance' | 'absent';

export type Reminder = {
  id: number;
  type: ReminderType;
  memberId: number;
  member: Member;
  message: string;
  createdAt: string;
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
};

export type PaginationParams = {
  page?: number;
  pageSize?: number;
  keyword?: string;
};

export type PaginationResult<T> = {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
};
