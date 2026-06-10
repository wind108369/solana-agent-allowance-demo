import type {
  FixedDelegationScenario,
  PaymentPlan,
  PlannedInstruction,
  RecurringDelegationScenario,
  RiskControl,
  Scenario,
  SubscriptionPlanScenario,
} from './types.js';

const initAuthority = (model: PlannedInstruction['model']): PlannedInstruction => ({
  order: 1,
  model,
  action: 'Initialize subscription authority',
  purpose:
    'Create or reuse the Subscription Authority PDA for the user and mint so multiple delegations can coexist against one token account.',
  sdkEquivalent: 'getInitSubscriptionAuthorityOverlayInstructionAsync(...)',
});

const amount = (money: { amount: number; symbol: string }) => `${money.amount} ${money.symbol}`;

const baseControls = (mint: string, expiresAtIso?: string): RiskControl[] => [
  {
    label: 'Mint pinning',
    check: `Only authorize transfers for mint ${mint}; do not let the delegate choose another asset.`,
  },
  {
    label: 'Explicit revocation',
    check: 'Expose a revoke or cancel action in the product UI before the user signs the authorization.',
  },
  ...(expiresAtIso
    ? [
        {
          label: 'Natural expiry',
          check: `Authorization expires at ${expiresAtIso}; workers must stop pulling after that timestamp.`,
        },
      ]
    : []),
];

export function planFixedDelegation(input: FixedDelegationScenario): PaymentPlan {
  return {
    title: 'Bounded AI Agent API Budget',
    model: 'fixed-delegation',
    tokenProgram: input.tokenProgram,
    summary: `${input.user} authorizes ${input.delegate} to spend up to ${amount(
      input.budget,
    )} before ${input.expiresAtIso} for: ${input.allowedServices.join(', ')}.`,
    instructions: [
      initAuthority('fixed-delegation'),
      {
        order: 2,
        model: 'fixed-delegation',
        action: 'Create fixed delegation',
        purpose: 'Encode the total spend cap and expiry timestamp for the AI agent.',
        sdkEquivalent: 'getCreateFixedDelegationOverlayInstructionAsync(...)',
      },
      {
        order: 3,
        model: 'fixed-delegation',
        action: 'Pull usage payment',
        purpose: 'Let the API gateway collect only while the remaining allowance is sufficient.',
        sdkEquivalent: 'getTransferFixedOverlayInstructionAsync(...)',
      },
      {
        order: 4,
        model: 'fixed-delegation',
        action: 'Revoke unused allowance',
        purpose: 'Close the delegation after the workflow or when the user disables the agent.',
        sdkEquivalent: 'getRevokeDelegationOverlayInstruction(...)',
      },
    ],
    riskControls: [
      ...baseControls(input.mint, input.expiresAtIso),
      {
        label: 'Service allowlist',
        check: `Agent may only call approved services: ${input.allowedServices.join(', ')}.`,
      },
      {
        label: 'Budget telemetry',
        check: 'Show spent, remaining, and last transfer time before each autonomous action.',
      },
    ],
  };
}

export function planRecurringDelegation(input: RecurringDelegationScenario): PaymentPlan {
  return {
    title: 'Canadian Contractor Retainer',
    model: 'recurring-delegation',
    tokenProgram: input.tokenProgram,
    summary: `${input.payer} authorizes ${input.contractor} to pull up to ${amount(
      input.periodBudget,
    )} every ${input.periodDays} days until ${input.expiresAtIso}.`,
    instructions: [
      initAuthority('recurring-delegation'),
      {
        order: 2,
        model: 'recurring-delegation',
        action: 'Create recurring delegation',
        purpose: 'Encode the per-period cap, cadence, delegate, and final expiry.',
        sdkEquivalent: 'getCreateRecurringDelegationOverlayInstructionAsync(...)',
      },
      {
        order: 3,
        model: 'recurring-delegation',
        action: 'Pull period payment',
        purpose: 'Allow the contractor or payment processor to pull within the current cycle limit.',
        sdkEquivalent: 'getTransferRecurringOverlayInstructionAsync(...)',
      },
      {
        order: 4,
        model: 'recurring-delegation',
        action: 'Revoke recurring delegation',
        purpose: 'End the retainer and recover rent when the relationship ends.',
        sdkEquivalent: 'getRevokeDelegationOverlayInstruction(...)',
      },
    ],
    riskControls: [
      ...baseControls(input.mint, input.expiresAtIso),
      {
        label: 'Period cap',
        check: `Maximum pull is ${amount(input.periodBudget)} per ${input.periodDays}-day period.`,
      },
      {
        label: 'Jurisdiction note',
        check: input.jurisdictionNote,
      },
    ],
  };
}

export function planSubscriptionPlan(input: SubscriptionPlanScenario): PaymentPlan {
  return {
    title: `${input.planName} API Subscription`,
    model: 'subscription-plan',
    tokenProgram: input.tokenProgram,
    summary: `${input.merchant} publishes a ${amount(input.price)} / ${
      input.cadenceDays
    } day plan with pullers: ${input.pullers.join(', ')}.`,
    instructions: ([
      {
        order: 1,
        model: 'subscription-plan',
        action: 'Create merchant plan',
        purpose: 'Publish immutable pricing terms for the API tier.',
        sdkEquivalent: 'getCreatePlanOverlayInstructionAsync(...)',
      },
      initAuthority('subscription-plan'),
      {
        order: 3,
        model: 'subscription-plan',
        action: 'Subscribe user to plan',
        purpose: 'Snapshot the accepted terms for the subscriber.',
        sdkEquivalent: 'getSubscribeOverlayInstructionAsync(...)',
      },
      {
        order: 4,
        model: 'subscription-plan',
        action: 'Collect subscription payment',
        purpose: 'Let the merchant or whitelisted puller collect each billing cycle.',
        sdkEquivalent: 'getTransferSubscriptionOverlayInstructionAsync(...)',
      },
      {
        order: 5,
        model: 'subscription-plan',
        action: 'Cancel or resume subscription',
        purpose: 'Give the subscriber a first-class lifecycle action instead of relying on support.',
        sdkEquivalent:
          'getCancelSubscriptionOverlayInstructionAsync(...) / getResumeSubscriptionOverlayInstructionAsync(...)',
      },
    ] satisfies PlannedInstruction[]).map((instruction, index) => ({ ...instruction, order: index + 1 })),
    riskControls: [
      ...baseControls(input.mint),
      {
        label: 'Plan snapshot',
        check: 'Do not mutate accepted pricing terms; create and sunset plans for price changes.',
      },
      {
        label: 'Puller allowlist',
        check: `Only whitelisted pullers can collect: ${input.pullers.join(', ')}.`,
      },
    ],
  };
}

export function planScenario(input: Scenario): PaymentPlan {
  switch (input.kind) {
    case 'agent-api-budget':
      return planFixedDelegation(input);
    case 'contractor-retainer':
      return planRecurringDelegation(input);
    case 'api-subscription-plan':
      return planSubscriptionPlan(input);
  }
}

export function renderPlan(plan: PaymentPlan): string {
  const lines = [
    `# ${plan.title}`,
    '',
    `Model: ${plan.model}`,
    `Token program: ${plan.tokenProgram}`,
    '',
    plan.summary,
    '',
    'Instruction flow:',
    ...plan.instructions.map(
      (instruction) =>
        `${instruction.order}. ${instruction.action} - ${instruction.purpose} (${instruction.sdkEquivalent})`,
    ),
    '',
    'Risk controls:',
    ...plan.riskControls.map((control) => `- ${control.label}: ${control.check}`),
  ];

  return lines.join('\n');
}
