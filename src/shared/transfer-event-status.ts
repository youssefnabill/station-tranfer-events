export const TRANSFER_EVENT_STATUS = {
  APPROVED: 'approved',
  PENDING: 'pending',
  REJECTED: 'rejected',
} as const;

export type TransferEventStatus = (typeof TRANSFER_EVENT_STATUS)[keyof typeof TRANSFER_EVENT_STATUS];
