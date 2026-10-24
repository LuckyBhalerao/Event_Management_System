import { Event } from "@/types/event";
import { Calendar, Users, Ticket, TrendingUp, CheckCircle2 } from "lucide-react";

interface SystemMetricsProps {
  events: Event[];
}

export const SystemMetrics = ({ events }: SystemMetricsProps) => {
  const totalEvents = events.length;
  const totalRegistrations = events.reduce((sum, e) => sum + (e.attendees?.length || e.registeredCount || 0), 0);
  const totalCapacity = events.reduce((sum, e) => sum + (e.maxAttendees || 0), 0);
  const openSpots = Math.max(0, totalCapacity - totalRegistrations);
  const fillRate = totalCapacity > 0 ? Math.round((totalRegistrations / totalCapacity) * 100) : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Metric 1 */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Events</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{totalEvents}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Scheduled in system</span>
        </div>
        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
          <Calendar className="w-5 h-5" />
        </div>
      </div>

      {/* Metric 2 */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Confirmed RSVPs</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-1">{totalRegistrations}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Issued digital tickets</span>
        </div>
        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
          <Ticket className="w-5 h-5" />
        </div>
      </div>

      {/* Metric 3 */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Available Spots</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">{openSpots}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Out of {totalCapacity} total seats</span>
        </div>
        <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
          <Users className="w-5 h-5" />
        </div>
      </div>

      {/* Metric 4 */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Capacity Fill Rate</span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{fillRate}%</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Overall seat utilization</span>
        </div>
        <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
          <TrendingUp className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
