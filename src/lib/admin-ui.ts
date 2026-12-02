import type { AppStatus, PaymentStatus } from "@/lib/app-store";

export const STATUS_LABEL: Record<AppStatus, string> = {
  new: "New",
  in_review: "In review",
  awaiting_user: "Awaiting user",
  processed: "Processed",
  rejected: "Rejected",
};

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
};

export function statusTone(status: AppStatus) {
  switch (status) {
    case "new":
      return "bg-[#e0f2fe] text-[#075985]";
    case "in_review":
      return "bg-[#fef3c7] text-[#92400e]";
    case "awaiting_user":
      return "bg-[#e0e7ff] text-[#3730a3]";
    case "processed":
      return "bg-[#ccfbf1] text-[#115e59]";
    case "rejected":
      return "bg-[#ffe4e6] text-[#9f1239]";
  }
}

export function paymentTone(status: PaymentStatus) {
  switch (status) {
    case "paid":
      return "bg-[#ccfbf1] text-[#115e59]";
    case "pending":
      return "bg-[#fef3c7] text-[#92400e]";
    case "failed":
      return "bg-[#ffe4e6] text-[#9f1239]";
    default:
      return "bg-[#f1f5f9] text-[#334155]";
  }
}

export function formatMoney(amount: number, currency = "AED") {
  return `${currency} ${amount.toFixed(2)}`;
}

export function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-AE", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
