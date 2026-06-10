import { Request, Response } from 'express';
import { StatsService } from '../services/StatsService';
import { ApiResponse } from '../../../shared/types';

export const getOverview = (req: Request, res: Response) => {
  const data = StatsService.getOverview();
  const response: ApiResponse<typeof data> = {
    success: true,
    data,
  };
  res.json(response);
};

export const getCoachStats = (req: Request, res: Response) => {
  const data = StatsService.getCoachStats();
  const response: ApiResponse<typeof data> = {
    success: true,
    data,
  };
  res.json(response);
};

export const getCourseStats = (req: Request, res: Response) => {
  const data = StatsService.getCourseStats();
  const response: ApiResponse<typeof data> = {
    success: true,
    data,
  };
  res.json(response);
};

export const getMemberGrowth = (req: Request, res: Response) => {
  const { days } = req.query;
  const data = StatsService.getMemberGrowth(days ? parseInt(days as string) : 30);
  const response: ApiResponse<typeof data> = {
    success: true,
    data,
  };
  res.json(response);
};

export const getMemberLevelDistribution = (req: Request, res: Response) => {
  const data = StatsService.getMemberLevelDistribution();
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const result = data.map((item) => ({
    ...item,
    percentage: total > 0 ? Math.round((item.count / total) * 100) : 0,
  }));

  const response: ApiResponse<typeof result> = {
    success: true,
    data: result,
  };
  res.json(response);
};

export const getRevenueStats = (req: Request, res: Response) => {
  const data = StatsService.getRevenueStats();
  const response: ApiResponse<typeof data> = {
    success: true,
    data,
  };
  res.json(response);
};

export const getMonthlyRevenue = (req: Request, res: Response) => {
  const { months } = req.query;
  const data = StatsService.getMonthlyRevenue(months ? parseInt(months as string) : 6);
  const response: ApiResponse<typeof data> = {
    success: true,
    data,
  };
  res.json(response);
};

export const getCheckinPrintData = (req: Request, res: Response) => {
  const { sessionId, date } = req.query;
  const data = StatsService.getCheckinPrintData(
    sessionId ? parseInt(sessionId as string) : undefined,
    date as string
  );
  const response: ApiResponse<typeof data> = {
    success: true,
    data,
  };
  res.json(response);
};
