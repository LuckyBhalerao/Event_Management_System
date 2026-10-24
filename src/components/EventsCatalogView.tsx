import { useState } from "react";
import { Event } from "@/types/event";
import { EventCard } from "@/components/EventCard";
import { SystemMetrics } from "@/components/SystemMetrics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Plus, 
  Calendar, 
  LayoutGrid, 
  List, 
  Tag, 
  Filter, 
  ArrowUpDown,
  Clock,
  MapPin,
  Users
} from "lucide-react";

interface EventsCatalogViewProps {
  events: Event[];
  myRegisteredEventIds: string[];
  onOpenCreateEvent: () => void;
  onOpenRsvp: (event: Event) => void;
  onOpenRoster: (event: Event) => void;
  onEditEvent: (event: Event) => void;
  onDeleteEvent: (eventId: string) => void;
  onViewPass: (event: Event) => void;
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

export const EventsCatalogView = ({
  events,
  myRegisteredEventIds,
  onOpenCreateEvent,
  onOpenRsvp,
  onOpenRoster,
  onEditEvent,
  onDeleteEvent,
  onViewPass,
}: EventsCatalogViewProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'full'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filteredEvents = events.filter((e) => {
    const regCount = e.attendees?.length || e.registeredCount || 0;
    const isFull = regCount >= e.maxAttendees;

    const matchesSearch = 
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.description && e.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (e.createdBy && e.createdBy.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || e.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'available' && !isFull) || 
      (statusFilter === 'full' && isFull);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Live Computed Metrics */}
      <SystemMetrics events={events} />

      {/* Filter Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
        
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search by title, venue, host..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 text-xs rounded-xl border-slate-200 bg-slate-50/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            {/* Status tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setStatusFilter("all")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All ({events.length})
              </button>
              <button
                onClick={() => setStatusFilter("available")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === "available" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Open Spots
              </button>
              <button
                onClick={() => setStatusFilter("full")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === "full" ? "bg-white text-rose-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Full
              </button>
            </div>

            {/* Grid / Table Layout Toggle */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setViewMode("grid")}
                title="Grid Card View"
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "grid" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                title="List Table View"
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "table" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Create Event Trigger */}
            <Button
              onClick={onOpenCreateEvent}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-3.5 py-1.5 h-8 sm:h-9 shadow-sm shadow-indigo-500/20 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Event</span>
            </Button>
          </div>
        </div>

        {/* Categories Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex-shrink-0">
            Category:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-all ${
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

      {/* Events Presentation */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-200 p-8 max-w-xl mx-auto shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">
            {events.length === 0 ? "No Events Scheduled Yet" : "No Matching Events"}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
            {events.length === 0 
              ? "Your event database is ready and clean. Click below to publish your first conference, workshop, or campus session."
              : "No events match your current filter settings. Try clearing search filters or create a new event."}
          </p>

          {events.length === 0 ? (
            <Button
              onClick={onOpenCreateEvent}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-6 py-2.5 shadow-sm shadow-indigo-500/20"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create First Event
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
                setStatusFilter("all");
              }}
              className="rounded-xl border-slate-200 text-xs font-semibold"
            >
              Reset Filters
            </Button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isRegistered={myRegisteredEventIds.includes(event.id)}
              onOpenRsvp={onOpenRsvp}
              onOpenRoster={onOpenRoster}
              onEdit={onEditEvent}
              onDelete={onDeleteEvent}
              onViewPass={onViewPass}
            />
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Schedule</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4">RSVP / Capacity</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((event) => {
                  const regCount = event.attendees?.length || event.registeredCount || 0;
                  const isFull = regCount >= event.maxAttendees;
                  const isRegistered = myRegisteredEventIds.includes(event.id);

                  return (
                    <tr key={event.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{event.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1 max-w-xs">{event.description}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          {event.category}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div>{new Date(event.date).toLocaleDateString()}</div>
                        <div className="text-[11px] text-slate-400">{event.time}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                        {event.location}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">
                          {regCount} / {event.maxAttendees}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {event.maxAttendees - regCount} spots left
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isRegistered ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onViewPass(event)}
                              className="h-8 px-2.5 text-[11px] font-semibold bg-emerald-50 text-emerald-800 border-emerald-300"
                            >
                              Pass Ready
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              disabled={isFull}
                              onClick={() => onOpenRsvp(event)}
                              className="h-8 px-2.5 text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                            >
                              RSVP
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onOpenRoster(event)}
                            className="h-8 px-2.5 text-[11px] border-slate-200"
                          >
                            Roster
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onEditEvent(event)}
                            className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                          >
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
