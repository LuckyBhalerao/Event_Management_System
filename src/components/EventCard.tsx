import { Event } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Ticket, 
  CheckCircle2, 
  Edit, 
  Trash2, 
  Tag, 
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from "lucide-react";

interface EventCardProps {
  event: Event;
  isRegistered: boolean;
  onOpenRsvp: (event: Event) => void;
  onOpenRoster: (event: Event) => void;
  onEdit: (event: Event) => void;
  onDelete: (eventId: string) => void;
  onViewPass?: (event: Event) => void;
}

export const EventCard = ({
  event,
  isRegistered,
  onOpenRsvp,
  onOpenRoster,
  onEdit,
  onDelete,
  onViewPass,
}: EventCardProps) => {
  const registeredCount = event.attendees?.length ?? event.registeredCount ?? 0;
  const capacityPct = Math.min(100, Math.round((registeredCount / Math.max(1, event.maxAttendees)) * 100));
  const isFull = registeredCount >= event.maxAttendees;
  const spotsLeft = Math.max(0, event.maxAttendees - registeredCount);

  // Format date parts
  const eventDate = new Date(event.date);
  const isValidDate = !isNaN(eventDate.getTime());
  const month = isValidDate ? eventDate.toLocaleDateString("en-US", { month: "short" }) : "TBD";
  const day = isValidDate ? eventDate.getDate() : "--";
  const year = isValidDate ? eventDate.getFullYear() : "";

  const getCategoryTheme = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "conference":
      case "technology":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "workshop":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "cultural":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "sports":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "academic":
      case "seminar":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group">
      <div>
        {/* Top Header Strip */}
        <div className="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-start justify-between gap-3 bg-gradient-to-br from-slate-50/80 to-white">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${getCategoryTheme(event.category)}`}>
              <Tag className="w-3 h-3" />
              {event.category}
            </span>
            {isRegistered && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> Pass Active
              </span>
            )}
          </div>

          {/* Date Stamp */}
          <div className="flex flex-col items-center justify-center bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-sm text-center min-w-[50px]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">{month}</span>
            <span className="text-base font-extrabold text-slate-900 leading-none">{day}</span>
            <span className="text-[9px] text-slate-400 leading-none mt-0.5">{year}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-3.5">
          <div>
            <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-indigo-600 transition-colors line-clamp-1">
              {event.title}
            </h3>
            {event.description ? (
              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {event.description}
              </p>
            ) : (
              <p className="text-xs text-slate-400 mt-1 italic">
                No description provided.
              </p>
            )}
          </div>

          {/* Logistics */}
          <div className="space-y-1.5 py-2 border-y border-slate-100 text-xs font-medium text-slate-600">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
              <span>{event.time}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
            {event.createdBy && (
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span className="text-slate-500">Host: {event.createdBy}</span>
              </div>
            )}
          </div>

          {/* Capacity Progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 font-medium">Capacity</span>
              <span className="font-bold text-slate-800">
                {registeredCount} / {event.maxAttendees} ({capacityPct}%)
              </span>
            </div>
            <Progress 
              value={capacityPct} 
              className={`h-2 rounded-full ${
                capacityPct >= 95 
                  ? "[&>div]:bg-rose-500 bg-rose-100" 
                  : capacityPct >= 75 
                  ? "[&>div]:bg-amber-500 bg-amber-100" 
                  : "[&>div]:bg-indigo-600 bg-slate-100"
              }`}
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>{spotsLeft} spot{spotsLeft === 1 ? "" : "s"} remaining</span>
              <span className={isFull ? "text-rose-600 font-semibold" : ""}>
                {isFull ? "Fully Booked" : "Open for RSVP"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 sm:p-5 pt-0 space-y-2 border-t border-slate-50 mt-1">
        <div className="flex items-center gap-2">
          {/* Primary Action Button */}
          {isRegistered ? (
            <Button
              onClick={() => onViewPass && onViewPass(event)}
              className="flex-1 bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 font-semibold rounded-xl text-xs h-9 flex items-center justify-center gap-1.5"
            >
              <Ticket className="w-3.5 h-3.5 text-emerald-600" />
              <span>Pass Ready</span>
            </Button>
          ) : isFull ? (
            <Button
              disabled
              variant="outline"
              className="flex-1 bg-slate-100 text-slate-400 border-slate-200 font-medium rounded-xl text-xs h-9 cursor-not-allowed flex items-center justify-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Full Capacity</span>
            </Button>
          ) : (
            <Button
              onClick={() => onOpenRsvp(event)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs h-9 shadow-sm shadow-indigo-500/20 flex items-center justify-center gap-1.5 transition-all"
            >
              <span>RSVP / Register</span>
              <ArrowRight className="w-3 h-3" />
            </Button>
          )}

          {/* Attendees Roster Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenRoster(event)}
            title="View attendee roster"
            className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 h-9 px-3 text-xs flex items-center gap-1"
          >
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Roster</span>
            <span className="font-semibold text-slate-600 ml-0.5">({registeredCount})</span>
          </Button>

          {/* Edit Event */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(event)}
            title="Edit event details"
            className="rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 h-9 w-9 p-0"
          >
            <Edit className="w-3.5 h-3.5" />
          </Button>

          {/* Delete Event */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm(`Are you sure you want to delete the event "${event.title}"?`)) {
                onDelete(event.id);
              }
            }}
            title="Delete event"
            className="rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 h-9 w-9 p-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
