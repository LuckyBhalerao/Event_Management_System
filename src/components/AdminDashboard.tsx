import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { 
  Plus, 
  LogOut, 
  Calendar, 
  Users, 
  Settings, 
  Edit, 
  Trash2, 
  Download, 
  Search, 
  TrendingUp, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Layers,
  Sparkles
} from "lucide-react";
import { EventForm } from "./EventForm";
import { Event } from "@/pages/Index";
import { toast } from "@/hooks/use-toast";

interface AdminDashboardProps {
  user: { type: 'admin'; name: string };
  events: Event[];
  onLogout: () => void;
  onAddEvent: (event: Omit<Event, 'id' | 'registeredCount' | 'createdBy'>) => void;
  onUpdateEvent: (event: Event) => void;
  onDeleteEvent: (eventId: string) => void;
}

export const AdminDashboard = ({ 
  user, 
  events, 
  onLogout, 
  onAddEvent, 
  onUpdateEvent, 
  onDeleteEvent 
}: AdminDashboardProps) => {
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [adminSearch, setAdminSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setShowEventForm(true);
  };

  const handleFormSubmit = (eventData: Omit<Event, 'id' | 'registeredCount' | 'createdBy'>) => {
    if (editingEvent) {
      onUpdateEvent({ ...editingEvent, ...eventData });
      toast({
        title: "Event Updated",
        description: `Successfully modified "${eventData.title}".`,
      });
    } else {
      onAddEvent(eventData);
      toast({
        title: "Event Created",
        description: `Successfully published "${eventData.title}".`,
      });
    }
    setShowEventForm(false);
    setEditingEvent(null);
  };

  const handleFormClose = () => {
    setShowEventForm(false);
    setEditingEvent(null);
  };

  const handleExportCSV = () => {
    if (events.length === 0) {
      toast({
        title: "No Data",
        description: "There are no events to export.",
        variant: "destructive"
      });
      return;
    }

    const headers = ["ID", "Title", "Category", "Date", "Time", "Location", "Registered", "Capacity", "Organizer"];
    const rows = events.map(e => [
      `"${e.id}"`,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category}"`,
      `"${e.date}"`,
      `"${e.time}"`,
      `"${e.location.replace(/"/g, '""')}"`,
      e.registeredCount,
      e.maxAttendees,
      `"${e.createdBy}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `events_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Complete! 📊",
      description: "Downloaded CSV report of all registered events.",
    });
  };

  const totalEvents = events.length;
  const totalRegistrations = events.reduce((sum, event) => sum + event.registeredCount, 0);
  const totalCapacity = events.reduce((sum, event) => sum + event.maxAttendees, 0);
  const averageUtilization = totalCapacity > 0 ? Math.round((totalRegistrations / totalCapacity) * 100) : 0;

  const categories = ["All", "Technology", "Cultural", "Sports", "Academic", "Workshop", "Social"];

  const filteredEvents = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(adminSearch.toLowerCase()) ||
                          e.location.toLowerCase().includes(adminSearch.toLowerCase());
    const matchesCat = selectedCategory === "All" || e.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCat;
  });

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      
      {/* Admin Navbar */}
      <header className="glass-nav sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <span className="font-heading font-extrabold text-lg text-slate-900 tracking-tight">
                  Admin Control Suite
                </span>
                <p className="text-xs text-slate-500">Event Operations • {user.name}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setShowEventForm(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-4 py-2 shadow-sm shadow-indigo-500/20"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Publish Event
              </Button>

              <Button
                variant="outline"
                onClick={handleExportCSV}
                className="rounded-xl border-slate-200 text-xs font-semibold px-3 py-2 text-slate-700 hover:bg-slate-100 hidden sm:flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </Button>

              <Button 
                variant="outline" 
                size="sm"
                onClick={onLogout}
                className="rounded-xl border-slate-200 text-xs text-slate-700 hover:text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* KPI Performance Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Events</p>
                <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{totalEvents}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Active across departments</p>
          </Card>

          <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Student RSVPs</p>
                <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">{totalRegistrations}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Confirmed bookings</p>
          </Card>

          <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Seat Utilization</p>
                <h3 className="text-3xl font-extrabold text-indigo-600 mt-1">{averageUtilization}%</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Capacity fill velocity</p>
          </Card>

          <Card className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Capacity</p>
                <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{totalCapacity}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Maximum venue seats</p>
          </Card>
        </div>

        {/* Management Controls */}
        <Card className="rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
          <CardHeader className="p-6 pb-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold text-slate-900">Event Catalog & Registrations</CardTitle>
              <CardDescription className="text-xs text-slate-500 mt-0.5">
                Manage schedules, track capacities, edit info or remove events in real-time.
              </CardDescription>
            </div>

            {/* Admin Search & Category Filter */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Filter events..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  className="pl-9 text-xs rounded-xl border-slate-200 h-9"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-9 text-xs rounded-xl border border-slate-200 bg-white px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {filteredEvents.length === 0 ? (
              <div className="text-center py-16">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800">
                  {events.length === 0 ? "Database is Empty" : "No Events Match Query"}
                </h4>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  {events.length === 0 
                    ? "All dummy events have been removed from the database. Create and publish your first campus event to get started." 
                    : "Try clearing your filters or create a new event."}
                </p>
                <Button 
                  size="sm"
                  onClick={() => setShowEventForm(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Create Event
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEvents.map((event) => {
                  const capacityPct = Math.min(100, Math.round((event.registeredCount / event.maxAttendees) * 100));
                  return (
                    <div 
                      key={event.id}
                      className="p-5 rounded-2xl border border-slate-200/90 hover:border-indigo-300 bg-white hover:bg-slate-50/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2.5">
                          <h4 className="text-base font-bold text-slate-900">{event.title}</h4>
                          <Badge variant="outline" className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 border-indigo-200">
                            {event.category}
                          </Badge>
                          <span className="text-xs text-slate-400">ID #{event.id}</span>
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-1">{event.description}</p>

                        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" /> {new Date(event.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-indigo-500" /> {event.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-500" /> {event.location}
                          </span>
                        </div>
                      </div>

                      {/* Capacity Meter */}
                      <div className="w-full md:w-56 space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold text-slate-700">
                          <span>Capacity</span>
                          <span>{event.registeredCount}/{event.maxAttendees} ({capacityPct}%)</span>
                        </div>
                        <Progress value={capacityPct} className="h-2 rounded-full" />
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditEvent(event)}
                          className="rounded-xl border-slate-200 text-xs font-semibold hover:bg-indigo-50 hover:text-indigo-600 h-9 px-3"
                        >
                          <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete "${event.title}"?`)) {
                              onDeleteEvent(event.id);
                              toast({
                                title: "Event Deleted",
                                description: `Removed "${event.title}".`,
                              });
                            }
                          }}
                          className="rounded-xl border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200 h-9 px-3"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      <EventForm
        isOpen={showEventForm}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        event={editingEvent}
      />
    </div>
  );
};
