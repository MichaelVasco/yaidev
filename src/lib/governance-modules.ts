import {
  BadgeCheck,
  Banknote,
  ClipboardList,
  RotateCcw,
  ScanSearch,
} from "lucide-react";

export const governanceModules = [
  {
    key: "simulator",
    route: "/platform/simulator",
    title: "AI Agent Simulator",
    shortTitle: "Reality Simulator",
    description: "Configure test scenarios and success criteria for repeatable agent evaluations.",
    icon: ClipboardList,
    formTitle: "Simulation profile",
    fields: [
      { key: "scenarios", label: "Scenarios to evaluate", kind: "textarea", placeholder: "List scenarios, one per line" },
      { key: "successCriteria", label: "Success criteria", kind: "textarea", placeholder: "Describe observable pass conditions" },
    ],
    limitation: "No agent runtime is connected, so this page saves test profiles but does not execute simulations.",
  },
  {
    key: "recovery",
    route: "/platform/recovery",
    title: "AI Agent Recovery",
    shortTitle: "Undo",
    description: "Document reversible operations and compensating actions before an agent runs.",
    icon: RotateCcw,
    formTitle: "Recovery profile",
    fields: [
      { key: "reversibleActions", label: "Reversible actions", kind: "textarea", placeholder: "List actions that can be reversed" },
      { key: "compensationPlan", label: "Compensating actions", kind: "textarea", placeholder: "Describe how to restore a safe state" },
    ],
    limitation: "No agent action adapter is connected, so YAIDEV cannot capture operations or run rollbacks here.",
  },
  {
    key: "verification",
    route: "/platform/verification",
    title: "AI Agent Verification",
    shortTitle: "Trust",
    description: "Maintain agent identity, permitted capabilities, and the evidence required for review.",
    icon: BadgeCheck,
    formTitle: "Verification profile",
    fields: [
      { key: "permissions", label: "Required permissions", kind: "textarea", placeholder: "List the permissions this agent should have" },
      { key: "capabilities", label: "Capabilities to assess", kind: "textarea", placeholder: "List the capabilities to evaluate" },
      { key: "evidenceRequirements", label: "Evidence required", kind: "textarea", placeholder: "Describe the evidence reviewers need" },
    ],
    limitation: "No connected verifier supplies assessment evidence yet; YAIDEV does not invent scores or certification results.",
  },
  {
    key: "financial-governance",
    route: "/platform/financial-governance",
    title: "AI Agent Financial Governance",
    shortTitle: "Agent Budget",
    description: "Save spend limits and approval requirements for later enforcement by a connected runtime.",
    icon: Banknote,
    formTitle: "Financial policy",
    fields: [
      { key: "spendingLimit", label: "Spend limit", kind: "number", placeholder: "0.00", min: 0 },
      { key: "approvalThreshold", label: "Approval threshold", kind: "number", placeholder: "0.00", min: 0 },
      { key: "requireApproval", label: "Require approval before spending", kind: "toggle" },
    ],
    limitation: "Policies are saved to your YAIDEV agent profile; no external agent spend is monitored or blocked yet.",
  },
  {
    key: "forensics",
    route: "/platform/forensics",
    title: "AI Agent Forensics",
    shortTitle: "Agent Forensics",
    description: "Review execution records and event evidence already stored in your YAIDEV account.",
    icon: ScanSearch,
    formTitle: "Investigation profile",
    fields: [
      { key: "caseReference", label: "Investigation reference", kind: "text", placeholder: "Optional internal reference" },
      { key: "investigationQuestion", label: "Investigation question", kind: "textarea", placeholder: "What should a reviewer establish?" },
    ],
    limitation: "Only YAIDEV execution records and events are shown; external agent telemetry is not connected.",
  },
] as const;

export type GovernanceModule = (typeof governanceModules)[number];

export function getGovernanceModule(key: string | undefined) {
  return governanceModules.find((module) => module.key === key);
}