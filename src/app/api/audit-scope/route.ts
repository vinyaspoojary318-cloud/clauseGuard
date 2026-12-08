import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { chunkProjectSOW, retrieveRelevantClauses } from "@/lib/rag/sowRetriever";

const GROQ_MODEL = "llama-3.3-70b-versatile";

interface AuditPayload {
  clientName?: string;
  projectName?: string;
  hourlyRate?: number;
  includedRevisions?: number;
  baselineDeliverables?: unknown;
  requestTitle?: string;
  requestMessage?: string;
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "gsk_your_groq_api_key_here") {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is missing. Add your key to .env.local on the server and restart the server.",
      },
      { status: 503 }
    );
  }

  let body: AuditPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const {
    clientName = "Client",
    projectName = "Engagement",
    hourlyRate = 150,
    includedRevisions = 2,
    baselineDeliverables,
    requestTitle = "Client Request",
    requestMessage,
  } = body;

  if (
    typeof requestMessage !== "string" ||
    requestMessage.trim().length < 5
  ) {
    return NextResponse.json(
      { error: "requestMessage must be a non-empty string (min 5 chars)." },
      { status: 400 }
    );
  }

  if (
    !Array.isArray(baselineDeliverables) ||
    baselineDeliverables.length === 0
  ) {
    return NextResponse.json(
      {
        error:
          "baselineDeliverables must be a non-empty array of SOW deliverables.",
      },
      { status: 400 }
    );
  }

  const sanitizedDeliverables = baselineDeliverables
    .filter((d): d is string => typeof d === "string" && d.trim().length > 0)
    .map((d) => d.trim());

  if (sanitizedDeliverables.length === 0) {
    return NextResponse.json(
      { error: "Provide at least one non-empty baseline deliverable." },
      { status: 400 }
    );
  }

  const rate =
    Number.isFinite(Number(hourlyRate)) && Number(hourlyRate) > 0
      ? Number(hourlyRate)
      : 150;
  const revisions =
    Number.isFinite(Number(includedRevisions)) && Number(includedRevisions) >= 0
      ? Number(includedRevisions)
      : 2;

  try {
    const groq = new Groq({ apiKey });

    // RAG Retrieval Step: chunk SOW deliverables/exclusions/policies and retrieve top-K clauses
    const sowChunks = chunkProjectSOW({
      baselineDeliverables: sanitizedDeliverables,
      hourlyRate: rate,
      includedRevisions: revisions,
    });
    const retrievedClauses = retrieveRelevantClauses(
      `${requestTitle} ${requestMessage}`,
      sowChunks,
      5
    );

    const systemPrompt = `You are ClauseGuard, a strict B2B Contract & Scope Auditor.
Ground your analysis ONLY in the retrieved SOW clauses, hourlyRate, and includedRevisions provided below. Do NOT invent deliverables or exclusions that are not listed.

Return ONLY valid JSON matching this exact schema:
{
  "status": "IN_SCOPE" | "BORDERLINE" | "OUT_OF_SCOPE",
  "confidenceScore": number (0 to 100),
  "matchedDeliverable": string | null (exact string from retrievedClauses or baselineDeliverables if matched, or null),
  "estimatedExtraHours": number (0 if IN_SCOPE, otherwise realistic hours > 0),
  "reasoning": string (concise 2-3 sentence explanation explicitly referencing the retrieved SOW clauses),
  "changeOrderDraft": string (empty string "" if IN_SCOPE; otherwise a ready-to-send client addendum citing the scope addition, estimatedExtraHours * hourlyRate fee, and approval line)
}`;

    const userPrompt = JSON.stringify({
      clientName: String(clientName),
      projectName: String(projectName),
      hourlyRate: rate,
      includedRevisions: revisions,
      retrievedClauses: retrievedClauses.map((c) => ({
        type: c.type,
        clause: c.text,
        relevance: c.score,
      })),
      baselineDeliverables: sanitizedDeliverables,
      incomingRequest: {
        title: String(requestTitle),
        message: requestMessage.trim(),
      },
    });

    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "Groq returned an empty completion." },
        { status: 502 }
      );
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json(
        { error: "Groq returned malformed JSON. Please retry the audit." },
        { status: 502 }
      );
    }

    const rawStatus = parsed.status;
    const status =
      rawStatus === "IN_SCOPE" ||
      rawStatus === "BORDERLINE" ||
      rawStatus === "OUT_OF_SCOPE"
        ? rawStatus
        : "BORDERLINE";

    const rawHours = Number(parsed.estimatedExtraHours);
    const estimatedExtraHours =
      status === "IN_SCOPE"
        ? 0
        : Number.isFinite(rawHours) && rawHours > 0
          ? Math.round(rawHours * 10) / 10
          : 2;

    const rawConfidence = Number(parsed.confidenceScore);
    const confidenceScore = Number.isFinite(rawConfidence)
      ? Math.min(100, Math.max(0, Math.round(rawConfidence)))
      : 85;

    const matchedDeliverable =
      typeof parsed.matchedDeliverable === "string" &&
      parsed.matchedDeliverable.trim().length > 0
        ? parsed.matchedDeliverable.trim()
        : null;

    const reasoning =
      typeof parsed.reasoning === "string" && parsed.reasoning.trim().length > 0
        ? parsed.reasoning.trim()
        : "Evaluated against the project's agreed baseline deliverables.";

    const changeOrderDraft =
      status === "IN_SCOPE"
        ? ""
        : typeof parsed.changeOrderDraft === "string" &&
            parsed.changeOrderDraft.trim().length > 0
          ? parsed.changeOrderDraft.trim()
          : `CHANGE ORDER ADDENDUM — ${clientName}\n\nScope Addition: ${requestTitle}\nEstimated Effort: ${estimatedExtraHours} hrs @ $${rate}/hr = $${(estimatedExtraHours * rate).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD.\nApproval: Reply 'Approved' to authorize this work outside the baseline SOW.`;

    return NextResponse.json({
      status,
      confidenceScore,
      matchedDeliverable,
      estimatedExtraHours,
      reasoning,
      changeOrderDraft,
    });
  } catch (err) {
    if (err instanceof Groq.APIError) {
      const status = err.status || 502;
      const message =
        status === 401
          ? "Groq API authentication failed. Verify GROQ_API_KEY in .env.local."
          : status === 429
            ? "Groq API rate limit reached. Please wait a moment and try again."
            : `Groq API error (${status}): ${err.message}`;
      return NextResponse.json({ error: message }, { status });
    }

    const message =
      err instanceof Error ? err.message : "Failed to audit scope with Groq.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
