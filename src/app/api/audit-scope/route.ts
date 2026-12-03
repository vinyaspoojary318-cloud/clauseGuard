import Groq from "groq-sdk";
import { NextResponse } from "next/server";

const GROQ_MODEL = "llama-3.3-70b-versatile";

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "gsk_your_groq_api_key_here") {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is missing. Add it to .env.local on the server and restart.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const {
      clientName,
      projectName,
      hourlyRate,
      includedRevisions,
      baselineDeliverables,
      requestTitle,
      requestMessage,
    } = body;

    if (!requestMessage?.trim() || !Array.isArray(baselineDeliverables)) {
      return NextResponse.json(
        { error: "requestMessage and baselineDeliverables are required." },
        { status: 400 }
      );
    }

    const groq = new Groq({ apiKey });

    const systemPrompt = `You are ClauseGuard, a strict B2B Contract & Scope Auditor.
Ground your analysis ONLY in the provided project's baselineDeliverables, hourlyRate, and includedRevisions. Do NOT invent deliverables or exclusions that are not listed.

Return ONLY valid JSON matching this exact schema:
{
  "status": "IN_SCOPE" | "BORDERLINE" | "OUT_OF_SCOPE",
  "confidenceScore": number (0 to 100),
  "matchedDeliverable": string | null (exact string from baselineDeliverables if matched, or null),
  "estimatedExtraHours": number (0 if IN_SCOPE, otherwise realistic hours > 0),
  "reasoning": string (concise 2-3 sentence explanation explicitly referencing the baselineDeliverables),
  "changeOrderDraft": string (empty string "" if IN_SCOPE; otherwise a ready-to-send client addendum citing the scope addition, estimatedExtraHours * hourlyRate fee, and approval line)
}`;

    const userPrompt = JSON.stringify({
      clientName,
      projectName,
      hourlyRate,
      includedRevisions,
      baselineDeliverables,
      incomingRequest: {
        title: requestTitle || "Client Request",
        message: requestMessage,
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
        { error: "Groq returned an empty response." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(content);
    const status =
      parsed.status === "IN_SCOPE" ||
      parsed.status === "BORDERLINE" ||
      parsed.status === "OUT_OF_SCOPE"
        ? parsed.status
        : "BORDERLINE";

    return NextResponse.json({
      status,
      confidenceScore: Math.min(
        100,
        Math.max(0, Number(parsed.confidenceScore) || 85)
      ),
      matchedDeliverable:
        typeof parsed.matchedDeliverable === "string"
          ? parsed.matchedDeliverable
          : null,
      estimatedExtraHours:
        status === "IN_SCOPE"
          ? 0
          : Math.max(0.5, Number(parsed.estimatedExtraHours) || 2),
      reasoning:
        typeof parsed.reasoning === "string"
          ? parsed.reasoning
          : "Evaluated against project baseline deliverables.",
      changeOrderDraft:
        status === "IN_SCOPE"
          ? ""
          : typeof parsed.changeOrderDraft === "string"
            ? parsed.changeOrderDraft
            : "",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to audit scope with Groq.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
