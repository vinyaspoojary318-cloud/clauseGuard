"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ClientRequest,
  ScopeAuditResult,
  SeedProject,
  seedProjects,
} from "@/data/seedProjects";

const STORAGE_KEY = "clauseguard_demo_projects_v1";

export interface NewProjectInput {
  clientName: string;
  projectName: string;
  hourlyRate: number;
  includedRevisions: number;
  baselineDeliverables: string[];
}

export interface NewRequestInput {
  projectId: string;
  requesterName: string;
  channel: ClientRequest["channel"];
  title: string;
  message: string;
}

interface ProjectContextValue {
  projects: SeedProject[];
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;
  activeProject: SeedProject | null;
  auditingRequestId: string | null;
  error: string | null;
  clearError: () => void;
  addProject: (input: NewProjectInput) => SeedProject;
  deleteProject: (projectId: string) => void;
  addRequest: (input: NewRequestInput) => ClientRequest;
  deleteRequest: (projectId: string, requestId: string) => void;
  auditRequest: (
    projectId: string,
    requestId: string
  ) => Promise<ScopeAuditResult | null>;
  resetDemoData: () => void;
}

const ProjectContext = createContext<ProjectContextValue | undefined>(
  undefined
);

function loadInitialProjects(): SeedProject[] {
  if (typeof window === "undefined") {
    return structuredClone(seedProjects);
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to seed data if localStorage is unavailable or corrupted
  }
  return structuredClone(seedProjects);
}

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<SeedProject[]>(loadInitialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => seedProjects[0]?.id ?? ""
  );
  const [auditingRequestId, setAuditingRequestId] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;

  const clearError = useCallback(() => setError(null), []);

  const addProject = useCallback((input: NewProjectInput): SeedProject => {
    const created: SeedProject = {
      id: `proj-${Date.now()}`,
      clientName: input.clientName.trim(),
      projectName: input.projectName.trim(),
      hourlyRate: input.hourlyRate,
      includedRevisions: input.includedRevisions,
      baselineDeliverables: input.baselineDeliverables,
      requests: [],
    };
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
    return created;
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projectId);
      setActiveProjectId((curr) =>
        curr === projectId ? (next[0]?.id ?? "") : curr
      );
      return next;
    });
  }, []);

  const addRequest = useCallback((input: NewRequestInput): ClientRequest => {
    const newReq: ClientRequest = {
      id: `req-${Date.now()}`,
      requesterName: input.requesterName.trim(),
      channel: input.channel,
      title: input.title.trim(),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
      audit: null,
    };

    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === input.projectId
          ? { ...proj, requests: [newReq, ...proj.requests] }
          : proj
      )
    );
    return newReq;
  }, []);

  const deleteRequest = useCallback(
    (projectId: string, requestId: string) => {
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? {
                ...proj,
                requests: proj.requests.filter((r) => r.id !== requestId),
              }
            : proj
        )
      );
    },
    []
  );

  const auditRequest = useCallback(
    async (
      projectId: string,
      requestId: string
    ): Promise<ScopeAuditResult | null> => {
      const project = projects.find((p) => p.id === projectId);
      const req = project?.requests.find((r) => r.id === requestId);
      if (!project || !req) {
        setError("Project or client request could not be found.");
        return null;
      }

      setError(null);
      setAuditingRequestId(requestId);

      try {
        const res = await fetch("/api/audit-scope", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientName: project.clientName,
            projectName: project.projectName,
            hourlyRate: project.hourlyRate,
            includedRevisions: project.includedRevisions,
            baselineDeliverables: project.baselineDeliverables,
            requestTitle: req.title,
            requestMessage: req.message,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Scope audit request failed.");
        }

        const auditResult: ScopeAuditResult = {
          status: data.status,
          confidenceScore: data.confidenceScore,
          matchedDeliverable: data.matchedDeliverable,
          estimatedExtraHours: data.estimatedExtraHours,
          reasoning: data.reasoning,
          changeOrderDraft: data.changeOrderDraft,
        };

        setProjects((prev) =>
          prev.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  requests: p.requests.map((r) =>
                    r.id === requestId ? { ...r, audit: auditResult } : r
                  ),
                }
              : p
          )
        );

        return auditResult;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to run Groq scope audit."
        );
        return null;
      } finally {
        setAuditingRequestId(null);
      }
    },
    [projects]
  );

  const resetDemoData = useCallback(() => {
    const fresh = structuredClone(seedProjects);
    setProjects(fresh);
    setActiveProjectId(fresh[0]?.id ?? "");
    setError(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProjectId,
        setActiveProjectId,
        activeProject,
        auditingRequestId,
        error,
        clearError,
        addProject,
        deleteProject,
        addRequest,
        deleteRequest,
        auditRequest,
        resetDemoData,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }
  return ctx;
}
