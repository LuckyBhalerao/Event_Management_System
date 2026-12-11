import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EventItem, RosterEntry } from "@/types/event";
import {
  Users,
  Search,
  Download,
  CheckCircle2,
  Clock,
  Trash2,
  Mail,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface EventRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem | null;
  roster: RosterEntry[];
  isLoading?: boolean;
  onToggleCheckIn: (regId: number) => Promise<void>;
  onCancelRegistration: (regId: number, attendeeName: string) => Promise<void>;
}

export const EventRosterModal = ({
  isOpen,
  onClose,
  event,
  roster,
  isLoading = false,
  onToggleCheckIn,
  onCancelRegistration,
}: EventRosterModalProps) => {
  const [search, setSearch] = useState("");

  if (!event) return null;

  const filteredAttendees = roster.filter(
    (a) =>
      a.full_name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      a.pass_code.toLowerCase().includes(search.toLowerCase()) ||
      (a.student_id && a.student_id.toLowerCase().includes(search.toLowerCase()))
  );

  const checkedInCount = roster.filter((a) => a.status === "checked_in").length;

  const exportCSV = () => {
    if (roster.length === 0) {
      toast.error("No attendees to export.");
      return;
    }

    const headers = ["Pass Code", "Full Name", "Student ID", "Email", "Event Title", "Registered At", "Status"];
    const rows = roster.map((a) => [
      `"${a.pass_code}"`,
      `"${a.full_name.replace(/"/g, '""')}"`,
      `"${a.student_id || ""}"`,
      `"${a.email.replace(/"/g, '""')}"`,
      `"${event.title.replace(/"/g, '""')}"`,
      `"${new Date(a.registered_at).toLocaleString()}"`,
      a.status,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `roster_${event.title.replace(/[^a-zA-Z0-9]/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Roster exported successfully!");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between pr-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-slate-900 tracking-tight">
                  Attendee Roster
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  {event.title}
                </DialogDescription>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={exportCSV}
              disabled={roster.length === 0}
              className="rounded-xl border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 my-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs">
          <div>
            <div className="text-slate-400 text-[11px] font-medium">Total Registered</div>
            <div className="text-base font-bold text-slate-900 mt-0.5">{roster.length} / {event.capacity}</div>
          </div>
          <div>
            <div className="text-slate-400 text-[11px] font-medium">Checked In</div>
            <div className="text-base font-bold text-emerald-600 mt-0.5">{checkedInCount}</div>
          </div>
          <div>
            <div className="text-slate-400 text-[11px] font-medium">Pending Entry</div>
            <div className="text-base font-bold text-indigo-600 mt-0.5">{roster.length - checkedInCount}</div>
          </div>
        </div>

        <div className="relative mb-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search by attendee name, email, or pass code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl border-slate-200 text-xs bg-slate-50/50"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[220px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-xs text-slate-500 gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>Loading roster from SQLite...</span>
            </div>
          ) : filteredAttendees.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-xl">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">
                {roster.length === 0 ? "No attendees registered yet." : "No matching attendees found."}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {roster.length === 0
                  ? "When participants RSVP for this event, their pass codes will appear here."
                  : "Try a different search query."}
              </p>
            </div>
          ) : (
            filteredAttendees.map((attendee) => {
              const isCheckedIn = attendee.status === "checked_in";
              return (
                <div
                  key={attendee.id}
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50/70 transition-colors flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{attendee.full_name}</span>
                      <Badge variant="outline" className="font-mono text-[10px] text-indigo-700 bg-indigo-50 border-indigo-200">
                        {attendee.pass_code}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-slate-500 text-[11px]">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        {attendee.email}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Clock className="w-3 h-3" />
                        {new Date(attendee.registered_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={isCheckedIn ? "default" : "outline"}
                      onClick={() => onToggleCheckIn(attendee.id)}
                      className={`rounded-lg h-7 px-2.5 text-[11px] font-semibold transition-all ${
                        isCheckedIn
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {isCheckedIn ? "Checked In" : "Check In"}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (confirm(`Cancel registration for ${attendee.full_name}?`)) {
                          onCancelRegistration(attendee.id, attendee.full_name);
                        }
                      }}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
