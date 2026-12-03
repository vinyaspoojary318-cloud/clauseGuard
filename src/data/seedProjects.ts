export type AuditStatus = "IN_SCOPE" | "BORDERLINE" | "OUT_OF_SCOPE";
export type ChangeOrderStatus = "Draft" | "Sent" | "Approved";

export interface ScopeAuditResult {
  status: AuditStatus;
  confidenceScore: number;
  matchedDeliverable: string | null;
  estimatedExtraHours: number;
  reasoning: string;
  changeOrderDraft: string;
}

export interface ClientRequest {
  id: string;
  requesterName: string;
  channel: "Slack" | "Email" | "Call Notes" | "Ticket";
  title: string;
  message: string;
  createdAt: string;
  audit: ScopeAuditResult | null;
  changeOrderStatus?: ChangeOrderStatus;
}

export interface SeedProject {
  id: string;
  clientName: string;
  projectName: string;
  hourlyRate: number;
  includedRevisions: number;
  baselineDeliverables: string[];
  requests: ClientRequest[];
}

export const seedProjects: SeedProject[] = [
  {
    id: "proj-ecommerce-web",
    clientName: "Veloce Apparel Co.",
    projectName: "E-Commerce Web Build",
    hourlyRate: 165,
    includedRevisions: 2,
    baselineDeliverables: [
      "Custom Next.js storefront with Home, Collection, Product Detail, and Cart pages",
      "Standard Stripe Checkout integration (USD only, single flat-rate shipping)",
      "Shopify headless product & inventory sync (read-only)",
      "Up to 2 rounds of visual polish revisions per page template",
      "Excludes: multi-currency localization, custom ERP/NetSuite sync, and 3D product configurators",
    ],
    requests: [
      {
        id: "req-ecom-1",
        requesterName: "Maya Lin (Head of Digital)",
        channel: "Email",
        title: "Adjust product card spacing & badge color on Collection page",
        message:
          "Can we tighten the vertical padding on the Collection grid cards and change the 'New Arrival' badge from slate to forest green? This is our first revision round on the template.",
        createdAt: "2026-12-01T10:15:00.000Z",
        audit: {
          status: "IN_SCOPE",
          confidenceScore: 96,
          matchedDeliverable:
            "Up to 2 rounds of visual polish revisions per page template",
          estimatedExtraHours: 0,
          reasoning:
            "The request is a minor styling adjustment on the Collection page and falls within the 2 included visual polish revision rounds.",
          changeOrderDraft: "",
        },
      },
      {
        id: "req-ecom-2",
        requesterName: "Maya Lin (Head of Digital)",
        channel: "Slack",
        title: "Add tiered international shipping rules by weight & region",
        message:
          "Our ops team wants Stripe Checkout to calculate dynamic shipping rates based on parcel weight across US, UK, and EU zones instead of the single flat rate.",
        createdAt: "2026-12-02T14:30:00.000Z",
        audit: {
          status: "BORDERLINE",
          confidenceScore: 84,
          matchedDeliverable:
            "Standard Stripe Checkout integration (USD only, single flat-rate shipping)",
          estimatedExtraHours: 6,
          reasoning:
            "Stripe Checkout is in scope, but the baseline specifies single flat-rate shipping in USD. Dynamic weight- and region-based shipping requires additional carrier rate logic.",
          changeOrderDraft:
            "CHANGE ORDER ADDENDUM — Veloce Apparel Co.\n\nScope Addition: Implement tiered international shipping rate calculation by parcel weight and region (US, UK, EU) within Stripe Checkout.\nEstimated Effort: 6 hours @ $165/hr = $990.00 USD.\nTimeline Impact: +2 business days.\nApproval: Reply 'Approved' to authorize this addendum outside the baseline SOW.",
        },
      },
      {
        id: "req-ecom-3",
        requesterName: "Derek Thorne (COO)",
        channel: "Call Notes",
        title: "Build bidirectional NetSuite ERP order & warehouse sync",
        message:
          "Before launch next week, we need every completed order to push line items into our NetSuite ERP and pull real-time warehouse bin counts back every 5 minutes.",
        createdAt: "2026-12-03T09:00:00.000Z",
        audit: null,
      },
    ],
  },
  {
    id: "proj-ai-retainer",
    clientName: "Summit Logistics Group",
    projectName: "AI Workflow Automation Retainer",
    hourlyRate: 195,
    includedRevisions: 3,
    baselineDeliverables: [
      "Monthly maintenance and prompt tuning for 2 existing document-extraction pipelines",
      "Webhook monitoring and Slack alert routing for failed runs",
      "Up to 3 prompt/schema revision cycles per month",
      "Excludes: training custom fine-tuned models, building net-new customer-facing chat UIs, and SOC2 compliance audits",
    ],
    requests: [
      {
        id: "req-ai-1",
        requesterName: "Carlos Mendez (Ops Director)",
        channel: "Slack",
        title: "Tune bill-of-lading extraction prompt for new carrier format",
        message:
          "Maersk updated their PDF layout this week and our container ID field is occasionally missing. Can you adjust the extraction prompt and schema?",
        createdAt: "2026-12-01T16:40:00.000Z",
        audit: {
          status: "IN_SCOPE",
          confidenceScore: 98,
          matchedDeliverable:
            "Monthly maintenance and prompt tuning for 2 existing document-extraction pipelines",
          estimatedExtraHours: 0,
          reasoning:
            "Updating the extraction prompt and schema for an existing pipeline is directly covered under monthly maintenance and the 3 included revision cycles.",
          changeOrderDraft: "",
        },
      },
      {
        id: "req-ai-2",
        requesterName: "Carlos Mendez (Ops Director)",
        channel: "Ticket",
        title: "Add Microsoft Teams mirror for webhook failure alerts",
        message:
          "Our night-shift dispatchers use Microsoft Teams instead of Slack. Can we mirror the failed-run alerts to a Teams channel too?",
        createdAt: "2026-12-02T11:20:00.000Z",
        audit: null,
      },
      {
        id: "req-ai-3",
        requesterName: "Priya Nair (VP Product)",
        channel: "Email",
        title: "Build a public customer-facing shipment tracking AI chatbot",
        message:
          "We'd love to embed an AI chat widget on our public website so freight customers can ask natural-language questions about their shipments.",
        createdAt: "2026-12-03T08:15:00.000Z",
        audit: {
          status: "OUT_OF_SCOPE",
          confidenceScore: 99,
          matchedDeliverable: null,
          estimatedExtraHours: 32,
          reasoning:
            "The baseline retainer explicitly excludes building net-new customer-facing chat UIs and only covers internal document-extraction pipelines and webhook alerts.",
          changeOrderDraft:
            "CHANGE ORDER ADDENDUM — Summit Logistics Group\n\nScope Addition: Design, build, and embed a public customer-facing shipment tracking AI chat widget with authenticated shipment lookup.\nEstimated Effort: 32 hours @ $195/hr = $6,240.00 USD.\nTimeline Impact: 10 business days upon written approval.\nApproval: Billed separately from the monthly AI Workflow Automation Retainer.",
        },
      },
    ],
  },
  {
    id: "proj-mobile-redesign",
    clientName: "PulseFit Wellness",
    projectName: "Mobile App Redesign",
    hourlyRate: 150,
    includedRevisions: 2,
    baselineDeliverables: [
      "Figma UI/UX redesign for 12 core iOS/Android screens (Onboarding, Today, Workout Player, Profile)",
      "Interactive clickable prototype in Figma for stakeholder review",
      "Design system token handoff (colors, typography, spacing, icons)",
      "Up to 2 revision rounds on the 12 core screens",
      "Excludes: React Native frontend coding, Apple Watch companion screens, and custom Lottie 3D illustrations",
    ],
    requests: [
      {
        id: "req-mob-1",
        requesterName: "Hannah Brooks (Founder)",
        channel: "Email",
        title: "Swap Workout Player pause button placement & typography scale",
        message:
          "After testing the Figma prototype, can we move the pause button below the timer and bump the timer font size up by 4px? This is our 1st revision.",
        createdAt: "2026-12-01T13:10:00.000Z",
        audit: {
          status: "IN_SCOPE",
          confidenceScore: 97,
          matchedDeliverable:
            "Up to 2 revision rounds on the 12 core screens",
          estimatedExtraHours: 0,
          reasoning:
            "This layout and typography tweak on the Workout Player screen is part of the 2 included revision rounds for the 12 core screens.",
          changeOrderDraft: "",
        },
      },
      {
        id: "req-mob-2",
        requesterName: "Hannah Brooks (Founder)",
        channel: "Slack",
        title: "Add 4 extra screens for Nutrition & Macro Tracker tab",
        message:
          "Our nutritionist advisor wants us to add a new Macro Tracker tab with 4 screens (Daily Log, Barcode Scan, Meal Detail, Weekly Chart) to the Figma file.",
        createdAt: "2026-12-02T17:05:00.000Z",
        audit: null,
      },
      {
        id: "req-mob-3",
        requesterName: "Liam Patel (Engineering Lead)",
        channel: "Call Notes",
        title: "Design Apple Watch companion workout screens + Lottie 3D badges",
        message:
          "Can your team also design 6 Apple Watch companion screens and create 5 custom 3D Lottie badge animations for streak milestones?",
        createdAt: "2026-12-03T12:00:00.000Z",
        audit: null,
      },
    ],
  },
];
