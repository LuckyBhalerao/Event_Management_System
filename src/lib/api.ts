import {
  EventItem,
  EventPayload,
  PassRecord,
  RegistrationStatus,
  RosterEntry,
  SystemMetricsData,
  UserSession,
} from "@/types/event";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api").replace(/\/+$/, "");
const TOKEN_STORAGE_KEY = "ems_auth_token";

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      `Unable to reach the backend API at ${API_BASE_URL}. Ensure Flask is running on port 5000.`,
      0
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.error || `Request failed (${response.status})`, response.status);
  }

  return data as T;
}

export const api = {
  health: () => request<{ status: string; database: string; events_count: number }>("/health"),

  login: async (identifier: string, password: string): Promise<{ token: string; user: UserSession }> => {
    const res = await request<{ token: string; user: UserSession }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });
    setAuthToken(res.token);
    return res;
  },

  register: async (payload: {
    full_name: string;
    email: string;
    password: string;
    organization?: string;
    student_id?: string;
  }): Promise<{ token: string; user: UserSession }> => {
    const res = await request<{ token: string; user: UserSession }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res;
  },

  getMe: () => request<{ user: UserSession }>("/auth/me"),

  updateProfile: (payload: { full_name: string; organization?: string; student_id?: string }) =>
    request<{ user: UserSession }>("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  listEvents: (params?: { search?: string; category?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.category && params.category !== "All") qs.set("category", params.category);
    if (params?.status && params.status !== "All") qs.set("status", params.status);
    const query = qs.toString();
    return request<{ events: EventItem[] }>(`/events${query ? `?${query}` : ""}`);
  },

  createEvent: (payload: EventPayload) =>
    request<{ event: EventItem }>("/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateEvent: (eventId: number, payload: Partial<EventPayload>) =>
    request<{ event: EventItem }>(`/events/${eventId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteEvent: (eventId: number) =>
    request<{ deleted: boolean; id: number }>(`/events/${eventId}`, {
      method: "DELETE",
    }),

  rsvpEvent: (eventId: number) =>
    request<{ registration: { id: number; pass_code: string }; event: EventItem }>(
      `/events/${eventId}/rsvp`,
      { method: "POST" }
    ),

  cancelRsvp: (eventId: number) =>
    request<{ cancelled: boolean; event_id: number }>(`/events/${eventId}/rsvp`, {
      method: "DELETE",
    }),

  getMyPasses: () => request<{ passes: PassRecord[] }>("/my-passes"),

  getEventRoster: (eventId: number) =>
    request<{ event: EventItem; roster: RosterEntry[] }>(`/events/${eventId}/roster`),

  updateCheckIn: (regId: number, status?: RegistrationStatus) =>
    request<{ registration: RosterEntry }>(`/registrations/${regId}/checkin`, {
      method: "PATCH",
      body: JSON.stringify(status ? { status } : {}),
    }),

  getMetrics: () => request<SystemMetricsData>("/metrics"),
};
