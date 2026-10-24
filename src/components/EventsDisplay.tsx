import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertCircle,
  Tag,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { Event } from "@/pages/Index";
import { toast } from "@/hooks/use-toast";

interface EventsDisplayProps {
  events: Event[];
  showRegisterButton: boolean;
  onRegister?: (eventId: string) => void;
  onOpenLoginPrompt?: () => void;
  registeredEventIds?: string[];
  initialCategory?: string;
}

export const EventsDisplay = ({ 
  events, 
  showRegisterButton, 
  onRegister, 
  onOpenLoginPrompt,
  registeredEventIds = [],
  initialCategory = "All"
}: EventsDisplayProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "upcoming">("all");

  const categories = ["All", "Technology", "Cultural", "Sports", "Academic", "Workshop", "Social"];

  const handleRegister = (event: Event) => {
    if (registeredEventIds.includes(event.id)) {
      toast({
        title: "Already Registered",
        description: `You are already registered for ${event.title}.`,
      });
      return;
    }

    if (event.registeredCount >= event.maxAttendees) {
      toast({
        title: "Event At Full Capacity",
        description: "All tickets have been reserved for this session.",
        variant: "destructive"
      });
      return;
    }

    if (onRegister) {
      onRegister(event.id);
      toast({
        title: "Registration Confirmed! 🎉",
        description: `Your pass for ${event.title} is secured.`,
      });
    }
  };

  // Filter events
  const filteredEvents = events.filter((ev) => {
    const matchesSearch = 
      ev.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === "All" || ev.category.toLowerCase() === selectedCategory.toLowerCase();

    const isUpcoming = new Date(ev.date) >= new Date(new Date().setHours(0, 0, 0, 0));
    const isAvailable = ev.registeredCount < ev.maxAttendees;

    let matchesStatus = true;
    if (statusFilter === "available") matchesStatus = isAvailable;
    if (statusFilter === "upcoming") matchesStatus = isUpcoming;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getCategoryStyles = (category: string) => {
    switch (category.toLowerCase()) {
      case "technology":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "cultural":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "sports":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "academic":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "workshop":
        return "bg-cyan-50 text-cyan-700 border-cyan-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const formatDateParts = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const month = d.toLocaleString('en-US', { month: 'short' });
      const day = d.getDate();
      return { month, day };
    } catch {
      return { month: 'TBD', day: '--' };
    }
  };

  return (
    <div className="space-y-8">
      {/* Search & Category Filter Toolbar */}
      <div className="bg-white/90 p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          
          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by event, speaker, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            />
          </div>

          {/* Quick status tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-full md:w-auto text-xs font-semibold">
            <button
              onClick={() => setStatusFilter("all")}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-lg transition-all ${
                statusFilter === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All Events ({events.length})
            </button>
            <button
              onClick={() => setStatusFilter("available")}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-lg transition-all ${
                statusFilter === "available" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Open Spots
            </button>
            <button
              onClick={() => setStatusFilter("upcoming")}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-lg transition-all ${
                statusFilter === "upcoming" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Upcoming
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <div className="flex items-center gap-1 text-slate-400 mr-1 font-medium">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </div>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 font-semibold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white/70 rounded-2xl border border-dashed border-slate-300">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <Calendar className="w-7 h-7" />
          </div>
          <h4 className="text-lg font-bold text-slate-800 mb-1">
            {events.length === 0 ? "No Events in Database" : "No Matching Events Found"}
          </h4>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">
            {events.length === 0 
              ? "All dummy data has been removed from the database. Sign in as an administrator to publish new campus events."
              : "We couldn't find events matching your current filters. Try searching for different keywords or reset filters."}
          </p>
          {events.length > 0 && (
            <Button 
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
                setStatusFilter("all");
              }}
              className="rounded-xl"
            >
              Reset All Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const isFull = event.registeredCount >= event.maxAttendees;
            const isRegistered = registeredEventIds.includes(event.id);
            const { month, day } = formatDateParts(event.date);
            const capacityPercentage = Math.min(100, Math.round((event.registeredCount / event.maxAttendees) * 100));

            return (
              <Card 
                key={event.id}
                className="event-card bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Card Banner with Category & Date Badge */}
                  <div className="p-5 pb-3 border-b border-slate-100 flex items-start justify-between gap-3 bg-gradient-to-br from-slate-50/70 to-white">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border ${getCategoryStyles(event.category)}`}>
                        <Tag className="w-3 h-3" />
                        {event.category}
                      </span>
                      {isRegistered && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Registered
                        </span>
                      )}
                    </div>

                    {/* Date Block */}
                    <div className="flex flex-col items-center justify-center bg-white px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-sm text-center min-w-[50px]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">{month}</span>
                      <span className="text-base font-extrabold text-slate-800 leading-tight">{day}</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <CardContent className="p-5 pt-4 space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                        {event.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                    </div>

                    {/* Event Logistics Info */}
                    <div className="space-y-2 py-2 text-xs font-medium text-slate-600 border-y border-slate-100">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span>Organized by {event.createdBy || "Campus Admin"}</span>
                      </div>
                    </div>

                    {/* Capacity Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500 font-medium">Availability</span>
                        <span className="font-semibold text-slate-800">
                          {event.registeredCount}/{event.maxAttendees} ({capacityPercentage}%)
                        </span>
                      </div>
                      <Progress 
                        value={capacityPercentage} 
                        className={`h-2 rounded-full ${
                          capacityPercentage >= 90 
                            ? "[&>div]:bg-rose-500 bg-rose-100" 
                            : capacityPercentage >= 60 
                            ? "[&>div]:bg-amber-500 bg-amber-100" 
                            : "[&>div]:bg-indigo-600 bg-slate-100"
                        }`}
                      />
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>{event.maxAttendees - event.registeredCount} spots left</span>
                        <span>{isFull ? "Waitlist Only" : "Fast filling"}</span>
                      </div>
                    </div>
                  </CardContent>
                </div>

                {/* Footer Action */}
                <div className="p-5 pt-0">
                  {showRegisterButton ? (
                    <Button
                      onClick={() => handleRegister(event)}
                      disabled={isFull || isRegistered}
                      className={`w-full font-semibold rounded-xl py-2.5 transition-all text-xs flex items-center justify-center gap-2 ${
                        isRegistered
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100"
                          : isFull
                          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/20"
                      }`}
                    >
                      {isRegistered ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Confirmed • Pass Ready</span>
                        </>
                      ) : isFull ? (
                        <>
                          <AlertCircle className="w-4 h-4 text-slate-400" />
                          <span>Sold Out / Full</span>
                        </>
                      ) : (
                        <>
                          <span>Instant Registration</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={onOpenLoginPrompt}
                      variant="outline"
                      className="w-full text-xs font-semibold rounded-xl border-slate-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 py-2.5 transition-all flex items-center justify-center gap-2"
                    >
                      <span>Sign In to Reserve Spot</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
