import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { ScopeAnalysis, ScopeVerdict } from "@/types/clauseguard";

const GROQ_MODEL = "llama-3.3-70b-versatile";

interface RawGroqAudit {
  verdict?: string;
  confidence?: number;
  driftScore?: number;
  matchedDeliverable?: string | null;
  reasoning?: string;
  estimatedHours?: number;
  riskFlags?: string[];
  changeOrderAddendum?: {
    title?: string;
    summary?: string;
    scopeAddition?: string;
    timelineImpact?: string;
    approvalClause?: string;
  } | null;
}

function normalizeVerdict(value?: string): ScopeVerdict {
  if (value === "in_scope" || value === "borderline" || value === "out_of_scope") {
    return value;
  }
  return "borderline";
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "gsk_your_groq_api_key_here") {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is not configured. Add your Groq API key to .env.local on the server and restart the dev server.",
      },
      { status: 503 }
    );
  }

  try {
    const { requestId } = await request.json();
    if (!requestId) {
      return NextResponse.json(
        { error: "requestId is required." },
        { status: 400 }
      );
    }

    const store = getStore();
    const scopeRequest = store.requests.find((r) => r.id === requestId);
    if (!scopeRequest) {
      return NextResponse.json(
        { error: "Scope request not found." },
        { status: 404 }
      );
    }

    const project = store.projects.find((p) => p.id === scopeRequest.projectId);
    if (!project) {
      return NextResponse.json(
        { error: "Parent project not found." },
        { status: 404 }
      );
    }

    const groq = new Groq({ apiKey });

    const systemPrompt = `You are ClauseGuard, an expert B2B Agency & Consulting Scope Auditor.
Your job is to compare an incoming client request against the signed baseline Statement of Work (SOW) deliverables and explicit exclusions.
Respond ONLY with valid JSON matching this exact schema:
{
  "verdict": "in_scope" | "borderline" | "out_of_scope",
  "confidence": number (0 to 100),
  "driftScore": number (0 to 100, where 0 is 100% in-scope and 100 is severe scope creep),
  "matchedDeliverable": string | null (exact title of closest baseline deliverable, or null),
  "reasoning": string (2-3 crisp sentences citing specific deliverables or exclusions),
  "estimatedHours": number (realistic engineering/design/consulting hours, e.g. 1.5, 8, 24),
  "riskFlags": string[] (0-4 concise risk bullets, e.g. "Explicitly excluded capability", "Retainer capacity exceeded"),
  "changeOrderAddendum": null | {
    "title": string (e.g. "CO-2026-XXX: Short Descriptive Title"),
    "summary": string,
    "scopeAddition": string,
    "timelineImpact": string,
    "approvalClause": string
  }
}
If verdict is "out_of_scope" or "borderline", always generate a professional changeOrderAddendum. If verdict is "in_scope", set changeOrderAddendum to null.`;

    const userPrompt = JSON.stringify({
      project: {
        name: project.name,
        clientName: project.clientName,
        engagementType: project.engagementType,
        hourlyRate: project.hourlyRate,
        monthlyRetainerHours: project.monthlyRetainerHours,
        hoursUsed: project.hoursUsed,
        remainingHours: Math.max(0, project.monthlyRetainerHours - project.hoursUsed),
        deliverables: project.deliverables,
      },
      incomingRequest: {
        requesterName: scopeRequest.requesterName,
        channel: scopeRequest.channel,
        urgency: scopeRequest.urgency,
        title: scopeRequest.title,
        description: scopeRequest.description,
      },
    });

    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const rawContent = completion.choices[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json(
        { error: "Groq returned an empty response." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawContent) as RawGroqAudit;
    const verdict = normalizeVerdict(parsed.verdict);
    const estimatedHours = Math.max(0.5, Number(parsed.estimatedHours) || 2);
    const estimatedCost =
      Math.round(estimatedHours * project.hourlyRate * 100) / 100;
    const now = new Date().toISOString();

    const analysis: ScopeAnalysis = {
      verdict,
      confidence: Math.min(100, Math.max(0, Number(parsed.confidence) || 85)),
      driftScore: Math.min(100, Math.max(0, Number(parsed.driftScore) || 50)),
      matchedDeliverable: parsed.matchedDeliverable ?? null,
      reasoning:
        parsed.reasoning || "Evaluated against baseline SOW deliverables.",
      estimatedHours,
      estimatedCost,
      riskFlags: Array.isArray(parsed.riskFlags) ? parsed.riskFlags : [],
      changeOrderAddendum:
        parsed.changeOrderAddendum && verdict !== "in_scope"
          ? {
              id: `co-${Date.now()}`,
              title:
                parsed.changeOrderAddendum.title ||
                `CO-${new Date().getFullYear()}: ${scopeRequest.title}`,
              summary: parsed.changeOrderAddendum.summary || "",
              scopeAddition: parsed.changeOrderAddendum.scopeAddition || "",
              feeBreakdown: `${estimatedHours} estimated hours × $${project.hourlyRate}/hr = $${estimatedCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`,
              timelineImpact:
                parsed.changeOrderAddendum.timelineImpact ||
                "Schedule impact to be confirmed upon signed addendum.",
              approvalClause:
                parsed.changeOrderAddendum.approvalClause ||
                "Work commences upon written client authorization. Billed separately from baseline retainer.",
              generatedAt: now,
            }
          : null,
      modelUsed: GROQ_MODEL,
      analyzedAt: now,
    };

    scopeRequest.analysis = analysis;
    if (verdict === "out_of_scope") {
      scopeRequest.status = "Change Order Drafted";
    } else if (verdict === "in_scope") {
      scopeRequest.status = "Approved (In-Scope)";
    }

    return NextResponse.json({ request: scopeRequest, analysis });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to run Groq scope audit.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
