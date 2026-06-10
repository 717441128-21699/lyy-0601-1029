import { Request, Response } from 'express';
import { WalletService } from '../services/WalletService';
import { ApiResponse } from '../../../shared/types';

export const getWallet = (req: Request, res: Response) => {
  const { memberId } = req.params;
  const wallet = WalletService.getWalletByMemberId(parseInt(memberId));

  if (!wallet) {
    res.status(404).json({ success: false, error: '钱包不存在' });
    return;
  }

  const response: ApiResponse<typeof wallet> = {
    success: true,
    data: wallet,
  };
  res.json(response);
};

export const recharge = (req: Request, res: Response) => {
  const { memberId, amount, paymentMethod, sessions, remark } = req.body;
  const transaction = WalletService.recharge(
    parseInt(memberId),
    parseFloat(amount),
    paymentMethod,
    parseInt(sessions) || 0,
    remark
  );

  if (!transaction) {
    res.status(400).json({ success: false, error: '充值失败' });
    return;
  }

  const response: ApiResponse<typeof transaction> = {
    success: true,
    data: transaction,
    message: '充值成功',
  };
  res.status(201).json(response);
};

export const consume = (req: Request, res: Response) => {
  const { memberId, amount, sessions, remark } = req.body;
  const transaction = WalletService.consume(
    parseInt(memberId),
    parseFloat(amount),
    parseInt(sessions) || 0,
    remark
  );

  if (!transaction) {
    res.status(400).json({ success: false, error: '余额不足' });
    return;
  }

  const response: ApiResponse<typeof transaction> = {
    success: true,
    data: transaction,
    message: '消费成功',
  };
  res.status(201).json(response);
};

export const refund = (req: Request, res: Response) => {
  const { memberId, amount, remark } = req.body;
  const transaction = WalletService.refund(parseInt(memberId), parseFloat(amount), remark);

  if (!transaction) {
    res.status(400).json({ success: false, error: '退款失败' });
    return;
  }

  const response: ApiResponse<typeof transaction> = {
    success: true,
    data: transaction,
    message: '退款成功',
  };
  res.status(201).json(response);
};

export const present = (req: Request, res: Response) => {
  const { memberId, amount, sessions, remark } = req.body;
  const transaction = WalletService.present(
    parseInt(memberId),
    parseFloat(amount) || 0,
    parseInt(sessions) || 0,
    remark
  );

  if (!transaction) {
    res.status(400).json({ success: false, error: '赠送失败' });
    return;
  }

  const response: ApiResponse<typeof transaction> = {
    success: true,
    data: transaction,
    message: '赠送成功',
  };
  res.status(201).json(response);
};

export const getTransactionHistory = (req: Request, res: Response) => {
  const { page, pageSize, memberId, type, startDate, endDate } = req.query;
  const result = WalletService.getTransactionHistory({
    page: page ? parseInt(page as string) : 1,
    pageSize: pageSize ? parseInt(pageSize as string) : 20,
    memberId: memberId ? parseInt(memberId as string) : undefined,
    type: type as string,
    startDate: startDate as string,
    endDate: endDate as string,
  });

  const response: ApiResponse<typeof result> = {
    success: true,
    data: result,
  };
  res.json(response);
};
