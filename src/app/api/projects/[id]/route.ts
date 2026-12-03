import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const store = getStore();
  const index = store.projects.findIndex((p) => p.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  try {
    const updates = await request.json();
    const existing = store.projects[index];
    const updated = {
      ...existing,
      ...updates,
      id: existing.id,
    };
    store.projects[index] = updated;
    return NextResponse.json({ project: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid update payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const store = getStore();
  const index = store.projects.findIndex((p) => p.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  store.projects.splice(index, 1);
  store.requests = store.requests.filter((r) => r.projectId !== id);
  return NextResponse.json({ deleted: true, id });
}
