"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Deliverable,
  EngagementType,
  Project,
  RequestChannel,
  RequestStatus,
  RequestUrgency,
  ScopeRequest,
} from "@/types/clauseguard";

export interface CreateProjectInput {
  name: string;
  clientName: string;
  engagementType: EngagementType;
  hourlyRate: number;
  monthlyRetainerHours: number;
  deliverables: Deliverable[];
}

export interface CreateRequestInput {
  projectId: string;
  requesterName: string;
  channel: RequestChannel;
  title: string;
  description: string;
  urgency: RequestUrgency;
}

interface ClauseGuardContextValue {
  projects: Project[];
  requests: ScopeRequest[];
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  loading: boolean;
  analyzingId: string | null;
  error: string | null;
  clearError: () => void;
  refreshData: () => Promise<void>;
  createProject: (input: CreateProjectInput) => Promise<Project | null>;
  deleteProject: (id: string) => Promise<void>;
  logRequest: (input: CreateRequestInput) => Promise<ScopeRequest | null>;
  updateRequestStatus: (id: string, status: RequestStatus) => Promise<void>;
  deleteRequest: (id: string) => Promise<void>;
  analyzeRequestScope: (requestId: string) => Promise<ScopeRequest | null>;
}

const ClauseGuardContext = createContext<ClauseGuardContextValue | undefined>(
  undefined
);

export function ClauseGuardProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [requests, setRequests] = useState<ScopeRequest[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, reqRes] = await Promise.all([
        fetch("/api/projects", { cache: "no-store" }),
        fetch("/api/requests", { cache: "no-store" }),
      ]);

      if (!projRes.ok || !reqRes.ok) {
        throw new Error("Failed to load workspace data from REST API.");
      }

      const projData = await projRes.json();
      const reqData = await reqRes.json();
      setProjects(projData.projects ?? []);
      setRequests(reqData.requests ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error loading data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await refreshData();
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshData]);

  const createProject = useCallback(
    async (input: CreateProjectInput): Promise<Project | null> => {
      setError(null);
      try {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Could not create project.");
        }
        setProjects((prev) => [data.project, ...prev]);
        return data.project;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create project.");
        return null;
      }
    },
    []
  );

  const deleteProject = useCallback(async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete project.");
      }
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setRequests((prev) => prev.filter((r) => r.projectId !== id));
      setSelectedProjectId((current) => (current === id ? "all" : current));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete project.");
    }
  }, []);

  const logRequest = useCallback(
    async (input: CreateRequestInput): Promise<ScopeRequest | null> => {
      setError(null);
      try {
        const res = await fetch("/api/requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Could not log client request.");
        }
        setRequests((prev) => [data.request, ...prev]);
        return data.request;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to log client request."
        );
        return null;
      }
    },
    []
  );

  const updateRequestStatus = useCallback(
    async (id: string, status: RequestStatus) => {
      setError(null);
      try {
        const res = await fetch(`/api/requests/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to update request status.");
        }
        setRequests((prev) =>
          prev.map((r) => (r.id === id ? data.request : r))
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update status."
        );
      }
    },
    []
  );

  const deleteRequest = useCallback(async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete request.");
      }
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete request.");
    }
  }, []);

  const analyzeRequestScope = useCallback(
    async (requestId: string): Promise<ScopeRequest | null> => {
      setError(null);
      setAnalyzingId(requestId);
      try {
        const res = await fetch("/api/analyze-scope", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Groq scope analysis failed.");
        }
        setRequests((prev) =>
          prev.map((r) => (r.id === requestId ? data.request : r))
        );
        return data.request;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to run Groq audit."
        );
        return null;
      } finally {
        setAnalyzingId(null);
      }
    },
    []
  );

  return (
    <ClauseGuardContext.Provider
      value={{
        projects,
        requests,
        selectedProjectId,
        setSelectedProjectId,
        loading,
        analyzingId,
        error,
        clearError,
        refreshData,
        createProject,
        deleteProject,
        logRequest,
        updateRequestStatus,
        deleteRequest,
        analyzeRequestScope,
      }}
    >
      {children}
    </ClauseGuardContext.Provider>
  );
}

export function useClauseGuard() {
  const ctx = useContext(ClauseGuardContext);
  if (!ctx) {
    throw new Error("useClauseGuard must be used inside ClauseGuardProvider");
  }
  return ctx;
}
