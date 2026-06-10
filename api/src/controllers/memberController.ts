import { Request, Response } from 'express';
import { MemberService } from '../services/MemberService';
import { ApiResponse } from '../../../shared/types';

export const getMembers = (req: Request, res: Response) => {
  const { page, pageSize, keyword, levelId } = req.query;
  const result = MemberService.getAll({
    page: page ? parseInt(page as string) : 1,
    pageSize: pageSize ? parseInt(pageSize as string) : 10,
    keyword: keyword as string,
    levelId: levelId ? parseInt(levelId as string) : undefined,
  });

  const response: ApiResponse<typeof result> = {
    success: true,
    data: result,
  };
  res.json(response);
};

export const getMember = (req: Request, res: Response) => {
  const { id } = req.params;
  const member = MemberService.getById(parseInt(id));

  if (!member) {
    res.status(404).json({ success: false, error: '会员不存在' });
    return;
  }

  const response: ApiResponse<typeof member> = {
    success: true,
    data: member,
  };
  res.json(response);
};

export const createMember = (req: Request, res: Response) => {
  try {
    const member = MemberService.create(req.body);
    const response: ApiResponse<typeof member> = {
      success: true,
      data: member,
      message: '会员创建成功',
    };
    res.status(201).json(response);
  } catch (e: any) {
    res.status(400).json({ success: false, error: e.message });
  }
};

export const updateMember = (req: Request, res: Response) => {
  const { id } = req.params;
  const member = MemberService.update(parseInt(id), req.body);

  if (!member) {
    res.status(404).json({ success: false, error: '会员不存在' });
    return;
  }

  const response: ApiResponse<typeof member> = {
    success: true,
    data: member,
    message: '会员更新成功',
  };
  res.json(response);
};

export const deleteMember = (req: Request, res: Response) => {
  const { id } = req.params;
  const success = MemberService.delete(parseInt(id));

  if (!success) {
    res.status(404).json({ success: false, error: '删除失败' });
    return;
  }

  const response: ApiResponse<null> = {
    success: true,
    message: '会员删除成功',
  };
  res.json(response);
};

export const getMemberLevels = (req: Request, res: Response) => {
  const levels = MemberService.getLevels();
  const response: ApiResponse<typeof levels> = {
    success: true,
    data: levels,
  };
  res.json(response);
};

export const getReminders = (req: Request, res: Response) => {
  const reminders = MemberService.getReminders();
  const response: ApiResponse<typeof reminders> = {
    success: true,
    data: reminders,
  };
  res.json(response);
};
