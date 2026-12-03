import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const store = getStore();
  const index = store.requests.findIndex((r) => r.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  try {
    const updates = await request.json();
    const existing = store.requests[index];
    const updated = {
      ...existing,
      ...updates,
      id: existing.id,
    };
    store.requests[index] = updated;
    return NextResponse.json({ request: updated });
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
  const index = store.requests.findIndex((r) => r.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  store.requests.splice(index, 1);
  return NextResponse.json({ deleted: true, id });
}
