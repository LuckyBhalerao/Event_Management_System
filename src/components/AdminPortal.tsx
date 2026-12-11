import { useState } from "react";
import { EventItem, RosterEntry, SystemMetricsData, UserSession } from "@/types/event";
import { SystemMetrics } from "@/components/SystemMetrics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ShieldCheck,
  Plus,
  Calendar,
  Users,
  Search,
  Download,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  MapPin,
  Building2,
  Lock,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";

interface AdminPortalProps {
  events: EventItem[];
  metrics: SystemMetricsData | null;
  masterRoster: RosterEntry[];
  adminProfile: UserSession;
  onOpenCreateEvent: () => void;
  onEditEvent: (event: EventItem) => void;
  onDeleteEvent: (eventId: number) => Promise<void>;
  onToggleRegistrationOpen: (event: EventItem) => Promise<void>;
  onOpenEventRoster: (event: EventItem) => void;
  onToggleCheckIn: (regId: number) => Promise<void>;
  onCancelRegistration: (regId: number, attendeeName: string) => Promise<void>;
}

const CATEGORIES = [
  "All",
  "Conference",
  "Workshop",
  "Seminar",
  "Technology",
  "Cultural",
  "Sports",
  "Academic",
  "Social",
  "Networking",
];

export const AdminPortal = ({
  events,
  metrics,
  masterRoster,
  adminProfile,
  onOpenCreateEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleRegistrationOpen,
  onOpenEventRoster,
  onToggleCheckIn,
  onCancelRegistration,
}: AdminPortalProps) => {
  const [activeTab, setActiveTab] = useState<"events" | "roster">("events");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedEventId, setSelectedEventId] = useState("all");

  const filteredEvents = events.filter((e) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q) ||
      e.city.toLowerCase().includes(q) ||
      e.organizer_name.toLowerCase().includes(q);

    const matchesCategory =
      selectedCategory === "All" || e.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesStatus =
      selectedStatus === "All" || e.status.toLowerCase() === selectedStatus.toLowerCase();

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const filteredAttendees = masterRoster.filter((a) => {
    const matchesEvent = selectedEventId === "all" || String(a.event_id) === selectedEventId;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      a.full_name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.pass_code.toLowerCase().includes(q) ||
      (a.student_id && a.student_id.toLowerCase().includes(q)) ||
      a.event_title.toLowerCase().includes(q);
    return matchesEvent && matchesSearch;
  });

  const exportMasterCSV = () => {
    if (filteredAttendees.length === 0) {
      toast.error("No attendee records available to export.");
      return;
    }

    const headers = ["Pass Code", "Full Name", "Student ID", "Email", "Event Title", "Registration Date", "Status"];
    const rows = filteredAttendees.map((a) => [
      `"${a.pass_code}"`,
      `"${a.full_name.replace(/"/g, '""')}"`,
      `"${a.student_id || ""}"`,
      `"${a.email.replace(/"/g, '""')}"`,
      `"${a.event_title.replace(/"/g, '""')}"`,
      `"${new Date(a.registered_at).toLocaleString()}"`,
      a.status,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `master_attendee_roster_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Exported master roster report!");
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-400">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Lead Administrator Operations Suite</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {adminProfile.full_name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              Manage live SQLite-persisted events, monitor real-time seat occupancy, and verify attendee check-ins at the door.
            </p>
          </div>

          <Button
            onClick={onOpenCreateEvent}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 py-3 h-11 shadow-lg shadow-indigo-500/25 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Event</span>
          </Button>
        </div>
      </div>

      {/* Live SQLite Operational Metrics */}
      <SystemMetrics metrics={metrics} />

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab("events")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === "events"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>Events Directory ({events.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("roster")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === "roster"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Users className="w-4 h-4 text-purple-400" />
          <span>Master Attendee Roster ({masterRoster.length})</span>
        </button>
      </div>

      {activeTab === "events" && (
        <div className="space-y-6">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Search event title, venue, city, or host..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 text-xs rounded-xl border-slate-200 bg-slate-50/50"
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                {(["All", "upcoming", "ongoing", "completed"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setSelectedStatus(st)}
                    className={`px-3 py-1.5 rounded-lg font-medium capitalize transition-all ${
                      selectedStatus === st
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white font-semibold shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-200 p-8 max-w-xl mx-auto shadow-sm">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">
                {events.length === 0 ? "No Events in Database" : "No Matching Events"}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto mb-5 leading-relaxed">
                {events.length === 0
                  ? "Get started by publishing your first event."
                  : "No events match your current filter settings."}
              </p>
              <Button
                onClick={onOpenCreateEvent}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 h-9"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Publish New Event
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEvents.map((event) => {
                const capacityPct = Math.min(
                  100,
                  Math.round((event.registered_count / Math.max(1, event.capacity)) * 100)
                );
                const isClosed = !event.registration_open || event.status === "completed";

                return (
                  <div
                    key={event.id}
                    className="p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-slate-300 transition-all shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{event.title}</h3>
                        <Badge variant="outline" className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 border-indigo-200">
                          {event.category}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] font-semibold capitalize bg-slate-50 text-slate-700 border-slate-200">
                          {event.status}
                        </Badge>
                        {isClosed ? (
                          <Badge variant="outline" className="text-[10px] font-semibold bg-rose-50 text-rose-700 border-rose-200">
                            Registration Closed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-200">
                            Open
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-1">{event.description}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                          {new Date(event.event_date + "T00:00:00").toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-indigo-500" />
                          {event.start_time} – {event.end_time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          {event.venue}, {event.city}
                        </span>
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          Host: {event.organizer_name}
                        </span>
                      </div>
                    </div>

                    <div className="w-full lg:w-56 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>Occupancy</span>
                        <span>{event.registered_count} / {event.capacity} ({capacityPct}%)</span>
                      </div>
                      <Progress value={capacityPct} className="h-2 rounded-full" />
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>{event.remaining_seats} seats left</span>
                        <span>{capacityPct >= 100 ? "Full" : "Available"}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenEventRoster(event)}
                        className="rounded-xl border-slate-200 text-xs font-semibold hover:bg-slate-100 h-9 px-3 flex items-center gap-1.5"
                      >
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Roster ({event.registered_count})</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onToggleRegistrationOpen(event)}
                        title={event.registration_open ? "Close registrations" : "Reopen registrations"}
                        className="rounded-xl border-slate-200 text-xs font-semibold hover:bg-slate-100 h-9 px-3 flex items-center gap-1"
                      >
                        {event.registration_open ? (
                          <Lock className="w-3.5 h-3.5 text-slate-600" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                        <span>{event.registration_open ? "Close" : "Reopen"}</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEditEvent(event)}
                        className="rounded-xl border-slate-200 text-xs font-semibold hover:bg-indigo-50 hover:text-indigo-600 h-9 px-3"
                      >
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        <span>Edit</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (confirm(`Delete "${event.title}" and all its registrations?`)) {
                            onDeleteEvent(event.id);
                          }
                        }}
                        className="rounded-xl border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200 h-9 px-3"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "roster" && (
        <div className="space-y-6">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search attendee, student ID, or pass code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-xs rounded-xl border-slate-200 bg-slate-50/50"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Select value={selectedEventId} onValueChange={setSelectedEventId}>
                <SelectTrigger className="w-full md:w-60 text-xs rounded-xl border-slate-200">
                  <SelectValue placeholder="Filter by Event" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="all" className="text-xs font-semibold">
                    All Events ({masterRoster.length})
                  </SelectItem>
                  {events.map((e) => (
                    <SelectItem key={e.id} value={String(e.id)} className="text-xs">
                      {e.title} ({e.registered_count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={exportMasterCSV}
                disabled={filteredAttendees.length === 0}
                className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold h-9 px-3.5 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
            {filteredAttendees.length === 0 ? (
              <div className="text-center py-20 px-4">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-800">No Attendee Registrations</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {masterRoster.length === 0
                    ? "When participants RSVP for events, their pass codes and check-in controls will appear here."
                    : "No attendees match your search filters."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Pass Code</th>
                      <th className="py-3 px-4">Attendee</th>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Event</th>
                      <th className="py-3 px-4">Registered</th>
                      <th className="py-3 px-4 text-center">Door Check-In</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAttendees.map((a) => {
                      const isCheckedIn = a.status === "checked_in";
                      return (
                        <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">
                            {a.pass_code}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {a.full_name}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-600">
                            {a.student_id || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">{a.email}</td>
                          <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate">
                            {a.event_title}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                            {new Date(a.registered_at).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => onToggleCheckIn(a.id)}
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                                isCheckedIn
                                  ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                  : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {isCheckedIn ? "Checked In" : "Pending Entry"}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (confirm(`Cancel registration for "${a.full_name}"?`)) {
                                  onCancelRegistration(a.id, a.full_name);
                                }
                              }}
                              className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 h-8 w-8 p-0 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
