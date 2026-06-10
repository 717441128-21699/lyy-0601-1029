import { create } from 'zustand';
import { api } from '../utils/request';

interface OverviewStats {
  todayCheckins: number;
  todayRevenue: number;
  newMembersThisMonth: number;
  repeatPurchaseRate: number;
  totalMembers: number;
  activeMembers: number;
  totalCourses: number;
  todaySessions: number;
}

interface CoachStat {
  id: number;
  name: string;
  specialty: string;
  hourlyRate: number;
  totalCourses: number;
  totalSessions: number;
  totalCheckins: number;
  totalHours: number;
  revenue: number;
}

interface CourseStat {
  id: number;
  name: string;
  type: string;
  capacity: number;
  price: number;
  enrollmentCount: number;
  totalSessions: number;
  totalAttendance: number;
  fillRate: number;
  attendanceRate: number;
}

interface MemberGrowth {
  date: string;
  total: number;
  new: number;
}

interface LevelDistribution {
  id: number;
  name: string;
  color: string;
  count: number;
  percentage: number;
}

interface RevenueStats {
  byType: {
    type: string;
    total: number;
    count: number;
    percentage: number;
  }[];
  total: number;
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
}

interface PrintSession {
  sessionId: number;
  sessionDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  courseName: string;
  courseType: string;
  coachName: string;
  members: {
    memberId: number;
    name: string;
    phone: string;
    remainingSessions: number;
    checkinStatus: string;
    checkinTime: string;
    signature: string;
  }[];
}

interface StatsState {
  overview: OverviewStats | null;
  coachStats: CoachStat[];
  courseStats: CourseStat[];
  memberGrowth: MemberGrowth[];
  levelDistribution: LevelDistribution[];
  revenueStats: RevenueStats | null;
  monthlyRevenue: MonthlyRevenue[];
  printData: PrintSession[];
  loading: boolean;
  fetchOverview: () => Promise<void>;
  fetchCoachStats: () => Promise<void>;
  fetchCourseStats: () => Promise<void>;
  fetchMemberGrowth: (days?: number) => Promise<void>;
  fetchLevelDistribution: () => Promise<void>;
  fetchRevenueStats: () => Promise<void>;
  fetchMonthlyRevenue: (months?: number) => Promise<void>;
  fetchPrintData: (params?: { sessionId?: number; date?: string }) => Promise<void>;
}

export const useStatsStore = create<StatsState>((set) => ({
  overview: null,
  coachStats: [],
  courseStats: [],
  memberGrowth: [],
  levelDistribution: [],
  revenueStats: null,
  monthlyRevenue: [],
  printData: [],
  loading: false,

  fetchOverview: async () => {
    set({ loading: true });
    const response = await api.get<OverviewStats>('/stats/overview');
    if (response.success && response.data) {
      set({ overview: response.data });
    }
    set({ loading: false });
  },

  fetchCoachStats: async () => {
    set({ loading: true });
    const response = await api.get<CoachStat[]>('/stats/coaches');
    if (response.success && response.data) {
      set({ coachStats: response.data });
    }
    set({ loading: false });
  },

  fetchCourseStats: async () => {
    set({ loading: true });
    const response = await api.get<CourseStat[]>('/stats/courses');
    if (response.success && response.data) {
      set({ courseStats: response.data });
    }
    set({ loading: false });
  },

  fetchMemberGrowth: async (days = 30) => {
    set({ loading: true });
    const response = await api.get<MemberGrowth[]>('/stats/members/growth', { days });
    if (response.success && response.data) {
      set({ memberGrowth: response.data });
    }
    set({ loading: false });
  },

  fetchLevelDistribution: async () => {
    set({ loading: true });
    const response = await api.get<LevelDistribution[]>('/stats/members/levels');
    if (response.success && response.data) {
      set({ levelDistribution: response.data });
    }
    set({ loading: false });
  },

  fetchRevenueStats: async () => {
    set({ loading: true });
    const response = await api.get<RevenueStats>('/stats/revenue');
    if (response.success && response.data) {
      set({ revenueStats: response.data });
    }
    set({ loading: false });
  },

  fetchMonthlyRevenue: async (months = 6) => {
    set({ loading: true });
    const response = await api.get<MonthlyRevenue[]>('/stats/revenue/monthly', { months });
    if (response.success && response.data) {
      set({ monthlyRevenue: response.data });
    }
    set({ loading: false });
  },

  fetchPrintData: async (params = {}) => {
    set({ loading: true });
    const response = await api.get<PrintSession[]>('/stats/print/checkin', params);
    if (response.success && response.data) {
      set({ printData: response.data });
    }
    set({ loading: false });
  },
}));
