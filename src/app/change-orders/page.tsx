"use client";

import React, { useState } from "react";
import { Check, Copy, DollarSign, FileText } from "lucide-react";
import { ChangeOrderStatus } from "@/data/seedProjects";
import { useProjects } from "@/context/ProjectContext";

const CO_STATUS_BADGE: Record<ChangeOrderStatus, string> = {
  Draft: "bg-slate-100 text-slate-700 border-slate-200",
  Sent: "bg-amber-100 text-amber-800 border-amber-200",
  Approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default function ChangeOrdersPage() {
  const { projects, updateChangeOrderStatus } = useProjects();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"ALL" | ChangeOrderStatus>(
    "ALL"
  );

  const items = projects.flatMap((project) =>
    project.requests
      .filter((req) => req.audit && req.audit.status !== "IN_SCOPE")
      .map((req) => ({
        projectId: project.id,
        clientName: project.clientName,
        projectName: project.projectName,
        hourlyRate: project.hourlyRate,
        request: req,
        audit: req.audit!,
        coStatus: (req.changeOrderStatus ?? "Draft") as ChangeOrderStatus,
        billableTotal: req.audit!.estimatedExtraHours * project.hourlyRate,
      }))
  );

  const filteredItems = items.filter(
    (item) => statusFilter === "ALL" || item.coStatus === statusFilter
  );

  const totalBillable = items.reduce((s, i) => s + i.billableTotal, 0);
  const approvedBillable = items
    .filter((i) => i.coStatus === "Approved")
    .reduce((s, i) => s + i.billableTotal, 0);

  async function handleCopy(id: string, text: string) {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Change Orders &amp; Billing
          </h1>
          <p className="text-sm text-slate-500">
            Track all borderline and out-of-scope requests, manage approval
            status, and export client addendums.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | ChangeOrderStatus)
            }
            aria-label="Filter change orders by status"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            <option value="ALL">All Statuses ({items.length})</option>
            <option value="Draft">Draft</option>
            <option value="Sent">Sent</option>
            <option value="Approved">Approved</option>
          </select>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Change-Order Pipeline
          </span>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            $
            {totalBillable.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <span className="text-xs text-slate-500">
            {items.length} out-of-scope / borderline items
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Approved Revenue
          </span>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            $
            {approvedBillable.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <span className="text-xs text-slate-500">
            Signed off for billing
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Pending Client Sign-Off
          </span>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            $
            {(totalBillable - approvedBillable).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <span className="text-xs text-slate-500">Draft &amp; Sent</span>
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No change-order items match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.request.id}
              className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-slate-700">
                    {item.clientName} — {item.projectName}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${CO_STATUS_BADGE[item.coStatus]}`}
                  >
                    {item.coStatus}
                  </span>
                </div>

                <h2 className="mt-2 text-base font-bold text-slate-900">
                  {item.request.title}
                </h2>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                  <DollarSign className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  <span>
                    {item.audit.estimatedExtraHours} hrs × ${item.hourlyRate}
                    /hr = $
                    {item.billableTotal.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                {item.audit.changeOrderDraft ? (
                  <pre className="mt-3 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans text-xs leading-relaxed text-slate-700">
                    {item.audit.changeOrderDraft}
                  </pre>
                ) : (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    <FileText className="mr-1 inline h-3.5 w-3.5" />
                    {item.audit.reasoning}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1.5">
                  {(["Draft", "Sent", "Approved"] as ChangeOrderStatus[]).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() =>
                          updateChangeOrderStatus(
                            item.projectId,
                            item.request.id,
                            status
                          )
                        }
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                          item.coStatus === status
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  disabled={!item.audit.changeOrderDraft}
                  onClick={() =>
                    handleCopy(item.request.id, item.audit.changeOrderDraft)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  {copiedId === item.request.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Addendum
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
