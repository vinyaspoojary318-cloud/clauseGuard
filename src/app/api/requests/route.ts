import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { ScopeRequest } from "@/types/clauseguard";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ requests: store.requests });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { projectId, requesterName, channel, title, description, urgency } =
      body;

    if (!projectId || !requesterName?.trim() || !title?.trim() || !description?.trim()) {
      return NextResponse.json(
        {
          error:
            "Project, requester name, request title, and description are required.",
        },
        { status: 400 }
      );
    }

    const store = getStore();
    const projectExists = store.projects.some((p) => p.id === projectId);
    if (!projectExists) {
      return NextResponse.json(
        { error: "Selected project does not exist." },
        { status: 404 }
      );
    }

    const newRequest: ScopeRequest = {
      id: `req-${Date.now()}`,
      projectId,
      requesterName: requesterName.trim(),
      channel: channel || "Email",
      title: title.trim(),
      description: description.trim(),
      urgency: urgency || "Medium",
      status: "Pending Audit",
      createdAt: new Date().toISOString(),
      analysis: null,
    };

    store.requests.unshift(newRequest);
    return NextResponse.json({ request: newRequest }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
