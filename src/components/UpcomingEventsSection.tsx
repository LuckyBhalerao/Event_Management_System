import { Event } from "@/pages/Index";
import { EventsDisplay } from "./EventsDisplay";
import { Sparkles } from "lucide-react";

interface UpcomingEventsSectionProps {
  events: Event[];
  onOpenLogin: (type: 'admin' | 'student') => void;
  selectedCategory?: string;
}

export const UpcomingEventsSection = ({ 
  events, 
  onOpenLogin,
  selectedCategory = "All"
}: UpcomingEventsSectionProps) => {
  return (
    <section id="events" className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2 px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-100">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Live Event Directory
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Featured & Upcoming Events
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">
              Explore hands-on workshops, campus hackathons, cultural festivals, and competitive sports. 
              Sign in to secure your entry pass instantly.
            </p>
          </div>
        </div>

        {/* Interactive Event List */}
        <EventsDisplay 
          events={events} 
          showRegisterButton={false} 
          onOpenLoginPrompt={() => onOpenLogin('student')}
          initialCategory={selectedCategory}
        />

      </div>
    </section>
  );
};
