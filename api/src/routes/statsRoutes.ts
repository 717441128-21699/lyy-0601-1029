import { Router } from 'express';
import {
  getOverview,
  getCoachStats,
  getCourseStats,
  getMemberGrowth,
  getMemberLevelDistribution,
  getRevenueStats,
  getMonthlyRevenue,
  getCheckinPrintData,
} from '../controllers/statsController';

const router = Router();

router.get('/overview', getOverview);
router.get('/coaches', getCoachStats);
router.get('/courses', getCourseStats);
router.get('/members/growth', getMemberGrowth);
router.get('/members/levels', getMemberLevelDistribution);
router.get('/revenue', getRevenueStats);
router.get('/revenue/monthly', getMonthlyRevenue);
router.get('/print/checkin', getCheckinPrintData);

export default router;
