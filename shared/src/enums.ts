// Values must match the enums in docs/schema.prisma.

export const ROLES = ["ADMIN", "MANAGER", "PHOTOGRAPHER"] as const;
export type Role = (typeof ROLES)[number];

export const TASK_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "DONE"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const SIDES = ["BRIDE", "GROOM"] as const;
export type Side = (typeof SIDES)[number];

export const RSVP_STATUSES = ["PENDING", "ACCEPTED", "DECLINED"] as const;
export type RsvpStatus = (typeof RSVP_STATUSES)[number];

export const PAYMENT_MODES = ["CASH", "UPI", "BANK_TRANSFER", "CARD", "CHEQUE", "OTHER"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const PAYERS = ["BRIDE_FAMILY", "GROOM_FAMILY", "COUPLE", "OTHER"] as const;
export type Payer = (typeof PAYERS)[number];

export const AUDIT_ACTIONS = ["CREATE", "UPDATE", "FLAG", "UNFLAG", "VOID"] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const PHOTO_STATUSES = ["PENDING", "APPROVED"] as const;
export type PhotoStatus = (typeof PHOTO_STATUSES)[number];
