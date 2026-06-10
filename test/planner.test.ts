import { describe, expect, it } from 'vitest';
import { planFixedDelegation, planRecurringDelegation, planSubscriptionPlan } from '../src/planner.js';

describe('allowance planner', () => {
  it('plans a fixed AI agent budget with a hard cap and expiry', () => {
    const plan = planFixedDelegation({
      kind: 'agent-api-budget',
      user: 'user',
      delegate: 'agent',
      mint: 'USDC',
      budget: { amount: 10, symbol: 'USDC' },
      expiresAtIso: '2026-06-30T00:00:00.000Z',
      tokenProgram: 'spl-token',
      allowedServices: ['pay.sh'],
    });

    expect(plan.model).toBe('fixed-delegation');
    expect(plan.instructions.map((step) => step.sdkEquivalent)).toContain(
      'getCreateFixedDelegationOverlayInstructionAsync(...)',
    );
    expect(plan.riskControls.some((control) => control.check.includes('pay.sh'))).toBe(true);
  });

  it('plans a merchant subscription lifecycle', () => {
    const plan = planSubscriptionPlan({
      kind: 'api-subscription-plan',
      merchant: 'merchant',
      planName: 'Pro',
      mint: 'USDC',
      price: { amount: 49, symbol: 'USDC' },
      cadenceDays: 30,
      tokenProgram: 'token-2022',
      pullers: ['worker'],
    });

    expect(plan.model).toBe('subscription-plan');
    expect(plan.instructions[0]?.sdkEquivalent).toBe('getCreatePlanOverlayInstructionAsync(...)');
    expect(plan.riskControls.some((control) => control.label === 'Plan snapshot')).toBe(true);
  });

  it('plans recurring contractor payments with per-period controls', () => {
    const plan = planRecurringDelegation({
      kind: 'contractor-retainer',
      payer: 'payer',
      contractor: 'contractor',
      mint: 'USDG',
      periodBudget: { amount: 750, symbol: 'USDG' },
      periodDays: 14,
      expiresAtIso: '2026-09-30T00:00:00.000Z',
      tokenProgram: 'spl-token',
      jurisdictionNote: 'offchain tax handling required',
    });

    expect(plan.model).toBe('recurring-delegation');
    expect(plan.summary).toContain('750 USDG every 14 days');
    expect(plan.riskControls.some((control) => control.check.includes('offchain tax'))).toBe(true);
  });
});
