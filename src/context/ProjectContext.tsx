"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ChangeOrderStatus,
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

export interface UpdateProjectInput {
  hourlyRate?: number;
  includedRevisions?: number;
  baselineDeliverables?: string[];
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
  hydrated: boolean;
  auditingRequestId: string | null;
  error: string | null;
  clearError: () => void;
  addProject: (input: NewProjectInput) => SeedProject;
  updateProject: (projectId: string, updates: UpdateProjectInput) => void;
  deleteProject: (projectId: string) => void;
  addRequest: (input: NewRequestInput) => ClientRequest;
  deleteRequest: (projectId: string, requestId: string) => void;
  updateChangeOrderStatus: (
    projectId: string,
    requestId: string,
    status: ChangeOrderStatus
  ) => void;
  auditRequest: (
    projectId: string,
    requestId: string
  ) => Promise<ScopeAuditResult | null>;
  resetDemoData: () => void;
}

const ProjectContext = createContext<ProjectContextValue | undefined>(
  undefined
);

function normalizeProject(raw: SeedProject): SeedProject {
  return {
    id: raw.id || `proj-${Date.now()}`,
    clientName: raw.clientName || "Untitled Client",
    projectName: raw.projectName || "Untitled Engagement",
    hourlyRate: Number(raw.hourlyRate) > 0 ? Number(raw.hourlyRate) : 150,
    includedRevisions:
      Number(raw.includedRevisions) >= 0 ? Number(raw.includedRevisions) : 2,
    baselineDeliverables: Array.isArray(raw.baselineDeliverables)
      ? raw.baselineDeliverables
      : [],
    requests: Array.isArray(raw.requests)
      ? raw.requests.map((r) => ({
          ...r,
          changeOrderStatus: r.changeOrderStatus ?? "Draft",
        }))
      : [],
  };
}

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  // Always initialize with seedProjects on SSR & initial client render to prevent hydration mismatch.
  const [projects, setProjects] = useState<SeedProject[]>(() =>
    structuredClone(seedProjects).map(normalizeProject)
  );
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => seedProjects[0]?.id ?? ""
  );
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [auditingRequestId, setAuditingRequestId] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  // Keep a synchronous ref so sequential actions (e.g. addRequest -> auditRequest) never read stale state.
  const projectsRef = useRef<SeedProject[]>(projects);

  const commitProjects = useCallback(
    (updater: (prev: SeedProject[]) => SeedProject[]) => {
      const next = updater(projectsRef.current);
      projectsRef.current = next;
      setProjects(next);
      return next;
    },
    []
  );

  // Hydrate from localStorage on client mount after initial SSR-matched render.
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const normalized = parsed.map(normalizeProject);
            projectsRef.current = normalized;
            setProjects(normalized);
            setActiveProjectId(normalized[0]?.id ?? "");
          }
        }
      } catch {
        // Ignore corrupted or blocked localStorage
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  // Persist changes to localStorage only after client hydration completes.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects, hydrated]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;

  const clearError = useCallback(() => setError(null), []);

  const addProject = useCallback(
    (input: NewProjectInput): SeedProject => {
      const created: SeedProject = {
        id: `proj-${Date.now()}`,
        clientName: input.clientName.trim(),
        projectName: input.projectName.trim(),
        hourlyRate: input.hourlyRate,
        includedRevisions: input.includedRevisions,
        baselineDeliverables: input.baselineDeliverables,
        requests: [],
      };
      commitProjects((prev) => [created, ...prev]);
      setActiveProjectId(created.id);
      return created;
    },
    [commitProjects]
  );

  const updateProject = useCallback(
    (projectId: string, updates: UpdateProjectInput) => {
      commitProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, ...updates } : p))
      );
    },
    [commitProjects]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      const next = commitProjects((prev) =>
        prev.filter((p) => p.id !== projectId)
      );
      if (activeProjectId === projectId) {
        setActiveProjectId(next[0]?.id ?? "");
      }
    },
    [activeProjectId, commitProjects]
  );

  const addRequest = useCallback(
    (input: NewRequestInput): ClientRequest => {
      const newReq: ClientRequest = {
        id: `req-${Date.now()}`,
        requesterName: input.requesterName.trim(),
        channel: input.channel,
        title: input.title.trim(),
        message: input.message.trim(),
        createdAt: new Date().toISOString(),
        audit: null,
        changeOrderStatus: "Draft",
      };

      commitProjects((prev) =>
        prev.map((proj) =>
          proj.id === input.projectId
            ? { ...proj, requests: [newReq, ...proj.requests] }
            : proj
        )
      );
      return newReq;
    },
    [commitProjects]
  );

  const deleteRequest = useCallback(
    (projectId: string, requestId: string) => {
      commitProjects((prev) =>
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
    [commitProjects]
  );

  const updateChangeOrderStatus = useCallback(
    (projectId: string, requestId: string, status: ChangeOrderStatus) => {
      commitProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? {
                ...proj,
                requests: proj.requests.map((r) =>
                  r.id === requestId ? { ...r, changeOrderStatus: status } : r
                ),
              }
            : proj
        )
      );
    },
    [commitProjects]
  );

  const auditRequest = useCallback(
    async (
      projectId: string,
      requestId: string
    ): Promise<ScopeAuditResult | null> => {
      const project = projectsRef.current.find((p) => p.id === projectId);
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

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            data.error || `Scope audit failed with status ${res.status}.`
          );
        }

        const auditResult: ScopeAuditResult = {
          status: data.status,
          confidenceScore: Number(data.confidenceScore) || 85,
          matchedDeliverable: data.matchedDeliverable ?? null,
          estimatedExtraHours: Number(data.estimatedExtraHours) || 0,
          reasoning:
            data.reasoning || "Evaluated against baseline deliverables.",
          changeOrderDraft: data.changeOrderDraft || "",
        };

        commitProjects((prev) =>
          prev.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  requests: p.requests.map((r) =>
                    r.id === requestId
                      ? {
                          ...r,
                          audit: auditResult,
                          changeOrderStatus: r.changeOrderStatus ?? "Draft",
                        }
                      : r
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
    [commitProjects]
  );

  const resetDemoData = useCallback(() => {
    const fresh = structuredClone(seedProjects).map(normalizeProject);
    projectsRef.current = fresh;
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
        hydrated,
        auditingRequestId,
        error,
        clearError,
        addProject,
        updateProject,
        deleteProject,
        addRequest,
        deleteRequest,
        updateChangeOrderStatus,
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
