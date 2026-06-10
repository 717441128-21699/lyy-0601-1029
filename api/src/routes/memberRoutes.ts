import { Router } from 'express';
import {
  getMembers,
  getMember,
  createMember,
  updateMember,
  deleteMember,
  getMemberLevels,
  getReminders,
} from '../controllers/memberController';

const router = Router();

router.get('/', getMembers);
router.get('/levels', getMemberLevels);
router.get('/reminders', getReminders);
router.get('/:id', getMember);
router.post('/', createMember);
router.put('/:id', updateMember);
router.delete('/:id', deleteMember);

export default router;
