"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Filter,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useProjects } from "@/context/ProjectContext";
import { AuditStatus } from "@/data/seedProjects";
import { SummaryMetrics } from "@/components/SummaryMetrics";
import { RequestForm } from "@/components/RequestForm";
import { AiAuditPanel } from "@/components/AiAuditPanel";

export default function ScopeAuditorPage() {
  const {
    projects,
    activeProjectId,
    setActiveProjectId,
    activeProject,
    auditingRequestId,
    error,
    clearError,
    auditRequest,
    deleteRequest,
    resetDemoData,
  } = useProjects();

  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PENDING" | AuditStatus
  >("ALL");

  const visibleRequests = (activeProject?.requests ?? []).filter((req) => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "PENDING") return !req.audit;
    return req.audit?.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Scope Auditor Workspace
          </h1>
          <p className="text-sm text-slate-500">
            Compare incoming client messages against baseline deliverables and
            generate grounded change orders with Groq AI.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="rounded p-1 text-rose-600 hover:bg-rose-100"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <SummaryMetrics />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-4">
          <RequestForm />

          {activeProject && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Baseline Deliverables
                </h3>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {activeProject.includedRevisions} revisions incl.
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {activeProject.clientName} • ${activeProject.hourlyRate}/hr
              </p>
              <ul className="mt-3 space-y-2">
                {activeProject.baselineDeliverables.map((item) => (
                  <li
                    key={item}
                    className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Filter className="h-4 w-4" />
              <span>Project &amp; Status:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={activeProject?.id ?? activeProjectId}
                onChange={(e) => setActiveProjectId(e.target.value)}
                aria-label="Select project"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-slate-900 focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.clientName} — {p.projectName}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "ALL" | "PENDING" | AuditStatus
                  )
                }
                aria-label="Filter by audit status"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-slate-900 focus:outline-none"
              >
                <option value="ALL">All Requests</option>
                <option value="PENDING">Pending Audit</option>
                <option value="OUT_OF_SCOPE">Out of Scope</option>
                <option value="BORDERLINE">Borderline</option>
                <option value="IN_SCOPE">In Scope</option>
              </select>
            </div>
          </div>

          {!activeProject || visibleRequests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No requests match the selected filter. Log a new client message or
              switch engagements.
            </div>
          ) : (
            <div className="space-y-4">
              {visibleRequests.map((req) => {
                const isAuditing = auditingRequestId === req.id;
                return (
                  <article
                    key={req.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                            {req.channel}
                          </span>
                          <span>•</span>
                          <span>{req.requesterName}</span>
                          <span>•</span>
                          <span>
                            {new Date(req.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {req.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isAuditing}
                          onClick={() => auditRequest(activeProject.id, req.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                        >
                          {isAuditing ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                          {isAuditing
                            ? "Auditing..."
                            : req.audit
                              ? "Re-Audit"
                              : "Run Groq Audit"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteRequest(activeProject.id, req.id)
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete request"
                          title="Delete request"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                      &ldquo;{req.message}&rdquo;
                    </p>

                    {req.audit && (
                      <AiAuditPanel
                        audit={req.audit}
                        hourlyRate={activeProject.hourlyRate}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
