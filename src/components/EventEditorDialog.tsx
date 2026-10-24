import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Event } from "@/types/event";
import { Calendar, Clock, MapPin, Users, Tag, Building2, Sparkles } from "lucide-react";

interface EventEditorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (eventData: {
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    maxAttendees: number;
    category: string;
    createdBy: string;
  }) => void;
  event?: Event | null;
  currentUser?: string;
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
  "Networking"
];

export const EventEditorDialog = ({
  isOpen,
  onClose,
  onSubmit,
  event,
  currentUser = "Lucky Bhalerao"
}: EventEditorDialogProps) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    maxAttendees: 50,
    category: "Workshop",
    createdBy: currentUser
  });

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
        maxAttendees: event.maxAttendees,
        category: event.category,
        createdBy: event.createdBy || currentUser
      });
    } else {
      const today = new Date().toISOString().split("T")[0];
      setFormData({
        title: "",
        description: "",
        date: today,
        time: "10:00 AM - 12:00 PM",
        location: "",
        maxAttendees: 100,
        category: "Workshop",
        createdBy: currentUser
      });
    }
  }, [event, isOpen, currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.date || !formData.location.trim()) {
      return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-1">
            <Calendar className="w-5 h-5" />
          </div>
          <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">
            {event ? "Edit Event" : "Create New Event"}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {event 
              ? "Update event details and attendee capacity." 
              : "Set up scheduling, location, and capacity for your upcoming event."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2 text-xs">
          
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-xs font-semibold text-slate-700">Event Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Annual Design Thinking Workshop"
              required
              className="rounded-xl border-slate-200 text-sm"
            />
          </div>

          {/* Category & Capacity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(val) => setFormData(p => ({ ...p, category: val }))}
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
              <Label htmlFor="maxAttendees" className="text-xs font-semibold text-slate-700">Max Capacity (Seats) *</Label>
              <Input
                id="maxAttendees"
                type="number"
                min={1}
                max={10000}
                value={formData.maxAttendees}
                onChange={(e) => setFormData(p => ({ ...p, maxAttendees: Math.max(1, parseInt(e.target.value) || 1) }))}
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="date" className="text-xs font-semibold text-slate-700">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(p => ({ ...p, date: e.target.value }))}
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="time" className="text-xs font-semibold text-slate-700">Time / Duration *</Label>
              <Input
                id="time"
                value={formData.time}
                onChange={(e) => setFormData(p => ({ ...p, time: e.target.value }))}
                placeholder="e.g. 02:00 PM - 04:30 PM"
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>
          </div>

          {/* Venue & Organizer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="location" className="text-xs font-semibold text-slate-700">Venue / Location *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData(p => ({ ...p, location: e.target.value }))}
                placeholder="e.g. Main Hall B or Online Zoom"
                required
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="createdBy" className="text-xs font-semibold text-slate-700">Host / Organizer Name</Label>
              <Input
                id="createdBy"
                value={formData.createdBy}
                onChange={(e) => setFormData(p => ({ ...p, createdBy: e.target.value }))}
                placeholder="Organizer / Department"
                className="rounded-xl border-slate-200 text-xs"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-xs font-semibold text-slate-700">Event Overview & Agenda</Label>
            <Textarea
              id="description"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
              placeholder="Outline session key topics, speaker details, prerequisites, or special instructions..."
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
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 shadow-sm shadow-indigo-500/20"
            >
              {event ? "Save Changes" : "Publish Event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
