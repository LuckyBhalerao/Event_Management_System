import { SystemMetricsData } from "@/types/event";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Calendar, Ticket, CheckCircle2, TrendingUp, BarChart3, Activity } from "lucide-react";

interface SystemMetricsProps {
  metrics: SystemMetricsData | null;
}

export const SystemMetrics = ({ metrics }: SystemMetricsProps) => {
  const totalEvents = metrics?.total_events ?? 0;
  const upcomingEvents = metrics?.upcoming_events ?? 0;
  const confirmedRegistrations = metrics?.confirmed_registrations ?? 0;
  const checkedInCount = metrics?.checked_in_count ?? 0;
  const totalCapacity = metrics?.total_capacity ?? 0;
  const avgOccupancy = metrics?.avg_occupancy_pct ?? 0;
  const categories = metrics?.category_breakdown ?? [];
  const recentRegs = metrics?.recent_registrations ?? [];

  const checkInRate =
    confirmedRegistrations > 0
      ? Math.round((checkedInCount / confirmedRegistrations) * 100)
      : 0;

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Events</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{totalEvents}</div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">{upcomingEvents} upcoming</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Confirmed Passes</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-1">{confirmedRegistrations}</div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Of {totalCapacity} total seats</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <Ticket className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Checked-In</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">{checkedInCount}</div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">{checkInRate}% arrival rate</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Avg Occupancy</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{avgOccupancy}%</div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Across all events</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Category Breakdown & Recent Registration Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Category Breakdown
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">{categories.length} categories</span>
          </div>

          {categories.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No category data available yet.</p>
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => {
                const pct = cat.capacity > 0 ? Math.min(100, Math.round((cat.registrations / cat.capacity) * 100)) : 0;
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {cat.category}{" "}
                        <span className="text-slate-400 font-normal">({cat.event_count} events)</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-600">
                        {cat.registrations}/{cat.capacity} ({pct}%)
                      </span>
                    </div>
                    <Progress value={pct} className="h-1.5 rounded-full" />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Recent Registrations
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">Live SQLite feed</span>
          </div>

          {recentRegs.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No registrations recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1">
              {recentRegs.map((reg) => (
                <div key={reg.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{reg.attendee_name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{reg.event_title}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                      {reg.pass_code}
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        reg.status === "checked_in"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                    >
                      {reg.status === "checked_in" ? "Checked In" : "Confirmed"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
