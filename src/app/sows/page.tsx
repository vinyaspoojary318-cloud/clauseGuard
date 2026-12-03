"use client";

import React, { useState } from "react";
import { Check, Pencil, Plus, Shield, Trash2, X } from "lucide-react";
import { useProjects } from "@/context/ProjectContext";

export default function BaselineSowsPage() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    addProject,
    updateProject,
    deleteProject,
  } = useProjects();

  // New engagement form state
  const [clientName, setClientName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [hourlyRate, setHourlyRate] = useState("175");
  const [includedRevisions, setIncludedRevisions] = useState("2");
  const [deliverablesText, setDeliverablesText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Selected engagement editing state
  const [newDeliverable, setNewDeliverable] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (clientName.trim().length < 2 || projectName.trim().length < 3) {
      setFormError("Client name and project name are required.");
      return;
    }

    const rate = Number(hourlyRate);
    const revisions = Number(includedRevisions);
    if (
      !Number.isFinite(rate) ||
      rate <= 0 ||
      !Number.isFinite(revisions) ||
      revisions < 0
    ) {
      setFormError("Enter valid numbers for hourly rate and revisions.");
      return;
    }

    const baselineDeliverables = deliverablesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (baselineDeliverables.length === 0) {
      setFormError("Enter at least one baseline deliverable (one per line).");
      return;
    }

    addProject({
      clientName,
      projectName,
      hourlyRate: rate,
      includedRevisions: revisions,
      baselineDeliverables,
    });

    setClientName("");
    setProjectName("");
    setDeliverablesText("");
  }

  function handleAddDeliverable(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProject || newDeliverable.trim().length < 3) return;
    updateProject(activeProject.id, {
      baselineDeliverables: [
        ...activeProject.baselineDeliverables,
        newDeliverable.trim(),
      ],
    });
    setNewDeliverable("");
  }

  function handleSaveDeliverableEdit(index: number) {
    if (!activeProject || editingText.trim().length < 3) return;
    const updated = activeProject.baselineDeliverables.map((item, i) =>
      i === index ? editingText.trim() : item
    );
    updateProject(activeProject.id, { baselineDeliverables: updated });
    setEditingIndex(null);
    setEditingText("");
  }

  function handleRemoveDeliverable(index: number) {
    if (!activeProject) return;
    const updated = activeProject.baselineDeliverables.filter(
      (_, i) => i !== index
    );
    updateProject(activeProject.id, { baselineDeliverables: updated });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Baseline SOWs &amp; Deliverables
        </h1>
        <p className="text-sm text-slate-500">
          Manage contracted deliverables, hourly rates, and included revision
          rounds for each client engagement.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left on desktop, second on mobile: Create New Engagement */}
        <form
          onSubmit={handleCreate}
          className="order-2 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:order-1 lg:col-span-4"
        >
          <h2 className="text-base font-semibold text-slate-900">
            New Baseline Engagement
          </h2>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Client Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Meridian Health"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Project Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Patient Portal Redesign"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Hourly Rate ($)
              </label>
              <input
                type="number"
                min={1}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Included Revisions
              </label>
              <input
                type="number"
                min={0}
                value={includedRevisions}
                onChange={(e) => setIncludedRevisions(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Baseline Deliverables (one per line) *
            </label>
            <textarea
              rows={4}
              placeholder={
                "Responsive Next.js marketing site (5 pages)\nStandard Contact form integration\nExcludes: custom CRM sync & 3D animations"
              }
              value={deliverablesText}
              onChange={(e) => setDeliverablesText(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600">{formError}</p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Create Baseline SOW
          </button>
        </form>

        {/* Right on desktop, first on mobile: Inspect & Edit Active Engagement SOW */}
        <div className="order-1 min-w-0 space-y-4 lg:order-2 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <span className="text-xs font-semibold text-slate-600">
              Editing Engagement:
            </span>
            <select
              value={activeProject?.id ?? ""}
              onChange={(e) => setActiveProjectId(e.target.value)}
              aria-label="Select engagement to edit"
              className="max-w-full min-w-0 truncate rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.clientName} — {p.projectName}
                </option>
              ))}
            </select>
          </div>

          {activeProject ? (
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-semibold text-emerald-700 uppercase">
                    {activeProject.clientName}
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                    {activeProject.projectName}
                  </h2>
                </div>

                {projects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteProject(activeProject.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Engagement
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Billable Hourly Rate ($ USD)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={activeProject.hourlyRate}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val) && val > 0) {
                        updateProject(activeProject.id, { hourlyRate: val });
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Included Revision Rounds
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={activeProject.includedRevisions}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val) && val >= 0) {
                        updateProject(activeProject.id, {
                          includedRevisions: val,
                        });
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <Shield className="h-3.5 w-3.5 text-emerald-600" />
                  Agreed Baseline Deliverables &amp; Exclusions
                </h3>

                <ul className="space-y-2">
                  {activeProject.baselineDeliverables.map((item, idx) => (
                    <li
                      key={`${idx}-${item.slice(0, 12)}`}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-800"
                    >
                      {editingIndex === idx ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs focus:border-slate-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveDeliverableEdit(idx)}
                            className="rounded bg-slate-900 p-1 text-white hover:bg-slate-800"
                            aria-label="Save deliverable"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingIndex(null)}
                            className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100"
                            aria-label="Cancel edit"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="min-w-0 flex-1 break-words leading-relaxed">
                            {item}
                          </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingIndex(idx);
                                setEditingText(item);
                              }}
                              className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                              aria-label="Edit deliverable"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveDeliverable(idx)}
                              className="rounded p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                              aria-label="Remove deliverable"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>

                <form
                  onSubmit={handleAddDeliverable}
                  className="mt-3 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    placeholder="Add a deliverable or explicit exclusion (e.g. Excludes: SSO integration)"
                    value={newDeliverable}
                    onChange={(e) => setNewDeliverable(e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Scope Item
                  </button>
                </form>
              </div>
            </section>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Create a baseline engagement on the left to manage its SOW
              deliverables.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
