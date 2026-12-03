"use client";

import React, { useState } from "react";
import { PlusCircle, Sparkles } from "lucide-react";
import { ClientRequest } from "@/data/seedProjects";
import { useProjects } from "@/context/ProjectContext";

interface FormErrors {
  projectId?: string;
  requesterName?: string;
  title?: string;
  message?: string;
}

export function RequestForm() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    addRequest,
    auditRequest,
  } = useProjects();

  const [requesterName, setRequesterName] = useState<string>("");
  const [channel, setChannel] = useState<ClientRequest["channel"]>("Slack");
  const [title, setTitle] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [runAiOnSubmit, setRunAiOnSubmit] = useState<boolean>(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedProjectId = activeProject?.id ?? "";

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!selectedProjectId) {
      next.projectId = "Select an active engagement.";
    }
    if (requesterName.trim().length < 2) {
      next.requesterName = "Enter the stakeholder's name (min 2 chars).";
    }
    if (title.trim().length < 5) {
      next.title = "Summary must be at least 5 characters.";
    }
    if (message.trim().length < 20) {
      next.message =
        "Provide at least 20 characters of request details for accurate auditing.";
    }
    return next;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const created = addRequest({
      projectId: selectedProjectId,
      requesterName,
      channel,
      title,
      message,
    });

    if (runAiOnSubmit) {
      const result = await auditRequest(selectedProjectId, created.id);
      setFeedback(
        result
          ? "Request logged and audited against baseline deliverables."
          : "Request logged. Groq audit failed — see error banner above."
      );
    } else {
      setFeedback("Request logged to the audit queue.");
    }

    setRequesterName("");
    setTitle("");
    setMessage("");
    setSubmitting(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Log &amp; Audit Request
        </h2>
        <p className="text-xs text-slate-500">
          Capture an incoming client ask and audit it against{" "}
          <span className="font-medium text-slate-700">
            {activeProject?.clientName ?? "selected project"}
          </span>
          .
        </p>
      </div>

      <div className="space-y-3.5">
        <div className="min-w-0">
          <label
            htmlFor="req-project"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Client Engagement *
          </label>
          <select
            id="req-project"
            value={selectedProjectId}
            onChange={(e) => setActiveProjectId(e.target.value)}
            className="w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.clientName} — {p.projectName} (${p.hourlyRate}/hr)
              </option>
            ))}
          </select>
          {errors.projectId && (
            <p className="mt-1 text-xs text-rose-600">{errors.projectId}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="req-requester"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Requester *
            </label>
            <input
              id="req-requester"
              type="text"
              placeholder="e.g. Sarah Kim (PM)"
              value={requesterName}
              onChange={(e) => setRequesterName(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {errors.requesterName && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.requesterName}
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label
              htmlFor="req-channel"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Channel
            </label>
            <select
              id="req-channel"
              value={channel}
              onChange={(e) =>
                setChannel(e.target.value as ClientRequest["channel"])
              }
              className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="Slack">Slack</option>
              <option value="Email">Email</option>
              <option value="Call Notes">Call Notes</option>
              <option value="Ticket">Ticket</option>
            </select>
          </div>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="req-title"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Request Summary *
          </label>
          <input
            id="req-title"
            type="text"
            placeholder="e.g. Add multi-currency checkout & NetSuite sync"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
          )}
        </div>

        <div className="min-w-0">
          <div className="mb-1 flex items-center justify-between gap-2">
            <label
              htmlFor="req-message"
              className="block text-xs font-medium text-slate-700"
            >
              Client Message *
            </label>
            <span className="shrink-0 text-[11px] text-slate-400">
              {message.trim().length} chars
            </span>
          </div>
          <textarea
            id="req-message"
            rows={3}
            placeholder="Paste the client's exact message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {errors.message && (
            <p className="mt-1 text-xs text-rose-600">{errors.message}</p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            checked={runAiOnSubmit}
            onChange={(e) => setRunAiOnSubmit(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
          />
          <span>Immediately audit scope with Groq AI</span>
        </label>

        {feedback && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            {feedback}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || projects.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {runAiOnSubmit ? (
            <Sparkles className="h-4 w-4 text-emerald-400" />
          ) : (
            <PlusCircle className="h-4 w-4" />
          )}
          {submitting
            ? runAiOnSubmit
              ? "Auditing with Groq AI..."
              : "Saving..."
            : runAiOnSubmit
              ? "Log & Audit with Groq AI"
              : "Log Request"}
        </button>
      </div>
    </form>
  );
}
