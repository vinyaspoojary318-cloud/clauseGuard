import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { Project } from "@/types/clauseguard";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ projects: store.projects });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      clientName,
      engagementType,
      hourlyRate,
      monthlyRetainerHours,
      deliverables,
    } = body;

    if (!name?.trim() || !clientName?.trim()) {
      return NextResponse.json(
        { error: "Project name and client name are required." },
        { status: 400 }
      );
    }

    const rate = Number(hourlyRate);
    const hours = Number(monthlyRetainerHours);
    if (!Number.isFinite(rate) || rate <= 0 || !Number.isFinite(hours) || hours <= 0) {
      return NextResponse.json(
        { error: "Hourly rate and allocated hours must be positive numbers." },
        { status: 400 }
      );
    }

    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name: name.trim(),
      clientName: clientName.trim(),
      engagementType: engagementType || "Retainer",
      hourlyRate: rate,
      monthlyRetainerHours: hours,
      hoursUsed: 0,
      status: "Active",
      startDate: new Date().toISOString().slice(0, 10),
      deliverables: Array.isArray(deliverables) ? deliverables : [],
    };

    const store = getStore();
    store.projects.unshift(newProject);
    return NextResponse.json({ project: newProject }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
