"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
} from "lucide-react";
import { AuditStatus, ScopeAuditResult } from "@/data/seedProjects";

interface AiAuditPanelProps {
  audit: ScopeAuditResult;
  hourlyRate: number;
}

const STATUS_META: Record<
  AuditStatus,
  { label: string; badgeClass: string; icon: typeof CheckCircle2 }
> = {
  IN_SCOPE: {
    label: "IN SCOPE",
    badgeClass: "border-emerald-200 bg-emerald-100 text-emerald-800",
    icon: CheckCircle2,
  },
  BORDERLINE: {
    label: "BORDERLINE",
    badgeClass: "border-amber-200 bg-amber-100 text-amber-800",
    icon: HelpCircle,
  },
  OUT_OF_SCOPE: {
    label: "OUT OF SCOPE",
    badgeClass: "border-rose-200 bg-rose-100 text-rose-800",
    icon: AlertOctagon,
  },
};

export function AiAuditPanel({ audit, hourlyRate }: AiAuditPanelProps) {
  const [copied, setCopied] = useState(false);
  const [draftOpen, setDraftOpen] = useState(false);

  const meta = STATUS_META[audit.status] ?? STATUS_META.BORDERLINE;
  const StatusIcon = meta.icon;
  const estimatedCost = audit.estimatedExtraHours * hourlyRate;

  async function handleCopyDraft() {
    if (!audit.changeOrderDraft) return;
    await navigator.clipboard.writeText(audit.changeOrderDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-3.5 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${meta.badgeClass}`}
        >
          <StatusIcon className="h-3.5 w-3.5 shrink-0" />
          {meta.label}
        </span>

        <span className="text-xs font-medium text-slate-600">
          Confidence:{" "}
          <strong className="text-slate-900">{audit.confidenceScore}%</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-2.5">
          <span className="block text-[11px] font-medium text-slate-500">
            Matched Deliverable
          </span>
          <span
            className="mt-0.5 block break-words text-xs font-semibold text-slate-900"
            title={audit.matchedDeliverable ?? "None"}
          >
            {audit.matchedDeliverable ?? "None (Not in Baseline)"}
          </span>
        </div>

        <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-2.5">
          <span className="block text-[11px] font-medium text-slate-500">
            Estimated Extra Hours
          </span>
          <span className="mt-0.5 block text-sm font-bold text-slate-900">
            {audit.estimatedExtraHours} hrs
          </span>
        </div>

        <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-2.5">
          <span className="block text-[11px] font-medium text-slate-500">
            Billable Impact (${hourlyRate}/hr)
          </span>
          <span className="mt-0.5 block text-sm font-bold text-slate-900">
            $
            {estimatedCost.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-slate-700">
        <span className="font-semibold text-slate-900">Audit Reasoning: </span>
        {audit.reasoning}
      </p>

      {audit.changeOrderDraft && (
        <div className="rounded-lg border border-emerald-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <button
              type="button"
              onClick={() => setDraftOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-emerald-800 uppercase hover:text-emerald-950"
            >
              {draftOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
              Change-Order Addendum Draft
            </button>

            <button
              type="button"
              onClick={handleCopyDraft}
              className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy Draft
                </>
              )}
            </button>
          </div>

          {draftOpen && (
            <pre className="whitespace-pre-wrap border-t border-emerald-100 px-3 py-2.5 font-sans text-xs leading-relaxed text-slate-700">
              {audit.changeOrderDraft}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
