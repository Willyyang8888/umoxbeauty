import { SupportTransactionStatus } from "@prisma/client";

const precedence: Record<SupportTransactionStatus, number> = {
  CREATED: 0,
  REQUIRES_PAYMENT: 1,
  PROCESSING: 2,
  FAILED: 3,
  CANCELED: 3,
  SUCCEEDED: 4,
  PARTIALLY_REFUNDED: 5,
  REFUNDED: 6,
  DISPUTED: 7
};

export function canTransitionStatus(
  current: SupportTransactionStatus,
  incoming: SupportTransactionStatus
) {
  if (current === incoming) {
    return true;
  }

  if (current === "REFUNDED") {
    return incoming === "DISPUTED";
  }

  return precedence[incoming] >= precedence[current];
}

export function resolveStripeStatus(status: string): SupportTransactionStatus {
  switch (status) {
    case "succeeded":
      return "SUCCEEDED";
    case "processing":
      return "PROCESSING";
    case "requires_payment_method":
    case "requires_confirmation":
    case "requires_action":
      return "REQUIRES_PAYMENT";
    case "canceled":
      return "CANCELED";
    default:
      return "FAILED";
  }
}

export function resolvePayPalOrderStatus(status: string): SupportTransactionStatus {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
    case "APPROVED":
      return "SUCCEEDED";
    case "CREATED":
    case "SAVED":
    case "PAYER_ACTION_REQUIRED":
      return "REQUIRES_PAYMENT";
    case "PROCESSING":
      return "PROCESSING";
    case "CANCELED":
    case "VOIDED":
      return "CANCELED";
    case "FAILED":
    case "DECLINED":
    case "EXPIRED":
      return "FAILED";
    default:
      return "FAILED";
  }
}

export function resolvePayPalCaptureStatus(status: string): SupportTransactionStatus {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
      return "SUCCEEDED";
    case "PENDING":
    case "IN_PROGRESS":
      return "PROCESSING";
    case "PARTIALLY_REFUNDED":
      return "PARTIALLY_REFUNDED";
    case "REFUNDED":
      return "REFUNDED";
    case "CANCELED":
    case "VOIDED":
      return "CANCELED";
    case "FAILED":
    case "DECLINED":
    case "EXPIRED":
      return "FAILED";
    default:
      return "FAILED";
  }
}
