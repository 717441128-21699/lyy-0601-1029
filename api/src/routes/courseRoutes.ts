import { Router } from 'express';
import {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  getCoaches,
  getTodaySessions,
  getSessionsByDate,
  createSession,
  enrollMember,
  cancelEnrollment,
  getCourseEnrollments,
  getMemberEnrollments,
} from '../controllers/courseController';

const router = Router();

router.get('/', getCourses);
router.get('/coaches', getCoaches);
router.get('/sessions/today', getTodaySessions);
router.get('/sessions', getSessionsByDate);
router.get('/:id', getCourse);
router.get('/:id/enrollments', getCourseEnrollments);
router.get('/enrollments/member/:memberId', getMemberEnrollments);
router.post('/', createCourse);
router.post('/sessions', createSession);
router.post('/:courseId/enroll', enrollMember);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);
router.delete('/enrollments/:enrollmentId', cancelEnrollment);

export default router;
