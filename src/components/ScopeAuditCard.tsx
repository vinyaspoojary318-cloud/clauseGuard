"use client";

import React from "react";
import {
  AlertOctagon,
  CheckCircle2,
  FileText,
  HelpCircle,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ChangeOrderAddendum, Project, ScopeRequest } from "@/types/clauseguard";

interface ScopeAuditCardProps {
  request: ScopeRequest;
  project?: Project;
  isAnalyzing: boolean;
  onAnalyze: (requestId: string) => void;
  onStatusChange: (
    requestId: string,
    status: ScopeRequest["status"]
  ) => void;
  onDelete: (requestId: string) => void;
  onViewAddendum: (addendum: ChangeOrderAddendum, clientName: string) => void;
}

const VERDICT_CONFIG = {
  in_scope: {
    label: "In-Scope",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    bar: "bg-emerald-500",
    icon: CheckCircle2,
  },
  borderline: {
    label: "Borderline",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    bar: "bg-amber-500",
    icon: HelpCircle,
  },
  out_of_scope: {
    label: "Out-of-Scope",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    bar: "bg-rose-500",
    icon: AlertOctagon,
  },
};

export function ScopeAuditCard({
  request,
  project,
  isAnalyzing,
  onAnalyze,
  onStatusChange,
  onDelete,
  onViewAddendum,
}: ScopeAuditCardProps) {
  const { analysis } = request;
  const verdictMeta = analysis ? VERDICT_CONFIG[analysis.verdict] : null;
  const VerdictIcon = verdictMeta?.icon;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {project?.clientName ?? "Unknown Client"}
            </span>
            <span>•</span>
            <span>{project?.name ?? "Unknown Project"}</span>
            <span>•</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
              {request.channel}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 font-medium ${
                request.urgency === "High"
                  ? "bg-rose-50 text-rose-700"
                  : request.urgency === "Medium"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-slate-100 text-slate-600"
              }`}
            >
              {request.urgency} Urgency
            </span>
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            {request.title}
          </h3>
          <p className="text-xs text-slate-500">
            Requested by {request.requesterName} •{" "}
            {new Date(request.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {verdictMeta && VerdictIcon ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${verdictMeta.badge}`}
            >
              <VerdictIcon className="h-3.5 w-3.5" />
              {verdictMeta.label}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Pending Audit
            </span>
          )}
          <button
            type="button"
            onClick={() => onDelete(request.id)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            title="Delete request"
            aria-label="Delete request"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
        &ldquo;{request.description}&rdquo;
      </p>

      {analysis ? (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Scope Drift Score</span>
                <span className="font-bold text-slate-900">
                  {analysis.driftScore}/100
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${verdictMeta?.bar ?? "bg-slate-600"}`}
                  style={{ width: `${analysis.driftScore}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
              <span className="block text-xs text-slate-500">
                Estimated Effort
              </span>
              <span className="mt-1 block text-lg font-bold text-slate-900">
                {analysis.estimatedHours} hrs
              </span>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
              <span className="block text-xs text-slate-500">
                Billable Impact
              </span>
              <span className="mt-1 block text-lg font-bold text-slate-900">
                ${analysis.estimatedCost.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          <div className="text-sm text-slate-700">
            <span className="font-semibold text-slate-900">
              AI Audit Reasoning:{" "}
            </span>
            {analysis.reasoning}
            {analysis.matchedDeliverable && (
              <span className="mt-1 block text-xs text-slate-500">
                Closest SOW Deliverable:{" "}
                <strong className="text-slate-700">
                  {analysis.matchedDeliverable}
                </strong>{" "}
                ({analysis.confidence}% confidence via {analysis.modelUsed})
              </span>
            )}
          </div>

          {analysis.riskFlags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {analysis.riskFlags.map((flag) => (
                <span
                  key={flag}
                  className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700"
                >
                  {flag}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor={`status-${request.id}`}
            className="text-xs font-medium text-slate-500"
          >
            Status:
          </label>
          <select
            id={`status-${request.id}`}
            value={request.status}
            onChange={(e) =>
              onStatusChange(
                request.id,
                e.target.value as ScopeRequest["status"]
              )
            }
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            <option value="Pending Audit">Pending Audit</option>
            <option value="Approved (In-Scope)">Approved (In-Scope)</option>
            <option value="Change Order Drafted">Change Order Drafted</option>
            <option value="Declined">Declined</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {analysis?.changeOrderAddendum && (
            <button
              type="button"
              onClick={() =>
                onViewAddendum(
                  analysis.changeOrderAddendum!,
                  project?.clientName ?? "Client"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <FileText className="h-3.5 w-3.5" />
              View Change Order
            </button>
          )}

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => onAnalyze(request.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAnalyzing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            )}
            {isAnalyzing
              ? "Auditing..."
              : analysis
                ? "Re-Audit with Groq"
                : "Run Groq Scope Audit"}
          </button>
        </div>
      </div>
    </article>
  );
}
