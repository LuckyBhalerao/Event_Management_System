import { useState, useEffect, useCallback } from "react";
import { EventItem, EventPayload, PassRecord, RosterEntry, SystemMetricsData, UserSession } from "@/types/event";
import { api, ApiError, getAuthToken, setAuthToken } from "@/lib/api";
import { RoleNavbar } from "@/components/RoleNavbar";
import { StudentPortal } from "@/components/StudentPortal";
import { AdminPortal } from "@/components/AdminPortal";
import { AuthPortal } from "@/components/AuthPortal";
import { EventEditorDialog } from "@/components/EventEditorDialog";
import { RsvpDialog } from "@/components/RsvpDialog";
import { EventRosterModal } from "@/components/EventRosterModal";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [session, setSession] = useState<UserSession | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [myPasses, setMyPasses] = useState<PassRecord[]>([]);
  const [metrics, setMetrics] = useState<SystemMetricsData | null>(null);
  const [masterRoster, setMasterRoster] = useState<RosterEntry[]>([]);

  // Dialog states
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  const [isRsvpOpen, setIsRsvpOpen] = useState(false);
  const [rsvpEvent, setRsvpEvent] = useState<EventItem | null>(null);

  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [rosterEvent, setRosterEvent] = useState<EventItem | null>(null);
  const [modalRoster, setModalRoster] = useState<RosterEntry[]>([]);
  const [isRosterLoading, setIsRosterLoading] = useState(false);

  const loadWorkspaceData = useCallback(async (user: UserSession) => {
    try {
      const [{ events: loadedEvents }, metricsData] = await Promise.all([
        api.listEvents(),
        api.getMetrics(),
      ]);
      setEvents(loadedEvents);
      setMetrics(metricsData);

      if (user.role === "admin") {
        const rosterResponses = await Promise.all(
          loadedEvents.map((ev) => api.getEventRoster(ev.id).catch(() => ({ roster: [] as RosterEntry[] })))
        );
        setMasterRoster(rosterResponses.flatMap((r) => r.roster));
      } else {
        const { passes } = await api.getMyPasses();
        setMyPasses(passes);
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load data from server.");
    }
  }, []);

  // Restore session from bearer token on mount
  useEffect(() => {
    const restoreSession = async () => {
      const token = getAuthToken();
      if (!token) {
        setIsInitializing(false);
        return;
      }
      try {
        const { user } = await api.getMe();
        setSession(user);
        await loadWorkspaceData(user);
      } catch {
        setAuthToken(null);
        setSession(null);
      } finally {
        setIsInitializing(false);
      }
    };
    restoreSession();
  }, [loadWorkspaceData]);

  const handleLoginSuccess = async (userSession: UserSession) => {
    setSession(userSession);
    await loadWorkspaceData(userSession);
  };

  const handleLogout = () => {
    setAuthToken(null);
    setSession(null);
    setEvents([]);
    setMyPasses([]);
    setMetrics(null);
    setMasterRoster([]);
    toast.info("Signed out.");
  };

  const handleOpenCreateEvent = () => {
    setEditingEvent(null);
    setIsEditorOpen(true);
  };

  const handleOpenEditEvent = (event: EventItem) => {
    setEditingEvent(event);
    setIsEditorOpen(true);
  };

  const handleSaveEvent = async (data: EventPayload) => {
    if (!session) return;
    try {
      if (editingEvent) {
        await api.updateEvent(editingEvent.id, data);
        toast.success(`Event "${data.title}" updated.`);
      } else {
        await api.createEvent(data);
        toast.success(`Event "${data.title}" published.`);
      }
      await loadWorkspaceData(session);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save event.");
      throw err;
    }
  };

  const handleDeleteEvent = async (eventId: number) => {
    if (!session) return;
    try {
      await api.deleteEvent(eventId);
      toast.success("Event deleted.");
      await loadWorkspaceData(session);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete event.");
    }
  };

  const handleToggleRegistrationOpen = async (event: EventItem) => {
    if (!session) return;
    try {
      const nextOpen = !event.registration_open;
      await api.updateEvent(event.id, { registration_open: nextOpen });
      toast.info(`Registrations ${nextOpen ? "reopened" : "closed"} for "${event.title}".`);
      await loadWorkspaceData(session);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update registration status.");
    }
  };

  const handleOpenRsvp = (event: EventItem) => {
    setRsvpEvent(event);
    setIsRsvpOpen(true);
  };

  const handleConfirmRsvp = async (eventId: number) => {
    if (!session) return;
    try {
      const res = await api.rsvpEvent(eventId);
      toast.success(`Pass Confirmed! Code: ${res.registration.pass_code}`);
      await loadWorkspaceData(session);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Unable to reserve seat.");
      throw err;
    }
  };

  const handleCancelPass = async (eventId: number) => {
    if (!session) return;
    try {
      await api.cancelRsvp(eventId);
      toast.success("Pass cancelled and seat released.");
      await loadWorkspaceData(session);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to cancel pass.");
    }
  };

  const handleOpenRoster = async (event: EventItem) => {
    setRosterEvent(event);
    setIsRosterOpen(true);
    setIsRosterLoading(true);
    try {
      const { roster } = await api.getEventRoster(event.id);
      setModalRoster(roster);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load roster.");
    } finally {
      setIsRosterLoading(false);
    }
  };

  const handleToggleCheckIn = async (regId: number) => {
    if (!session) return;
    try {
      const { registration } = await api.updateCheckIn(regId);
      toast.info(
        `${registration.full_name} marked as ${
          registration.status === "checked_in" ? "Checked In" : "Confirmed"
        }.`
      );
      setModalRoster((prev) => prev.map((r) => (r.id === regId ? registration : r)));
      await loadWorkspaceData(session);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update check-in status.");
    }
  };

  const handleCancelRegistration = async (regId: number, attendeeName: string) => {
    if (!session) return;
    try {
      await api.updateCheckIn(regId, "cancelled");
      toast.success(`Cancelled registration for ${attendeeName}.`);
      setModalRoster((prev) => prev.filter((r) => r.id !== regId));
      await loadWorkspaceData(session);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to cancel registration.");
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
        <span>Connecting to Event Management System...</span>
      </div>
    );
  }

  if (!session) {
    return <AuthPortal onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col font-sans">
      <RoleNavbar
        userProfile={session}
        onUpdateProfile={(updated) => setSession(updated)}
        onOpenCreateEvent={handleOpenCreateEvent}
        onLogout={handleLogout}
        eventCount={events.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {session.role === "admin" ? (
          <AdminPortal
            events={events}
            metrics={metrics}
            masterRoster={masterRoster}
            adminProfile={session}
            onOpenCreateEvent={handleOpenCreateEvent}
            onEditEvent={handleOpenEditEvent}
            onDeleteEvent={handleDeleteEvent}
            onToggleRegistrationOpen={handleToggleRegistrationOpen}
            onOpenEventRoster={handleOpenRoster}
            onToggleCheckIn={handleToggleCheckIn}
            onCancelRegistration={handleCancelRegistration}
          />
        ) : (
          <StudentPortal
            events={events}
            myPasses={myPasses}
            userProfile={session}
            onOpenRsvp={handleOpenRsvp}
            onCancelPass={handleCancelPass}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium text-slate-600">
            Event Management System (EMS) • Persistent SQLite + Flask REST API
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>
              Signed in as {session.full_name} ({session.role === "admin" ? "Administrator" : "Participant"})
            </span>
            <span>•</span>
            <button onClick={handleLogout} className="text-rose-600 hover:underline font-semibold">
              Sign Out
            </button>
          </div>
        </div>
      </footer>

      <EventEditorDialog
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSubmit={handleSaveEvent}
        event={editingEvent}
      />

      <RsvpDialog
        isOpen={isRsvpOpen}
        onClose={() => setIsRsvpOpen(false)}
        event={rsvpEvent}
        userSession={session}
        onConfirm={handleConfirmRsvp}
      />

      <EventRosterModal
        isOpen={isRosterOpen}
        onClose={() => setIsRosterOpen(false)}
        event={rosterEvent}
        roster={modalRoster}
        isLoading={isRosterLoading}
        onToggleCheckIn={handleToggleCheckIn}
        onCancelRegistration={handleCancelRegistration}
      />
    </div>
  );
};

export default Index;
