import { useState } from "react";
import { Event, Attendee, UserProfile } from "@/types/event";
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
  Ticket, 
  TrendingUp, 
  Search, 
  Download, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Filter, 
  Building2,
  Lock,
  Unlock,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";

interface AdminPortalProps {
  events: Event[];
  adminProfile: UserProfile;
  onOpenCreateEvent: () => void;
  onEditEvent: (event: Event) => void;
  onDeleteEvent: (eventId: string) => void;
  onToggleEventStatus: (eventId: string) => void;
  onOpenEventRoster: (event: Event) => void;
  onToggleCheckIn: (eventId: string, attendeeId: string) => void;
  onRemoveAttendee: (eventId: string, attendeeId: string) => void;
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
  "Social"
];

export const AdminPortal = ({
  events,
  adminProfile,
  onOpenCreateEvent,
  onEditEvent,
  onDeleteEvent,
  onToggleEventStatus,
  onOpenEventRoster,
  onToggleCheckIn,
  onRemoveAttendee,
}: AdminPortalProps) => {
  const [activeTab, setActiveTab] = useState<'events' | 'roster'>('events');
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedEventId, setSelectedEventId] = useState("all");

  // Real data calculations
  const totalEvents = events.length;
  const allAttendees: Attendee[] = events.flatMap(e => e.attendees || []);
  const totalRegistrations = allAttendees.length;
  const totalCapacity = events.reduce((sum, e) => sum + e.maxAttendees, 0);
  const checkedInCount = allAttendees.filter(a => a.checkedIn).length;
  const overallFillRate = totalCapacity > 0 ? Math.round((totalRegistrations / totalCapacity) * 100) : 0;
  const checkInRate = totalRegistrations > 0 ? Math.round((checkedInCount / totalRegistrations) * 100) : 0;

  // Filtered Events
  const filteredEvents = events.filter((e) => {
    const matchesSearch = 
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.createdBy && e.createdBy.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || e.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  // Filtered Attendees for Master Roster
  const filteredAttendees = allAttendees.filter((a) => {
    const matchesEvent = selectedEventId === "all" || a.eventId === selectedEventId;
    const matchesSearch = 
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.ticketCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.studentId && a.studentId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (a.eventTitle && a.eventTitle.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesEvent && matchesSearch;
  });

  const exportMasterCSV = () => {
    if (filteredAttendees.length === 0) {
      toast.error("No attendee records available to export.");
      return;
    }

    const headers = ["Ticket Code", "Student Name", "Student ID", "Email", "Event Title", "Registration Date", "Checked In"];
    const rows = filteredAttendees.map(a => [
      `"${a.ticketCode}"`,
      `"${a.name.replace(/"/g, '""')}"`,
      `"${a.studentId || ''}"`,
      `"${a.email.replace(/"/g, '""')}"`,
      `"${(a.eventTitle || '').replace(/"/g, '""')}"`,
      `"${new Date(a.registeredAt).toLocaleString()}"`,
      a.checkedIn ? "Yes" : "No"
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `master_attendee_roster_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Exported master roster report!");
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Admin Executive Header Bar */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-400">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Lead Administrator Operations Suite</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {adminProfile.name || "Lucky Bhalerao"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              Institutional Event Operations & Scheduling. Monitor live RSVPs, orchestrate campus sessions, and verify student arrivals at the door.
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

      {/* Operational KPI Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Events</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{totalEvents}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Under management</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Registrations</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-1">{totalRegistrations}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">{overallFillRate}% seat fill rate</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Venue Capacity</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">{totalCapacity}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">{Math.max(0, totalCapacity - totalRegistrations)} open seats</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Door Arrivals</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-purple-600 mt-1">{checkedInCount}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">{checkInRate}% checked in</span>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('events')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'events'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>Events Directory ({events.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('roster')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'roster'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4 text-purple-400" />
          <span>Master Attendee Roster ({allAttendees.length})</span>
        </button>
      </div>

      {/* Events Management Tab */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search event title, venue, or host..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-xs rounded-xl border-slate-200 bg-slate-50/50"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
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

          {/* Events Table / Cards */}
          {filteredEvents.length === 0 ? (
            <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-200 p-8 max-w-xl mx-auto shadow-sm">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">
                {events.length === 0 ? "No Events in Database" : "No Matching Events"}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto mb-5 leading-relaxed">
                {events.length === 0 
                  ? "Get started by publishing your first campus conference, workshop, or seminar." 
                  : "No events match your current filter settings."}
              </p>
              <Button
                onClick={onOpenCreateEvent}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 h-9"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Publish First Event
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEvents.map((event) => {
                const regCount = event.attendees?.length || event.registeredCount || 0;
                const capacityPct = Math.min(100, Math.round((regCount / Math.max(1, event.maxAttendees)) * 100));
                const isClosed = event.status === 'closed';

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
                        {isClosed ? (
                          <Badge variant="outline" className="text-[10px] font-semibold bg-rose-50 text-rose-700 border-rose-200">
                            Registration Closed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-200">
                            Active
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-1">
                        {event.description || "No description provided."}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                          {new Date(event.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-indigo-500" />
                          {event.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          {event.location}
                        </span>
                        {event.createdBy && (
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            Host: {event.createdBy}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Capacity Meter */}
                    <div className="w-full lg:w-56 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>Capacity</span>
                        <span>{regCount} / {event.maxAttendees} ({capacityPct}%)</span>
                      </div>
                      <Progress value={capacityPct} className="h-2 rounded-full" />
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>{event.maxAttendees - regCount} spots left</span>
                        <span>{capacityPct >= 100 ? "Full" : "Open"}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenEventRoster(event)}
                        className="rounded-xl border-slate-200 text-xs font-semibold hover:bg-slate-100 h-9 px-3 flex items-center gap-1.5"
                      >
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Roster ({regCount})</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onToggleEventStatus(event.id)}
                        title={isClosed ? "Reopen registrations" : "Close registrations"}
                        className="rounded-xl border-slate-200 text-xs font-semibold hover:bg-slate-100 h-9 px-3 flex items-center gap-1"
                      >
                        {isClosed ? <Unlock className="w-3.5 h-3.5 text-emerald-600" /> : <Lock className="w-3.5 h-3.5 text-slate-600" />}
                        <span>{isClosed ? "Reopen" : "Close"}</span>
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
                          if (confirm(`Are you sure you want to delete "${event.title}"?`)) {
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

      {/* Master Attendee Directory Tab */}
      {activeTab === 'roster' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search attendee, student ID, or ticket #..."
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
                    All Events ({allAttendees.length})
                  </SelectItem>
                  {events.map((e) => (
                    <SelectItem key={e.id} value={e.id} className="text-xs">
                      {e.title} ({e.attendees?.length || 0})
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

          {/* Roster Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
            {filteredAttendees.length === 0 ? (
              <div className="text-center py-20 px-4">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-800">No Attendee Registrations</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {allAttendees.length === 0 
                    ? "When students RSVP for events, their credentials and door check-in switches will appear here in real time."
                    : "No attendees match your search filters."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Ticket Ref</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Event Title</th>
                      <th className="py-3 px-4">Registered Date</th>
                      <th className="py-3 px-4 text-center">Door Check-In</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAttendees.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">
                          {a.ticketCode}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">
                          {a.name}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          {a.studentId || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">
                          {a.email}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate">
                          {a.eventTitle || "Event"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                          {new Date(a.registeredAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => onToggleCheckIn(a.eventId, a.id)}
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                              a.checkedIn 
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" 
                                : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {a.checkedIn ? "Checked In" : "Pending Entry"}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm(`Remove attendee "${a.name}" from event?`)) {
                                onRemoveAttendee(a.eventId, a.id);
                                toast.success(`Removed ${a.name}.`);
                              }
                            }}
                            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 h-8 w-8 p-0 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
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
