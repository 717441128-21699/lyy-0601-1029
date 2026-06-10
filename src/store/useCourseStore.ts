import { create } from 'zustand';
import { Course, Session, Enrollment, Coach, PaginationResult } from '../../shared/types';
import { api } from '../utils/request';
import { PAGE_SIZE } from '../utils/constants';

interface CourseState {
  courses: Course[];
  course: Course | null;
  coaches: Coach[];
  sessions: Session[];
  enrollments: Enrollment[];
  memberEnrollments: Enrollment[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
  };
  loading: boolean;
  fetchCourses: (params?: { keyword?: string; type?: string; page?: number }) => Promise<void>;
  fetchCourse: (id: number) => Promise<void>;
  fetchCoaches: () => Promise<void>;
  fetchTodaySessions: () => Promise<void>;
  fetchSessionsByDate: (date: string) => Promise<void>;
  fetchCourseEnrollments: (courseId: number) => Promise<void>;
  fetchMemberEnrollments: (memberId: number) => Promise<void>;
  createCourse: (data: Partial<Course>) => Promise<Course | null>;
  updateCourse: (id: number, data: Partial<Course>) => Promise<Course | null>;
  deleteCourse: (id: number) => Promise<boolean>;
  createSession: (data: Partial<Session>) => Promise<Session | null>;
  enrollMember: (courseId: number, memberId: number) => Promise<Enrollment | null>;
  cancelEnrollment: (enrollmentId: number) => Promise<boolean>;
}

export const useCourseStore = create<CourseState>((set) => ({
  courses: [],
  course: null,
  coaches: [],
  sessions: [],
  enrollments: [],
  memberEnrollments: [],
  pagination: {
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  },
  loading: false,

  fetchCourses: async (params = {}) => {
    set({ loading: true });
    const response = await api.get<PaginationResult<Course>>('/courses', {
      pageSize: PAGE_SIZE,
      ...params,
    });
    if (response.success && response.data) {
      set({
        courses: response.data.list,
        pagination: {
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
        },
      });
    }
    set({ loading: false });
  },

  fetchCourse: async (id: number) => {
    set({ loading: true });
    const response = await api.get<Course>(`/courses/${id}`);
    if (response.success && response.data) {
      set({ course: response.data });
    }
    set({ loading: false });
  },

  fetchCoaches: async () => {
    const response = await api.get<Coach[]>('/courses/coaches');
    if (response.success && response.data) {
      set({ coaches: response.data });
    }
  },

  fetchTodaySessions: async () => {
    const response = await api.get<Session[]>('/courses/sessions/today');
    if (response.success && response.data) {
      set({ sessions: response.data });
    }
  },

  fetchSessionsByDate: async (date: string) => {
    const response = await api.get<Session[]>('/courses/sessions', { date });
    if (response.success && response.data) {
      set({ sessions: response.data });
    }
  },

  fetchCourseEnrollments: async (courseId: number) => {
    const response = await api.get<Enrollment[]>(`/courses/${courseId}/enrollments`);
    if (response.success && response.data) {
      set({ enrollments: response.data });
    }
  },

  fetchMemberEnrollments: async (memberId: number) => {
    const response = await api.get<Enrollment[]>(`/courses/enrollments/member/${memberId}`);
    if (response.success && response.data) {
      set({ memberEnrollments: response.data });
    }
  },

  createCourse: async (data: Partial<Course>) => {
    const response = await api.post<Course>('/courses', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  updateCourse: async (id: number, data: Partial<Course>) => {
    const response = await api.put<Course>(`/courses/${id}`, data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  deleteCourse: async (id: number) => {
    const response = await api.delete(`/courses/${id}`);
    return response.success;
  },

  createSession: async (data: Partial<Session>) => {
    const response = await api.post<Session>('/courses/sessions', data);
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  enrollMember: async (courseId: number, memberId: number) => {
    const response = await api.post<Enrollment>(`/courses/${courseId}/enroll`, { memberId });
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  },

  cancelEnrollment: async (enrollmentId: number) => {
    const response = await api.delete(`/courses/enrollments/${enrollmentId}`);
    return response.success;
  },
}));
