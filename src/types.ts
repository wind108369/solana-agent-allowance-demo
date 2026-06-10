export type PaymentModel = 'fixed-delegation' | 'recurring-delegation' | 'subscription-plan';

export type TokenProgram = 'spl-token' | 'token-2022';

export interface Money {
  readonly amount: number;
  readonly symbol: 'USDC' | 'USDG';
}

export interface FixedDelegationScenario {
  readonly kind: 'agent-api-budget';
  readonly user: string;
  readonly delegate: string;
  readonly mint: string;
  readonly budget: Money;
  readonly expiresAtIso: string;
  readonly tokenProgram: TokenProgram;
  readonly allowedServices: readonly string[];
}

export interface RecurringDelegationScenario {
  readonly kind: 'contractor-retainer';
  readonly payer: string;
  readonly contractor: string;
  readonly mint: string;
  readonly periodBudget: Money;
  readonly periodDays: number;
  readonly expiresAtIso: string;
  readonly tokenProgram: TokenProgram;
  readonly jurisdictionNote: string;
}

export interface SubscriptionPlanScenario {
  readonly kind: 'api-subscription-plan';
  readonly merchant: string;
  readonly planName: string;
  readonly mint: string;
  readonly price: Money;
  readonly cadenceDays: number;
  readonly tokenProgram: TokenProgram;
  readonly pullers: readonly string[];
}

export type Scenario =
  | FixedDelegationScenario
  | RecurringDelegationScenario
  | SubscriptionPlanScenario;

export interface PlannedInstruction {
  readonly order: number;
  readonly model: PaymentModel;
  readonly action: string;
  readonly purpose: string;
  readonly sdkEquivalent: string;
}

export interface RiskControl {
  readonly label: string;
  readonly check: string;
}

export interface PaymentPlan {
  readonly title: string;
  readonly model: PaymentModel;
  readonly summary: string;
  readonly tokenProgram: TokenProgram;
  readonly instructions: readonly PlannedInstruction[];
  readonly riskControls: readonly RiskControl[];
}
