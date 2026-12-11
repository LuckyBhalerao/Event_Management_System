import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EventItem, UserSession } from "@/types/event";
import { Calendar, Clock, MapPin, Ticket, User, Mail, GraduationCap, Loader2 } from "lucide-react";

interface RsvpDialogProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem | null;
  userSession: UserSession;
  onConfirm: (eventId: number) => Promise<void>;
}

export const RsvpDialog = ({
  isOpen,
  onClose,
  event,
  userSession,
  onConfirm,
}: RsvpDialogProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!event) return null;

  const isClosed = !event.registration_open || event.status === "completed";
  const isFull = event.remaining_seats <= 0 || isClosed;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onConfirm(event.id);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl">
        <DialogHeader>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-1">
            <Ticket className="w-5 h-5" />
          </div>
          <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">
            Reserve Event Pass
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Confirm your seat reservation to generate a unique digital admission pass.
          </DialogDescription>
        </DialogHeader>

        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 text-xs">
          <div className="font-semibold text-slate-900 text-sm">{event.title}</div>
          <div className="flex flex-wrap items-center gap-3 text-slate-600 font-medium">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              {new Date(event.event_date + "T00:00:00").toLocaleDateString(undefined, { dateStyle: "medium" })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              {event.start_time} – {event.end_time}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              {event.venue}, {event.city}
            </span>
          </div>
          <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-200 text-slate-500">
            <span>Seat Availability</span>
            <span className="font-semibold text-indigo-700">
              {event.remaining_seats} seat{event.remaining_seats === 1 ? "" : "s"} left ({event.registered_count}/{event.capacity})
            </span>
          </div>
        </div>

        {isFull ? (
          <div className="p-4 bg-rose-50 text-rose-700 text-xs rounded-xl text-center font-medium border border-rose-200">
            This event has reached full capacity or registrations are currently closed.
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-3.5 pt-1">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Authenticated Attendee
              </div>
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <User className="w-3.5 h-3.5 text-indigo-500" />
                <span>{userSession.full_name}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{userSession.email}</span>
              </div>
              {userSession.student_id && (
                <div className="flex items-center gap-2 text-slate-600 font-mono">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  <span>{userSession.student_id}</span>
                </div>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="rounded-xl border-slate-200 text-xs h-9"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 h-9 shadow-sm shadow-indigo-500/20"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {isSubmitting ? "Reserving..." : "Confirm & Issue Pass"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
