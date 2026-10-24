import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  LogOut, 
  Calendar, 
  Users, 
  Ticket, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  XCircle,
  Sparkles,
  CalendarDays,
  UserCheck
} from "lucide-react";
import { EventsDisplay } from "./EventsDisplay";
import { Event } from "@/pages/Index";
import { toast } from "@/hooks/use-toast";

interface StudentDashboardProps {
  user: { type: 'student'; name: string };
  events: Event[];
  onLogout: () => void;
  onUpdateEvent: (event: Event) => void;
  registeredEventIds: string[];
  setRegisteredEventIds: React.Dispatch<React.SetStateAction<string[]>>;
}

export const StudentDashboard = ({ 
  user, 
  events, 
  onLogout, 
  onUpdateEvent,
  registeredEventIds,
  setRegisteredEventIds
}: StudentDashboardProps) => {
  const [activeTab, setActiveTab] = useState<'all' | 'my-passes'>('all');

  const registeredEvents = events.filter((e) => registeredEventIds.includes(e.id));
  const availableEventsCount = events.length;

  const handleRegister = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event && event.registeredCount < event.maxAttendees && !registeredEventIds.includes(eventId)) {
      onUpdateEvent({
        ...event,
        registeredCount: event.registeredCount + 1
      });
      setRegisteredEventIds(prev => [...prev, eventId]);
    }
  };

  const handleUnregister = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      onUpdateEvent({
        ...event,
        registeredCount: Math.max(0, event.registeredCount - 1)
      });
      setRegisteredEventIds(prev => prev.filter(id => id !== eventId));
      toast({
        title: "Registration Cancelled",
        description: `You have successfully cancelled your spot for ${event.title}.`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      
      {/* Top Navigation */}
      <header className="glass-nav sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white shadow-md">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <span className="font-heading font-extrabold text-lg text-slate-900 tracking-tight">
                  Student Portal
                </span>
                <p className="text-xs text-slate-500">Welcome, {user.name}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700">
                <UserCheck className="w-3.5 h-3.5 text-indigo-500" /> Verified Student
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={onLogout}
                className="rounded-xl border-slate-200 text-xs text-slate-700 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* KPI Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Available Campus Events</p>
                <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{availableEventsCount}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Active registrations open
            </p>
          </Card>

          <Card className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">My Confirmed Passes</p>
                <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">{registeredEvents.length}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Ticket className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Digital passes active
            </p>
          </Card>

          <Card className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">RSVP Acceptance Rate</p>
                <h3 className="text-3xl font-extrabold text-purple-600 mt-1">100%</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
              Guaranteed seat entry
            </p>
          </Card>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Discover All Events ({events.length})
          </button>

          <button
            onClick={() => setActiveTab('my-passes')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'my-passes'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Ticket className="w-4 h-4" />
            My Event Passes ({registeredEvents.length})
          </button>
        </div>

        {/* View Mode Content */}
        {activeTab === 'all' ? (
          <div>
            <EventsDisplay 
              events={events}
              showRegisterButton={true}
              onRegister={handleRegister}
              registeredEventIds={registeredEventIds}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {registeredEvents.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                  <Ticket className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-bold text-slate-800">You Haven't Registered For Any Events Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                  Browse upcoming campus sessions, hackathons, and symposiums to secure your pass!
                </p>
                <Button 
                  onClick={() => setActiveTab('all')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-5"
                >
                  Explore Upcoming Events
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {registeredEvents.map((event) => (
                  <Card key={event.id} className="rounded-2xl border border-emerald-200/90 bg-white shadow-sm overflow-hidden p-6 relative">
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Verified Pass #EMS-{event.id}99
                          </Badge>
                          <span className="text-xs font-semibold text-slate-500">• {event.category}</span>
                        </div>
                        <h4 className="text-lg font-bold text-slate-900">{event.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{event.description}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{new Date(event.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 col-span-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        <span>{event.location}</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Entry QR Ready
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleUnregister(event.id)}
                        className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg px-2.5"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" />
                        Cancel Spot
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
