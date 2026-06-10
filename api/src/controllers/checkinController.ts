import { Request, Response } from 'express';
import { CheckinService } from '../services/CheckinService';
import { ApiResponse } from '../../../shared/types';

export const createCheckin = (req: Request, res: Response) => {
  const checkin = CheckinService.createCheckin(req.body);

  if (!checkin) {
    res.status(400).json({ success: false, error: '签到失败，可能已签到过' });
    return;
  }

  const response: ApiResponse<typeof checkin> = {
    success: true,
    data: checkin,
    message: '签到成功',
  };
  res.status(201).json(response);
};

export const updateCheckinStatus = (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, remark } = req.body;

  const checkin = CheckinService.updateCheckinStatus(parseInt(id), status, remark);

  if (!checkin) {
    res.status(404).json({ success: false, error: '更新失败' });
    return;
  }

  const response: ApiResponse<typeof checkin> = {
    success: true,
    data: checkin,
    message: '状态更新成功',
  };
  res.json(response);
};

export const getCheckinHistory = (req: Request, res: Response) => {
  const { page, pageSize, memberId, sessionId, startDate, endDate } = req.query;
  const result = CheckinService.getCheckinHistory({
    page: page ? parseInt(page as string) : 1,
    pageSize: pageSize ? parseInt(pageSize as string) : 20,
    memberId: memberId ? parseInt(memberId as string) : undefined,
    sessionId: sessionId ? parseInt(sessionId as string) : undefined,
    startDate: startDate as string,
    endDate: endDate as string,
  });

  const response: ApiResponse<typeof result> = {
    success: true,
    data: result,
  };
  res.json(response);
};

export const getSessionCheckins = (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const checkins = CheckinService.getSessionCheckins(parseInt(sessionId));

  const response: ApiResponse<typeof checkins> = {
    success: true,
    data: checkins,
  };
  res.json(response);
};

export const getMemberTodayCheckins = (req: Request, res: Response) => {
  const { memberId } = req.params;
  const checkins = CheckinService.getMemberTodayCheckins(parseInt(memberId));

  const response: ApiResponse<typeof checkins> = {
    success: true,
    data: checkins,
  };
  res.json(response);
};
