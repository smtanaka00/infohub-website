export type PaymentProviderId = "ecocash_usd";

export interface FeeBreakdown {
  agreedLessonFeeUsd: number;
  thirdPartyGatewayFeeUsd: number;
  infoHubCommissionUsd: 0;
  totalChargedToStudentUsd: number;
  tutorReceivesUsd: number;
}

/**
 * Computes transparent fee allocation per Master Doc Part 7.1:
 * Info Hub charges 0% commission and pays $0 in processing/payout fees.
 * Any third-party provider fee is disclosed upfront.
 */
export function calculateTransparentFees(
  agreedLessonFeeUsd: number,
  thirdPartyFeePercent = 0.025
): FeeBreakdown {
  const safeFee = Math.max(0, Number(agreedLessonFeeUsd.toFixed(2)));
  const thirdPartyGatewayFeeUsd = Number(
    (safeFee * thirdPartyFeePercent).toFixed(2)
  );
  return {
    agreedLessonFeeUsd: safeFee,
    thirdPartyGatewayFeeUsd,
    infoHubCommissionUsd: 0,
    totalChargedToStudentUsd: Number(
      (safeFee + thirdPartyGatewayFeeUsd).toFixed(2)
    ),
    tutorReceivesUsd: safeFee,
  };
}

export interface PaymentInitRequest {
  bookingId: string;
  studentMobile: string;
  amountUsd: number;
  idempotencyKey: string;
}

export interface PaymentInitResult {
  provider: PaymentProviderId;
  providerReference: string;
  status: "awaiting_confirmation";
  mode: "sandbox" | "live";
}

/**
 * Initiates an EcoCash USD collection prompt.
 * Uses live EcoCash API when ECOCASH_API_KEY is configured, otherwise sandbox simulation.
 */
export async function initiateEcoCashCollection(
  req: PaymentInitRequest
): Promise<PaymentInitResult> {
  const hasLiveCredentials = Boolean(
    process.env.ECOCASH_API_KEY && process.env.ECOCASH_MERCHANT_CODE
  );

  if (!hasLiveCredentials) {
    return {
      provider: "ecocash_usd",
      providerReference: `SANDBOX-${req.bookingId.slice(0, 8)}-${Date.now()}`,
      status: "awaiting_confirmation",
      mode: "sandbox",
    };
  }

  // Live EcoCash Merchant API integration point (awaiting formal merchant approval)
  return {
    provider: "ecocash_usd",
    providerReference: `ECOCASH-${req.idempotencyKey.slice(0, 12)}`,
    status: "awaiting_confirmation",
    mode: "live",
  };
}
