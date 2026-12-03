"use client";

import React from "react";
import { AlertTriangle, Briefcase, Clock, DollarSign } from "lucide-react";
import { useProjects } from "@/context/ProjectContext";

export function SummaryMetrics() {
  const { projects } = useProjects();

  const allRequests = projects.flatMap((p) =>
    p.requests.map((r) => ({ ...r, hourlyRate: p.hourlyRate }))
  );

  const pendingCount = allRequests.filter((r) => !r.audit).length;

  const protectedValue = allRequests.reduce((sum, req) => {
    if (req.audit && req.audit.status !== "IN_SCOPE") {
      return sum + req.audit.estimatedExtraHours * req.hourlyRate;
    }
    return sum;
  }, 0);

  const extraHoursDetected = allRequests.reduce((sum, req) => {
    if (req.audit && req.audit.status !== "IN_SCOPE") {
      return sum + req.audit.estimatedExtraHours;
    }
    return sum;
  }, 0);

  const cards = [
    {
      label: "Active Engagements",
      value: String(projects.length),
      sub: `${allRequests.length} total client requests`,
      icon: Briefcase,
      tone: "text-slate-700 bg-slate-100",
    },
    {
      label: "Pending Scope Audits",
      value: String(pendingCount),
      sub: "Awaiting Groq AI review",
      icon: AlertTriangle,
      tone: "text-amber-700 bg-amber-100",
    },
    {
      label: "Protected Billable Value",
      value: `$${protectedValue.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
      sub: "Borderline & out-of-scope",
      icon: DollarSign,
      tone: "text-emerald-700 bg-emerald-100",
    },
    {
      label: "Extra Scope Hours",
      value: `${extraHoursDetected} hrs`,
      sub: "Flagged for change orders",
      icon: Clock,
      tone: "text-indigo-700 bg-indigo-100",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ label, value, sub, icon: Icon, tone }) => (
        <div
          key={label}
          className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {label}
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{sub}</p>
          </div>
          <div className={`rounded-lg p-2.5 ${tone}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      ))}
    </section>
  );
}
