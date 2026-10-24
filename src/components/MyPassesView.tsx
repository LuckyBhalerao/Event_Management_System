import { Event, Attendee } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Ticket, 
  Calendar, 
  Clock, 
  MapPin, 
  Printer, 
  XCircle, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  User,
  Mail,
  ShieldCheck,
  Tag
} from "lucide-react";
import { toast } from "sonner";

interface MyPassesViewProps {
  events: Event[];
  myAttendees: Attendee[];
  onCancelPass: (eventId: string, attendeeId: string) => void;
  onExploreEvents: () => void;
}

export const MyPassesView = ({
  events,
  myAttendees,
  onCancelPass,
  onExploreEvents,
}: MyPassesViewProps) => {
  const handlePrint = (attendee: Attendee, event?: Event) => {
    window.print();
  };

  if (myAttendees.length === 0) {
    return (
      <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-200 p-8 max-w-xl mx-auto shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
          <Ticket className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">No Active Event Passes</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
          You haven't reserved tickets for any upcoming events yet. Browse the live events catalog and claim your spot instantly.
        </p>
        <Button
          onClick={onExploreEvents}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-6 py-2.5 shadow-sm shadow-indigo-500/20"
        >
          <span>Browse Events Catalog</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Ticket className="w-5 h-5 text-indigo-600" />
            My Confirmed Event Passes
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Present your verified digital ticket pass at the venue entrance.
          </p>
        </div>
        <Badge variant="outline" className="w-fit text-xs px-3 py-1 bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold">
          {myAttendees.length} Active Pass{myAttendees.length === 1 ? "" : "es"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {myAttendees.map((attendee) => {
          const event = events.find((e) => e.id === attendee.eventId);
          const eventDate = event ? new Date(event.date) : null;
          const formattedDate = eventDate && !isNaN(eventDate.getTime())
            ? eventDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
            : "Date to be announced";

          return (
            <div
              key={attendee.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between relative group"
            >
              {/* Ticket Top Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 mb-2">
                      <Tag className="w-2.5 h-2.5" /> {event?.category || "Event"}
                    </span>
                    <h3 className="text-base font-extrabold tracking-tight leading-snug line-clamp-1">
                      {attendee.eventTitle || event?.title || "Campus Event"}
                    </h3>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-[10px] uppercase tracking-wider text-indigo-300 font-mono">TICKET REF</span>
                    <div className="font-mono text-xs font-bold text-white bg-white/10 px-2 py-0.5 rounded-md mt-0.5">
                      {attendee.ticketCode}
                    </div>
                  </div>
                </div>
              </div>

              {/* Perforation Line Effect */}
              <div className="relative flex items-center justify-between px-3 bg-slate-50 py-1 border-y border-dashed border-slate-200">
                <div className="w-3 h-3 rounded-full bg-slate-100 -ml-4 border border-slate-200"></div>
                <div className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                  VERIFIED ADMISSION PASS
                </div>
                <div className="w-3 h-3 rounded-full bg-slate-100 -mr-4 border border-slate-200"></div>
              </div>

              {/* Ticket Details */}
              <div className="p-5 space-y-3.5 text-xs text-slate-600 flex-1">
                <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Date & Schedule</span>
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{formattedDate}</span>
                    </div>
                    <div className="text-slate-500 flex items-center gap-1.5 mt-0.5 text-[11px]">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{event?.time || "TBD"}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Location / Venue</span>
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span className="truncate">{event?.location || "Campus Venue"}</span>
                    </div>
                    <div className="text-slate-500 text-[11px] mt-0.5">
                      Host: {event?.createdBy || "Host"}
                    </div>
                  </div>
                </div>

                {/* Attendee Info */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Issued To</span>
                    <div className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                      <User className="w-3.5 h-3.5 text-indigo-600" />
                      {attendee.name}
                    </div>
                    <div className="text-slate-400 text-[11px] flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {attendee.email}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Entry Status</span>
                    <div className="mt-0.5">
                      {attendee.checkedIn ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Checked In
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          <ShieldCheck className="w-3 h-3" /> Confirmed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ticket Actions */}
              <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePrint(attendee, event)}
                  className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold h-8"
                >
                  <Printer className="w-3.5 h-3.5 mr-1.5" />
                  Print Pass
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (confirm(`Cancel reservation for "${attendee.eventTitle || event?.title}"?`)) {
                      onCancelPass(attendee.eventId, attendee.id);
                      toast.success("Pass cancelled and spot released.");
                    }
                  }}
                  className="rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold h-8"
                >
                  <XCircle className="w-3.5 h-3.5 mr-1.5" />
                  Cancel RSVP
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
