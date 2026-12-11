import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EventItem, EventPayload, EventStatus } from "@/types/event";
import { Calendar, Loader2 } from "lucide-react";

interface EventEditorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (eventData: EventPayload) => Promise<void> | void;
  event?: EventItem | null;
}

const CATEGORIES = [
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

const STATUSES: { value: EventStatus; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
];

export const EventEditorDialog = ({
  isOpen,
  onClose,
  onSubmit,
  event,
}: EventEditorDialogProps) => {
  const [formData, setFormData] = useState<EventPayload>({
    title: "",
    description: "",
    category: "Workshop",
    venue: "",
    city: "San Francisco",
    event_date: "",
    start_time: "10:00",
    end_time: "12:00",
    capacity: 100,
    status: "upcoming",
    registration_open: true,
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description,
        category: event.category,
        venue: event.venue,
        city: event.city,
        event_date: event.event_date,
        start_time: event.start_time,
        end_time: event.end_time,
        capacity: event.capacity,
        status: event.status,
        registration_open: event.registration_open,
      });
    } else {
      const today = new Date().toISOString().split("T")[0];
      setFormData({
        title: "",
        description: "",
        category: "Workshop",
        venue: "",
        city: "San Francisco",
        event_date: today,
        start_time: "10:00",
        end_time: "12:00",
        capacity: 100,
        status: "upcoming",
        registration_open: true,
      });
    }
  }, [event, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.event_date || !formData.venue.trim() || !formData.city.trim()) {
      return;
    }
    setIsSaving(true);
    try {
      await onSubmit(formData);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-1">
            <Calendar className="w-5 h-5" />
          </div>
          <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">
            {event ? "Edit Event" : "Publish New Event"}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {event
              ? "Update event schedule, venue, capacity, and status in SQLite."
              : "Configure scheduling, venue, and seat capacity for your upcoming event."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2 text-xs">
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-xs font-semibold text-slate-700">Event Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Cloud Native Architecture Summit"
              required
              className="rounded-xl border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(val) => setFormData((p) => ({ ...p, category: val }))}
              >
                <SelectTrigger className="rounded-xl border-slate-200 text-xs">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-xs">
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Status *</Label>
              <Select
                value={formData.status}
                onValueChange={(val) => setFormData((p) => ({ ...p, status: val as EventStatus }))}
              >
                <SelectTrigger className="rounded-xl border-slate-200 text-xs">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value} className="text-xs">
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="capacity" className="text-xs font-semibold text-slate-700">Max Capacity *</Label>
              <Input
                id="capacity"
                type="number"
                min={1}
                max={10000}
                value={formData.capacity}
                onChange={(e) => setFormData((p) => ({ ...p, capacity: Math.max(1, parseInt(e.target.value, 10) || 1) }))}
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="event_date" className="text-xs font-semibold text-slate-700">Event Date *</Label>
              <Input
                id="event_date"
                type="date"
                value={formData.event_date}
                onChange={(e) => setFormData((p) => ({ ...p, event_date: e.target.value }))}
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="start_time" className="text-xs font-semibold text-slate-700">Start Time *</Label>
              <Input
                id="start_time"
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData((p) => ({ ...p, start_time: e.target.value }))}
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="end_time" className="text-xs font-semibold text-slate-700">End Time *</Label>
              <Input
                id="end_time"
                type="time"
                value={formData.end_time}
                onChange={(e) => setFormData((p) => ({ ...p, end_time: e.target.value }))}
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="venue" className="text-xs font-semibold text-slate-700">Venue *</Label>
              <Input
                id="venue"
                value={formData.venue}
                onChange={(e) => setFormData((p) => ({ ...p, venue: e.target.value }))}
                placeholder="e.g. Turing Auditorium, Hall A"
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="city" className="text-xs font-semibold text-slate-700">City *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                placeholder="e.g. San Francisco"
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-xs font-semibold text-slate-700">Event Overview & Agenda *</Label>
            <Textarea
              id="description"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              placeholder="Outline session key topics, speakers, prerequisites, or special instructions..."
              required
              className="rounded-xl border-slate-200 text-xs"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-xl border-slate-200 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 shadow-sm shadow-indigo-500/20"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              {event ? "Save Changes" : "Publish Event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
