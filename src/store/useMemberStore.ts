import { create } from 'zustand';
import { Member, MemberLevel, Reminder, PaginationResult } from '../../shared/types';
import { api } from '../utils/request';
import { PAGE_SIZE } from '../utils/constants';

interface MemberState {
  members: Member[];
  member: Member | null;
  levels: MemberLevel[];
  reminders: Reminder[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
  };
  loading: boolean;
  fetchMembers: (params?: { keyword?: string; levelId?: number; page?: number }) => Promise<void>;
  fetchMember: (id: number) => Promise<void>;
  fetchLevels: () => Promise<void>;
  fetchReminders: () => Promise<void>;
  createMember: (data: Partial<Member>) => Promise<Member | null>;
  updateMember: (id: number, data: Partial<Member>) => Promise<Member | null>;
  deleteMember: (id: number) => Promise<boolean>;
}

export const useMemberStore = create<MemberState>((set) => ({
  members: [],
  member: null,
  levels: [],
  reminders: [],
  pagination: {
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  },
  loading: false,

  fetchMembers: async (params = {}) => {
    set({ loading: true });
    const response = await api.get<PaginationResult<Member>>('/members', {
      pageSize: PAGE_SIZE,
      ...params,
    });
    if (response.success && response.data) {
      set({
        members: response.data.list,
        pagination: {
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
        },
      });
    }
    set({ loading: false });
  },

  fetchMember: async (id: number) => {
    set({ loading: true });
    const response = await api.get<Member>(`/members/${id}`);
    if (response.success && response.data) {
      set({ member: response.data });
    }
    set({ loading: false });
  },

  fetchLevels: async () => {
    const response = await api.get<MemberLevel[]>('/members/levels');
    if (response.success && response.data) {
      set({ levels: response.data });
    }
  },

  fetchReminders: async () => {
    const response = await api.get<Reminder[]>('/members/reminders');
    if (response.success && response.data) {
      set({ reminders: response.data });
    }
  },

  createMember: async (data: Partial<Member>) => {
    const response = await api.post<Member>('/members', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  updateMember: async (id: number, data: Partial<Member>) => {
    const response = await api.put<Member>(`/members/${id}`, data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  deleteMember: async (id: number) => {
    const response = await api.delete(`/members/${id}`);
    return response.success;
  },
}));
