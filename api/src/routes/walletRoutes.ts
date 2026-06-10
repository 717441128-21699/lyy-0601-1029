import { Router } from 'express';
import {
  getWallet,
  recharge,
  consume,
  refund,
  present,
  getTransactionHistory,
} from '../controllers/walletController';

const router = Router();

router.get('/transactions', getTransactionHistory);
router.get('/:memberId', getWallet);
router.post('/recharge', recharge);
router.post('/consume', consume);
router.post('/refund', refund);
router.post('/present', present);

export default router;
