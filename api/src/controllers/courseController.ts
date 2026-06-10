import { Request, Response } from 'express';
import { CourseService } from '../services/CourseService';
import { ApiResponse } from '../../../shared/types';

export const getCourses = (req: Request, res: Response) => {
  const { page, pageSize, keyword, type } = req.query;
  const result = CourseService.getAllCourses({
    page: page ? parseInt(page as string) : 1,
    pageSize: pageSize ? parseInt(pageSize as string) : 10,
    keyword: keyword as string,
    type: type as string,
  });

  const response: ApiResponse<typeof result> = {
    success: true,
    data: result,
  };
  res.json(response);
};

export const getCourse = (req: Request, res: Response) => {
  const { id } = req.params;
  const course = CourseService.getCourseById(parseInt(id));

  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' });
    return;
  }

  const response: ApiResponse<typeof course> = {
    success: true,
    data: course,
  };
  res.json(response);
};

export const createCourse = (req: Request, res: Response) => {
  try {
    const course = CourseService.createCourse(req.body);
    const response: ApiResponse<typeof course> = {
      success: true,
      data: course,
      message: '课程创建成功',
    };
    res.status(201).json(response);
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
};

export const updateCourse = (req: Request, res: Response) => {
  const { id } = req.params;
  const course = CourseService.updateCourse(parseInt(id), req.body);

  if (!course) {
    res.status(404).json({ success: false, error: '课程不存在' });
    return;
  }

  const response: ApiResponse<typeof course> = {
    success: true,
    data: course,
    message: '课程更新成功',
  };
  res.json(response);
};

export const deleteCourse = (req: Request, res: Response) => {
  const { id } = req.params;
  const success = CourseService.deleteCourse(parseInt(id));

  if (!success) {
    res.status(404).json({ success: false, error: '删除失败' });
    return;
  }

  const response: ApiResponse<null> = {
    success: true,
    message: '课程删除成功',
  };
  res.json(response);
};

export const getCoaches = (req: Request, res: Response) => {
  const coaches = CourseService.getCoaches();
  const response: ApiResponse<typeof coaches> = {
    success: true,
    data: coaches,
  };
  res.json(response);
};

export const getTodaySessions = (req: Request, res: Response) => {
  const sessions = CourseService.getTodaySessions();
  const response: ApiResponse<typeof sessions> = {
    success: true,
    data: sessions,
  };
  res.json(response);
};

export const getSessionsByDate = (req: Request, res: Response) => {
  const { date } = req.query;
  const sessions = CourseService.getSessionsByDate(date as string);
  const response: ApiResponse<typeof sessions> = {
    success: true,
    data: sessions,
  };
  res.json(response);
};

export const createSession = (req: Request, res: Response) => {
  const session = CourseService.createSession(req.body);
  const response: ApiResponse<typeof session> = {
    success: true,
    data: session,
    message: '场次创建成功',
  };
  res.status(201).json(response);
};

export const enrollMember = (req: Request, res: Response) => {
  const { courseId } = req.params;
  const { memberId } = req.body;

  const enrollment = CourseService.enrollMember(parseInt(courseId), parseInt(memberId));

  if (!enrollment) {
    res.status(400).json({ success: false, error: '报名失败，可能已存在有效报名' });
    return;
  }

  const response: ApiResponse<typeof enrollment> = {
    success: true,
    data: enrollment,
    message: '报名成功',
  };
  res.json(response);
};

export const cancelEnrollment = (req: Request, res: Response) => {
  const { enrollmentId } = req.params;
  const success = CourseService.cancelEnrollment(parseInt(enrollmentId));

  if (!success) {
    res.status(404).json({ success: false, error: '取消失败' });
    return;
  }

  const response: ApiResponse<null> = {
    success: true,
    message: '已取消报名',
  };
  res.json(response);
};

export const getCourseEnrollments = (req: Request, res: Response) => {
  const { courseId } = req.params;
  const enrollments = CourseService.getEnrollmentsByCourse(parseInt(courseId));
  const response: ApiResponse<typeof enrollments> = {
    success: true,
    data: enrollments,
  };
  res.json(response);
};

export const getMemberEnrollments = (req: Request, res: Response) => {
  const { memberId } = req.params;
  const enrollments = CourseService.getEnrollmentsByMember(parseInt(memberId));
  const response: ApiResponse<typeof enrollments> = {
    success: true,
    data: enrollments,
  };
  res.json(response);
};
