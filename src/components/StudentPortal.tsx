import { useState } from "react";
import { Event, Attendee, UserProfile } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Ticket, 
  Search, 
  Printer, 
  XCircle, 
  CheckCircle2, 
  ArrowRight, 
  User, 
  Mail, 
  GraduationCap, 
  ShieldCheck, 
  Sparkles,
  AlertCircle,
  Tag,
  Building2
} from "lucide-react";
import { toast } from "sonner";

interface StudentPortalProps {
  events: Event[];
  myAttendees: Attendee[];
  studentProfile: UserProfile;
  onOpenRsvp: (event: Event) => void;
  onCancelPass: (eventId: string, attendeeId: string) => void;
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

export const StudentPortal = ({
  events,
  myAttendees,
  studentProfile,
  onOpenRsvp,
  onCancelPass,
}: StudentPortalProps) => {
  const [activeTab, setActiveTab] = useState<'discover' | 'passes'>('discover');
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const myRegisteredEventIds = myAttendees.map(a => a.eventId);

  const filteredEvents = events.filter((e) => {
    const matchesSearch = 
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.description && e.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (e.createdBy && e.createdBy.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || e.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Student Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-xs font-semibold text-indigo-200">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-300" />
              <span>Student Campus Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {studentProfile.name}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 max-w-xl leading-relaxed">
              Discover academic symposiums, hackathons, guest lectures, and campus workshops. Reserve your verified digital entry pass in seconds.
            </p>
          </div>

          {/* Student ID Card Badge */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl flex items-center gap-4 min-w-[240px]">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white flex-shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div className="text-xs">
              <div className="text-indigo-200 text-[10px] font-mono uppercase tracking-wider">Student ID</div>
              <div className="font-mono font-bold text-sm text-white">{studentProfile.studentId || "STU-2025-081"}</div>
              <div className="text-[11px] text-emerald-300 font-medium mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> {myAttendees.length} Confirmed Pass{myAttendees.length === 1 ? "" : "es"}
              </div>
            </div>
          </div>
        </div>

        {/* Ambient decorative circle */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('discover')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'discover'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Discover Campus Events</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            activeTab === 'discover' ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {events.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('passes')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'passes'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>My Registered Passes</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            activeTab === 'passes' ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {myAttendees.length}
          </span>
        </button>
      </div>

      {/* Discover Events View */}
      {activeTab === 'discover' && (
        <div className="space-y-6">
          {/* Search & Category Filter */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                placeholder="Search events by title, keyword, or venue..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-xs rounded-xl border-slate-200 bg-slate-50/50"
              />
            </div>

            {/* Category pills */}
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
                      ? "bg-indigo-600 text-white font-semibold shadow-sm"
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
            <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-200 p-8 max-w-xl mx-auto shadow-sm">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">
                {events.length === 0 ? "No Campus Events Scheduled" : "No Events Match Your Search"}
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {events.length === 0 
                  ? "Campus administrators have not published upcoming events yet. Check back shortly." 
                  : "Try clearing your search query or selecting a different category."}
              </p>
              {events.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("All");
                  }}
                  className="mt-4 rounded-xl border-slate-200 text-xs font-semibold"
                >
                  Reset Filters
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => {
                const isRegistered = myRegisteredEventIds.includes(event.id);
                const regCount = event.attendees?.length || event.registeredCount || 0;
                const capacityPct = Math.min(100, Math.round((regCount / Math.max(1, event.maxAttendees)) * 100));
                const isFull = regCount >= event.maxAttendees || event.status === 'closed';
                const spotsLeft = Math.max(0, event.maxAttendees - regCount);

                const eventDate = new Date(event.date);
                const isValidDate = !isNaN(eventDate.getTime());
                const month = isValidDate ? eventDate.toLocaleDateString("en-US", { month: "short" }) : "TBD";
                const day = isValidDate ? eventDate.getDate() : "--";

                return (
                  <div
                    key={event.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-start justify-between gap-3 bg-gradient-to-br from-slate-50/80 to-white">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline" className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 border-indigo-200">
                            {event.category}
                          </Badge>
                          {isRegistered && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              <CheckCircle2 className="w-3 h-3" /> Pass Active
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col items-center justify-center bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-sm text-center min-w-[46px]">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">{month}</span>
                          <span className="text-base font-extrabold text-slate-900 leading-none">{day}</span>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-4 sm:p-5 space-y-3 text-xs">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-indigo-600 transition-colors line-clamp-1">
                            {event.title}
                          </h3>
                          <p className="text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {event.description || "No description provided."}
                          </p>
                        </div>

                        {/* Logistics */}
                        <div className="space-y-1.5 py-2 border-y border-slate-100 text-slate-600 font-medium">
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
                              <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                              <span className="text-slate-500">Host: {event.createdBy}</span>
                            </div>
                          )}
                        </div>

                        {/* Capacity meter */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500 font-medium">Seats Filled</span>
                            <span className="font-bold text-slate-800">
                              {regCount} / {event.maxAttendees} ({capacityPct}%)
                            </span>
                          </div>
                          <Progress value={capacityPct} className="h-2 rounded-full" />
                          <div className="flex justify-between text-[11px] text-slate-400">
                            <span>{spotsLeft} spot{spotsLeft === 1 ? "" : "s"} left</span>
                            <span>{isFull ? "Waitlist / Full" : "Open for RSVP"}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="p-4 sm:p-5 pt-0">
                      {isRegistered ? (
                        <Button
                          onClick={() => setActiveTab('passes')}
                          className="w-full bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 font-semibold rounded-xl text-xs h-9 flex items-center justify-center gap-1.5"
                        >
                          <Ticket className="w-3.5 h-3.5 text-emerald-600" />
                          <span>View Digital Pass</span>
                        </Button>
                      ) : isFull ? (
                        <Button
                          disabled
                          variant="outline"
                          className="w-full bg-slate-100 text-slate-400 border-slate-200 font-medium rounded-xl text-xs h-9 cursor-not-allowed"
                        >
                          Fully Booked
                        </Button>
                      ) : (
                        <Button
                          onClick={() => onOpenRsvp(event)}
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs h-9 shadow-sm shadow-indigo-500/20 flex items-center justify-center gap-1.5 transition-all"
                        >
                          <span>Reserve Spot (RSVP)</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* My Event Passes View */}
      {activeTab === 'passes' && (
        <div className="space-y-6">
          {myAttendees.length === 0 ? (
            <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-200 p-8 max-w-xl mx-auto shadow-sm">
              <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900">No Confirmed Passes</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto mb-5 leading-relaxed">
                You haven't reserved tickets for any events yet. Explore upcoming campus events to secure your spot.
              </p>
              <Button
                onClick={() => setActiveTab('discover')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5 h-9"
              >
                Browse Campus Events
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myAttendees.map((attendee) => {
                const event = events.find((e) => e.id === attendee.eventId);
                const eventDate = event ? new Date(event.date) : null;
                const formattedDate = eventDate && !isNaN(eventDate.getTime())
                  ? eventDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
                  : "Scheduled Date";

                return (
                  <div
                    key={attendee.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
                  >
                    {/* Ticket Header */}
                    <div className="bg-slate-900 text-white p-5">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 mb-2">
                            {event?.category || "Campus Event"}
                          </span>
                          <h3 className="text-base font-extrabold tracking-tight leading-snug line-clamp-1">
                            {attendee.eventTitle || event?.title}
                          </h3>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">TICKET REF</span>
                          <div className="font-mono text-xs font-bold text-white bg-white/10 px-2 py-0.5 rounded-md mt-0.5">
                            {attendee.ticketCode}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Perforation Ribbon */}
                    <div className="relative flex items-center justify-between px-3 bg-slate-50 py-1 border-y border-dashed border-slate-200">
                      <div className="w-3 h-3 rounded-full bg-slate-100 -ml-4 border border-slate-200" />
                      <div className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                        VERIFIED STUDENT ADMISSION PASS
                      </div>
                      <div className="w-3 h-3 rounded-full bg-slate-100 -mr-4 border border-slate-200" />
                    </div>

                    {/* Logistics */}
                    <div className="p-5 space-y-3.5 text-xs text-slate-600 flex-1">
                      <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Date & Schedule</span>
                          <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{formattedDate}</span>
                          </div>
                          <div className="text-slate-500 text-[11px] mt-0.5 flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            <span>{event?.time || "TBD"}</span>
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Venue</span>
                          <div className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-rose-500" />
                            <span className="truncate">{event?.location || "Campus Venue"}</span>
                          </div>
                          <div className="text-slate-500 text-[11px] mt-0.5">
                            Host: {event?.createdBy || "Dean / Operations"}
                          </div>
                        </div>
                      </div>

                      {/* Attendee Details */}
                      <div className="flex items-center justify-between pt-1">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Student</span>
                          <div className="font-bold text-slate-900 mt-0.5">{attendee.name}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {attendee.studentId || studentProfile.studentId || "STU-2025-081"}
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Door Status</span>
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

                    {/* Footer Actions */}
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.print()}
                        className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold h-8"
                      >
                        <Printer className="w-3.5 h-3.5 mr-1.5" />
                        Print Pass
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm(`Cancel reservation for "${attendee.eventTitle || event?.title}"? This frees up your seat for other students.`)) {
                            onCancelPass(attendee.eventId, attendee.id);
                            toast.success("Pass cancelled and seat restored.");
                          }
                        }}
                        className="rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold h-8"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1.5" />
                        Cancel RSVP
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
