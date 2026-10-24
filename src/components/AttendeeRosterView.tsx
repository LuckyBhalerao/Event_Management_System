import { useState } from "react";
import { Event, Attendee } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  Search, 
  Download, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Ticket, 
  Mail, 
  Filter,
  Check
} from "lucide-react";
import { toast } from "sonner";

interface AttendeeRosterViewProps {
  events: Event[];
  onToggleCheckIn: (eventId: string, attendeeId: string) => void;
  onRemoveAttendee: (eventId: string, attendeeId: string) => void;
}

export const AttendeeRosterView = ({
  events,
  onToggleCheckIn,
  onRemoveAttendee,
}: AttendeeRosterViewProps) => {
  const [selectedEventId, setSelectedEventId] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Collect all attendees
  const allAttendees: Attendee[] = events.flatMap(e => e.attendees || []);

  const filteredAttendees = allAttendees.filter(a => {
    const matchesEvent = selectedEventId === "all" || a.eventId === selectedEventId;
    const matchesSearch = 
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      a.ticketCode.toLowerCase().includes(search.toLowerCase()) ||
      (a.eventTitle && a.eventTitle.toLowerCase().includes(search.toLowerCase()));
    return matchesEvent && matchesSearch;
  });

  const checkedInTotal = allAttendees.filter(a => a.checkedIn).length;

  const exportAllCSV = () => {
    if (filteredAttendees.length === 0) {
      toast.error("No attendees available to export.");
      return;
    }

    const headers = ["Ticket Code", "Attendee Name", "Email", "Event Title", "Registered At", "Checked In"];
    const rows = filteredAttendees.map(a => [
      `"${a.ticketCode}"`,
      `"${a.name.replace(/"/g, '""')}"`,
      `"${a.email.replace(/"/g, '""')}"`,
      `"${(a.eventTitle || "").replace(/"/g, '""')}"`,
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

    toast.success("Master roster exported successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Header and Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            Master Attendee Directory & Check-In
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time RSVPs, manage participant tickets, and verify arrivals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={exportAllCSV}
            disabled={filteredAttendees.length === 0}
            className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold h-9 px-4 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
          <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">Total Booked RSVPs</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{allAttendees.length}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Across {events.length} event{events.length === 1 ? "" : "s"}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
          <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">Verified Check-Ins</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{checkedInTotal}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {allAttendees.length > 0 ? `${Math.round((checkedInTotal / allAttendees.length) * 100)}% attendance rate` : "No attendees yet"}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
          <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">Pending Arrivals</span>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">{allAttendees.length - checkedInTotal}</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Awaiting event door check-in</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search attendee, email, or ticket #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-xs rounded-xl border-slate-200 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <Select value={selectedEventId} onValueChange={setSelectedEventId}>
            <SelectTrigger className="w-full md:w-64 text-xs rounded-xl border-slate-200">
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
        </div>
      </div>

      {/* Attendees Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        {filteredAttendees.length === 0 ? (
          <div className="text-center py-20 px-4">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No Registered Attendees Found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {allAttendees.length === 0 
                ? "As users or students register for events, their passes and check-in statuses will appear here in real time."
                : "No attendees match your current search and filter criteria."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Ticket Ref</th>
                  <th className="py-3 px-4">Attendee Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Event Title</th>
                  <th className="py-3 px-4">Registration Date</th>
                  <th className="py-3 px-4 text-center">Status</th>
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
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                          a.checkedIn 
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" 
                            : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {a.checkedIn ? "Checked In" : "Pending"}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm(`Remove ${a.name} from attendee list?`)) {
                            onRemoveAttendee(a.eventId, a.id);
                            toast.success(`Removed ${a.name} from roster.`);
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
  );
};
