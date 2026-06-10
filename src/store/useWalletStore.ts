import { create } from 'zustand';
import { Wallet, Transaction, PaginationResult } from '../../shared/types';
import { api } from '../utils/request';
import { PAGE_SIZE } from '../utils/constants';

interface WalletState {
  wallet: Wallet | null;
  transactions: Transaction[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
  };
  loading: boolean;
  fetchWallet: (memberId: number) => Promise<void>;
  fetchTransactions: (params?: {
    memberId?: number;
    type?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
  }) => Promise<void>;
  recharge: (data: {
    memberId: number;
    amount: number;
    paymentMethod: string;
    sessions?: number;
    remark?: string;
  }) => Promise<Transaction | null>;
  consume: (data: {
    memberId: number;
    amount: number;
    sessions?: number;
    remark?: string;
  }) => Promise<Transaction | null>;
  refund: (data: {
    memberId: number;
    amount: number;
    remark?: string;
  }) => Promise<Transaction | null>;
  present: (data: {
    memberId: number;
    amount?: number;
    sessions?: number;
    remark: string;
  }) => Promise<Transaction | null>;
}

export const useWalletStore = create<WalletState>((set) => ({
  wallet: null,
  transactions: [],
  pagination: {
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  },
  loading: false,

  fetchWallet: async (memberId: number) => {
    set({ loading: true });
    const response = await api.get<Wallet>(`/wallet/${memberId}`);
    if (response.success && response.data) {
      set({ wallet: response.data });
    }
    set({ loading: false });
  },

  fetchTransactions: async (params = {}) => {
    set({ loading: true });
    const response = await api.get<PaginationResult<Transaction>>('/wallet/transactions', {
      pageSize: PAGE_SIZE,
      ...params,
    });
    if (response.success && response.data) {
      set({
        transactions: response.data.list,
        pagination: {
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
        },
      });
    }
    set({ loading: false });
  },

  recharge: async (data) => {
    const response = await api.post<Transaction>('/wallet/recharge', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  consume: async (data) => {
    const response = await api.post<Transaction>('/wallet/consume', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  refund: async (data) => {
    const response = await api.post<Transaction>('/wallet/refund', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  present: async (data) => {
    const response = await api.post<Transaction>('/wallet/present', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },
}));
