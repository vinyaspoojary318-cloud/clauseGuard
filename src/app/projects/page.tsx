"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useProjects } from "@/context/ProjectContext";

export default function ProjectsPage() {
  const { projects, addProject, deleteProject } = useProjects();

  const [clientName, setClientName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [hourlyRate, setHourlyRate] = useState("175");
  const [includedRevisions, setIncludedRevisions] = useState("2");
  const [deliverablesText, setDeliverablesText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (clientName.trim().length < 2 || projectName.trim().length < 3) {
      setFormError("Client name and project name are required.");
      return;
    }

    const rate = Number(hourlyRate);
    const revisions = Number(includedRevisions);
    if (!Number.isFinite(rate) || rate <= 0 || !Number.isFinite(revisions) || revisions < 0) {
      setFormError("Enter valid positive numbers for rate and revisions.");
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Baseline SOWs &amp; Engagements
        </h1>
        <p className="text-sm text-slate-500">
          Manage contracted deliverables, hourly rates, and included revision
          rounds used to ground Groq AI audits.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Hourly Rate ($)
              </label>
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Included Revisions
              </label>
              <input
                type="number"
                value={includedRevisions}
                onChange={(e) => setIncludedRevisions(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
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

        <div className="space-y-4 lg:col-span-8">
          {projects.map((project) => (
            <section
              key={project.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {project.clientName}
                    </span>
                    <span>•</span>
                    <span>${project.hourlyRate}/hr</span>
                    <span>•</span>
                    <span>{project.includedRevisions} revisions included</span>
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    {project.projectName}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => deleteProject(project.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete project"
                  aria-label="Delete project"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <ul className="mt-4 space-y-2">
                {project.baselineDeliverables.map((item) => (
                  <li
                    key={item}
                    className="rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
