import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Event } from "@/pages/Index";
import { Calendar, Layers, MapPin, Users, Sparkles } from "lucide-react";

interface EventFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (event: Omit<Event, 'id' | 'registeredCount' | 'createdBy'>) => void;
  event?: Event | null;
}

export const EventForm = ({ isOpen, onClose, onSubmit, event }: EventFormProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    maxAttendees: 100,
    category: 'Technology'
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
        category: event.category
      });
    } else {
      setFormData({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        time: '10:00 AM',
        location: '',
        maxAttendees: 100,
        category: 'Technology'
      });
    }
  }, [event, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-1">
            <Sparkles className="w-5 h-5" />
          </div>
          <DialogTitle className="text-xl font-extrabold text-slate-900 tracking-tight">
            {event ? 'Update Campus Event' : 'Create New Campus Event'}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Publish or edit event specifications for students to discover and reserve seats.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-xs font-semibold text-slate-700">Event Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g. AI & Cloud Architecture Summit 2025"
              required
              className="rounded-xl border-slate-200 text-sm"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-xs font-semibold text-slate-700">Detailed Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Outline the agenda, keynote speakers, or prerequisites..."
              required
              rows={3}
              className="rounded-xl border-slate-200 text-sm resize-none"
            />
          </div>

          {/* Category & Capacity */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-xs font-semibold text-slate-700">Category</Label>
              <Select 
                value={formData.category} 
                onValueChange={(val) => handleChange('category', val)}
              >
                <SelectTrigger className="rounded-xl border-slate-200 text-sm">
                  <SelectValue placeholder="Choose Category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Cultural">Cultural</SelectItem>
                  <SelectItem value="Sports">Sports</SelectItem>
                  <SelectItem value="Academic">Academic</SelectItem>
                  <SelectItem value="Workshop">Workshop</SelectItem>
                  <SelectItem value="Social">Social</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="maxAttendees" className="text-xs font-semibold text-slate-700">Max Capacity</Label>
              <Input
                id="maxAttendees"
                type="number"
                min="5"
                max="5000"
                value={formData.maxAttendees}
                onChange={(e) => handleChange('maxAttendees', parseInt(e.target.value) || 0)}
                required
                className="rounded-xl border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="date" className="text-xs font-semibold text-slate-700">Event Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
                required
                className="rounded-xl border-slate-200 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="time" className="text-xs font-semibold text-slate-700">Timing</Label>
              <Input
                id="time"
                value={formData.time}
                onChange={(e) => handleChange('time', e.target.value)}
                placeholder="e.g. 10:00 AM - 02:00 PM"
                required
                className="rounded-xl border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <Label htmlFor="location" className="text-xs font-semibold text-slate-700">Venue / Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g. Innovation Hall, Campus West Wing"
              required
              className="rounded-xl border-slate-200 text-sm"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose} 
              className="flex-1 rounded-xl text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-500/20"
            >
              {event ? 'Save Changes' : 'Publish to Live Directory'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
