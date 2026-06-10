import { create } from 'zustand';
import { Checkin, PaginationResult } from '../../shared/types';
import { api } from '../utils/request';
import { PAGE_SIZE } from '../utils/constants';

interface CheckinState {
  checkins: Checkin[];
  sessionCheckins: Checkin[];
  memberTodayCheckins: Checkin[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
  };
  loading: boolean;
  fetchCheckinHistory: (params?: {
    memberId?: number;
    sessionId?: number;
    startDate?: string;
    endDate?: string;
    page?: number;
  }) => Promise<void>;
  fetchSessionCheckins: (sessionId: number) => Promise<void>;
  fetchMemberTodayCheckins: (memberId: number) => Promise<void>;
  createCheckin: (data: Partial<Checkin>) => Promise<Checkin | null>;
  updateCheckinStatus: (id: number, status: string, remark?: string) => Promise<Checkin | null>;
}

export const useCheckinStore = create<CheckinState>((set) => ({
  checkins: [],
  sessionCheckins: [],
  memberTodayCheckins: [],
  pagination: {
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  },
  loading: false,

  fetchCheckinHistory: async (params = {}) => {
    set({ loading: true });
    const response = await api.get<PaginationResult<Checkin>>('/checkin', {
      pageSize: PAGE_SIZE,
      ...params,
    });
    if (response.success && response.data) {
      set({
        checkins: response.data.list,
        pagination: {
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
        },
      });
    }
    set({ loading: false });
  },

  fetchSessionCheckins: async (sessionId: number) => {
    const response = await api.get<Checkin[]>(`/checkin/session/${sessionId}`);
    if (response.success && response.data) {
      set({ sessionCheckins: response.data });
    }
  },

  fetchMemberTodayCheckins: async (memberId: number) => {
    const response = await api.get<Checkin[]>(`/checkin/member/${memberId}/today`);
    if (response.success && response.data) {
      set({ memberTodayCheckins: response.data });
    }
  },

  createCheckin: async (data: Partial<Checkin>) => {
    const response = await api.post<Checkin>('/checkin', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  updateCheckinStatus: async (id: number, status: string, remark?: string) => {
    const response = await api.put<Checkin>(`/checkin/${id}`, { status, remark });
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },
}));
