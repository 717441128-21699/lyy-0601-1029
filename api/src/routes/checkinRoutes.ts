import { Router } from 'express';
import {
  createCheckin,
  updateCheckinStatus,
  getCheckinHistory,
  getSessionCheckins,
  getMemberTodayCheckins,
} from '../controllers/checkinController';

const router = Router();

router.get('/', getCheckinHistory);
router.get('/session/:sessionId', getSessionCheckins);
router.get('/member/:memberId/today', getMemberTodayCheckins);
router.post('/', createCheckin);
router.put('/:id', updateCheckinStatus);

export default router;
