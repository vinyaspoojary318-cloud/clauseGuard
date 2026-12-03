import { Project, ScopeRequest } from "@/types/clauseguard";

export const SEED_PROJECTS: Project[] = [
  {
    id: "proj-acme-retainer",
    name: "SaaS Marketing Site & Webflow Retainer",
    clientName: "Acme Cloud Corp",
    engagementType: "Retainer",
    hourlyRate: 165,
    monthlyRetainerHours: 40,
    hoursUsed: 31,
    status: "At Risk",
    startDate: "2026-09-01",
    deliverables: [
      {
        id: "del-1",
        title: "Landing Page Copy & Layout Refreshes",
        description:
          "Up to 2 landing page layout updates or conversion copy refreshes per month using existing design system tokens.",
        allocatedHours: 16,
        exclusions: [
          "Custom WebGL or 3D animations",
          "Net-new brand identity or logo redesign",
        ],
      },
      {
        id: "del-2",
        title: "CMS & SEO Technical Maintenance",
        description:
          "Monthly schema markup checks, meta tag updates, broken-link fixes, and blog template maintenance.",
        allocatedHours: 12,
        exclusions: [
          "Full site migration to another CMS",
          "Programmatic SEO backend engineering",
        ],
      },
      {
        id: "del-3",
        title: "Analytics & HubSpot Form Wiring",
        description:
          "Standard UTM tracking and HubSpot embedded lead-capture form maintenance.",
        allocatedHours: 12,
        exclusions: [
          "Custom Salesforce Apex triggers",
          "Multi-touch attribution data warehouse",
        ],
      },
    ],
  },
  {
    id: "proj-northstar-mvp",
    name: "FinTech Client Portal MVP",
    clientName: "Northstar Capital",
    engagementType: "Fixed-Scope",
    hourlyRate: 195,
    monthlyRetainerHours: 120,
    hoursUsed: 84,
    status: "Active",
    startDate: "2026-10-15",
    deliverables: [
      {
        id: "del-4",
        title: "Investor Dashboard & Portfolio Summary",
        description:
          "Read-only portfolio overview with quarterly performance charts and PDF statement downloads.",
        allocatedHours: 50,
        exclusions: [
          "Real-time stock ticker WebSocket feeds",
          "Direct ACH/wire transfer initiation",
        ],
      },
      {
        id: "del-5",
        title: "Role-Based Auth & MFA Onboarding",
        description:
          "Email/password login with TOTP MFA and two roles: Admin and Investor.",
        allocatedHours: 35,
        exclusions: [
          "Enterprise SAML/Okta SSO",
          "Custom hardware security key provisioning",
        ],
      },
      {
        id: "del-6",
        title: "Document Vault (Read & Download)",
        description:
          "Secure S3-backed document list filtered by tax year with signed download URLs.",
        allocatedHours: 35,
        exclusions: [
          "In-browser PDF redaction/annotation editor",
          "Automated DocuSign e-signature workflows",
        ],
      },
    ],
  },
];

export const SEED_REQUESTS: ScopeRequest[] = [
  {
    id: "req-101",
    projectId: "proj-acme-retainer",
    requesterName: "Elena Vance (VP Marketing)",
    channel: "Slack",
    title: "Add interactive 3D pricing calculator + Salesforce custom sync",
    description:
      "Hey team! Before our board meeting next Thursday, can we replace the static pricing table with an interactive 3D WebGL ROI calculator and sync every slider calculation directly into custom Salesforce Opportunity objects?",
    urgency: "High",
    status: "Change Order Drafted",
    createdAt: "2026-12-01T14:20:00.000Z",
    analysis: {
      verdict: "out_of_scope",
      confidence: 96,
      driftScore: 92,
      matchedDeliverable: "Analytics & HubSpot Form Wiring",
      reasoning:
        "The baseline explicitly excludes custom WebGL/3D animations and Salesforce integrations. The retainer only covers standard design-system landing page refreshes and HubSpot form wiring.",
      estimatedHours: 28,
      estimatedCost: 4620,
      riskFlags: [
        "Explicitly excluded capability (WebGL / 3D)",
        "Unbudgeted CRM engineering (Salesforce custom objects)",
        "Tight deadline risk (board meeting next Thursday)",
      ],
      changeOrderAddendum: {
        id: "co-101",
        title: "CO-2026-101: Interactive ROI Calculator & Salesforce Sync",
        summary:
          "Addition of a custom interactive pricing/ROI calculator and bidirectional Salesforce Opportunity field mapping outside the standard monthly Webflow retainer.",
        scopeAddition:
          "Design and build interactive ROI calculator component (2D/lightweight canvas) and custom webhook middleware to create/update Salesforce Opportunity records.",
        feeBreakdown: "28 estimated hours × $165/hr = $4,620.00 USD",
        timelineImpact:
          "Adds 7 business days from signed addendum; does not consume monthly retainer hours.",
        approvalClause:
          "Work commences upon written client approval via email or signature. Billed 50% upfront, 50% upon staging sign-off.",
        generatedAt: "2026-12-01T14:22:00.000Z",
      },
      modelUsed: "llama-3.3-70b-versatile",
      analyzedAt: "2026-12-01T14:22:00.000Z",
    },
  },
  {
    id: "req-102",
    projectId: "proj-acme-retainer",
    requesterName: "Marcus Chen (Growth Lead)",
    channel: "Email",
    title: "Update Q4 hero headline & swap customer logos on /enterprise",
    description:
      "Please update the H1 copy on our /enterprise landing page to match our new Q4 messaging and swap out two customer logos in the trust bar.",
    urgency: "Low",
    status: "Approved (In-Scope)",
    createdAt: "2026-12-02T09:15:00.000Z",
    analysis: {
      verdict: "in_scope",
      confidence: 98,
      driftScore: 8,
      matchedDeliverable: "Landing Page Copy & Layout Refreshes",
      reasoning:
        "This request is a routine copy and asset swap using existing design system tokens, which falls squarely under the monthly Landing Page Copy & Layout Refreshes deliverable.",
      estimatedHours: 1.5,
      estimatedCost: 247.5,
      riskFlags: [],
      changeOrderAddendum: null,
      modelUsed: "llama-3.3-70b-versatile",
      analyzedAt: "2026-12-02T09:16:00.000Z",
    },
  },
  {
    id: "req-103",
    projectId: "proj-northstar-mvp",
    requesterName: "David Ross (CTO)",
    channel: "Call Notes",
    title: "Enable Okta SAML SSO for institutional LP logins",
    description:
      "Our largest institutional LP asked if their team can log in with their corporate Okta SAML SSO instead of email/password + TOTP.",
    urgency: "Medium",
    status: "Pending Audit",
    createdAt: "2026-12-03T11:05:00.000Z",
    analysis: null,
  },
];
