import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Event } from "@/types/event";
import { Calendar, Clock, MapPin, Ticket, User, Mail, GraduationCap } from "lucide-react";

interface RsvpDialogProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event | null;
  defaultName?: string;
  defaultEmail?: string;
  defaultStudentId?: string;
  onConfirm: (eventId: string, attendeeData: { name: string; email: string; studentId?: string }) => void;
}

export const RsvpDialog = ({
  isOpen,
  onClose,
  event,
  defaultName = "",
  defaultEmail = "",
  defaultStudentId = "STU-2025-081",
  onConfirm,
}: RsvpDialogProps) => {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [studentId, setStudentId] = useState(defaultStudentId);

  useEffect(() => {
    if (defaultName) setName(defaultName);
    if (defaultEmail) setEmail(defaultEmail);
    if (defaultStudentId) setStudentId(defaultStudentId);
  }, [defaultName, defaultEmail, defaultStudentId, isOpen]);

  if (!event) return null;

  const remainingSpots = Math.max(0, event.maxAttendees - (event.attendees?.length || event.registeredCount || 0));
  const isFull = remainingSpots <= 0 || event.status === 'closed';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onConfirm(event.id, { 
      name: name.trim(), 
      email: email.trim(),
      studentId: studentId.trim() || undefined
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl">
        <DialogHeader>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-1">
            <Ticket className="w-5 h-5" />
          </div>
          <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">
            Reserve Student Event Pass
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Confirm your attendance to receive an authenticated digital admission pass.
          </DialogDescription>
        </DialogHeader>

        {/* Event Quick Summary */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 text-xs">
          <div className="font-semibold text-slate-900 text-sm">{event.title}</div>
          <div className="flex flex-wrap items-center gap-3 text-slate-600 font-medium">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              {new Date(event.date).toLocaleDateString(undefined, { dateStyle: "medium" })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              {event.time}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              {event.location}
            </span>
          </div>
          <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-200 text-slate-500">
            <span>Seat Availability</span>
            <span className="font-semibold text-indigo-700">
              {remainingSpots} spot{remainingSpots === 1 ? "" : "s"} left ({event.registeredCount}/{event.maxAttendees})
            </span>
          </div>
        </div>

        {isFull ? (
          <div className="p-4 bg-rose-50 text-rose-700 text-xs rounded-xl text-center font-medium border border-rose-200">
            This event has reached full capacity or registrations are currently closed.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
            <div className="space-y-1">
              <Label htmlFor="rsvp-name" className="text-xs font-semibold text-slate-700">
                Student Full Name *
              </Label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="rsvp-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  required
                  className="pl-9 rounded-xl border-slate-200 text-xs h-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="rsvp-email" className="text-xs font-semibold text-slate-700">
                  Student Email *
                </Label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="rsvp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@univ.edu"
                    required
                    className="pl-9 rounded-xl border-slate-200 text-xs h-9"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="rsvp-studentid" className="text-xs font-semibold text-slate-700">
                  Student ID #
                </Label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="rsvp-studentid"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. STU-2025-081"
                    className="pl-9 rounded-xl border-slate-200 text-xs h-9 font-mono"
                  />
                </div>
              </div>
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
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 h-9 shadow-sm shadow-indigo-500/20"
              >
                Confirm & Issue Pass
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
