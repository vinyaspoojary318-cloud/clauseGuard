"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useProjects } from "@/context/ProjectContext";

export default function AddendumsPage() {
  const { projects } = useProjects();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const drafts = projects.flatMap((project) =>
    project.requests
      .filter((req) => req.audit && req.audit.changeOrderDraft.trim().length > 0)
      .map((req) => ({
        id: req.id,
        clientName: project.clientName,
        projectName: project.projectName,
        hourlyRate: project.hourlyRate,
        requestTitle: req.title,
        audit: req.audit!,
      }))
  );

  async function handleCopy(id: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Change-Order Addendums
        </h1>
        <p className="text-sm text-slate-500">
          Ready-to-send client addendums generated for borderline and
          out-of-scope requests.
        </p>
      </div>

      {drafts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No change-order drafts yet. Run a Groq Scope Audit on an out-of-scope
          request to generate one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {drafts.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {item.clientName} — {item.projectName}
                  </span>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                    {item.audit.status.replace("_", " ")}
                  </span>
                </div>
                <h2 className="mt-1.5 text-base font-bold text-slate-900">
                  {item.requestTitle}
                </h2>
                <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  {item.audit.estimatedExtraHours} extra hrs × $
                  {item.hourlyRate}/hr = $
                  {(
                    item.audit.estimatedExtraHours * item.hourlyRate
                  ).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans text-xs leading-relaxed text-slate-700">
                  {item.audit.changeOrderDraft}
                </pre>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(item.id, item.audit.changeOrderDraft)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied Draft
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Addendum Text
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
