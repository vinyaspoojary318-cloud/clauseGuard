"use client";

import React, { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { ChangeOrderAddendum } from "@/types/clauseguard";

interface AddendumModalProps {
  addendum: ChangeOrderAddendum | null;
  clientName: string;
  onClose: () => void;
}

export function AddendumModal({
  addendum,
  clientName,
  onClose,
}: AddendumModalProps) {
  const [copied, setCopied] = useState(false);

  if (!addendum) return null;

  const formattedText = [
    `CHANGE ORDER ADDENDUM — ${addendum.title}`,
    `Client: ${clientName}`,
    `Generated: ${new Date(addendum.generatedAt).toLocaleDateString()}`,
    "",
    `1. Summary`,
    addendum.summary,
    "",
    `2. Additional Scope of Work`,
    addendum.scopeAddition,
    "",
    `3. Fee Breakdown`,
    addendum.feeBreakdown,
    "",
    `4. Timeline Impact`,
    addendum.timelineImpact,
    "",
    `5. Authorization`,
    addendum.approvalClause,
  ].join("\n");

  async function handleCopy() {
    await navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
              Change-Order Addendum
            </span>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900">
              {addendum.title}
            </h2>
            <p className="text-xs text-slate-500">Prepared for {clientName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-slate-700">
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Executive Summary
            </h3>
            <p className="mt-1">{addendum.summary}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Additional Scope of Work
            </h3>
            <p className="mt-1">{addendum.scopeAddition}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3">
              <h3 className="text-xs font-semibold text-slate-500 uppercase">
                Fee Breakdown
              </h3>
              <p className="mt-1 font-semibold text-slate-900">
                {addendum.feeBreakdown}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <h3 className="text-xs font-semibold text-slate-500 uppercase">
                Timeline Impact
              </h3>
              <p className="mt-1 text-slate-800">{addendum.timelineImpact}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase">
              Approval &amp; Billing Clause
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              {addendum.approvalClause}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                Copied Addendum
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy for Client Email / DocuSign
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
