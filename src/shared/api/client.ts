import type { CasePayload, CaseRecord, LevelPayload, LevelRecord, QueryResponse } from "../types";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://localhost:3000" : "https://sql-detective-api.vercel.app")
).replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new Error(`Não foi possível conectar à API em ${API_BASE_URL}.`);
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || `A API respondeu com erro ${response.status}.`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function caseFormData(payload: CasePayload): FormData {
  const data = new FormData();
  data.append("name", payload.name);
  data.append("description", payload.description);
  data.append("difficulty", payload.difficulty);
  if (payload.databaseFile) data.append("database_file", payload.databaseFile);
  if (payload.databaseImage) data.append("database_image", payload.databaseImage);
  return data;
}

export const api = {
  health: () => request<{ status: string }>("/health"),
  listCases: () => request<CaseRecord[]>("/cases"),
  listLevels: (caseId: number) => request<LevelRecord[]>(`/cases/${caseId}/levels`),
  queryCase: (caseId: number, query: string) =>
    request<QueryResponse>(`/cases/${caseId}/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    }),
  createCase: (payload: CasePayload) =>
    request<CaseRecord>("/cases", { method: "POST", body: caseFormData(payload) }),
  updateCase: (id: number, payload: CasePayload) => {
    const hasFile = Boolean(payload.databaseFile || payload.databaseImage);
    return request<CaseRecord>(`/cases/${id}`, {
      method: "PUT",
      headers: hasFile ? undefined : { "Content-Type": "application/json" },
      body: hasFile ? caseFormData(payload) : JSON.stringify({
        name: payload.name,
        description: payload.description,
        difficulty: payload.difficulty,
      }),
    });
  },
  deleteCase: (id: number) => request<{ message: string }>(`/cases/${id}`, { method: "DELETE" }),
  createLevel: (caseId: number, payload: LevelPayload) =>
    request<LevelRecord>(`/cases/${caseId}/levels`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  updateLevel: (id: number, payload: LevelPayload) =>
    request<LevelRecord>(`/levels/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  deleteLevel: (id: number) => request<{ message: string }>(`/levels/${id}`, { method: "DELETE" }),
};
