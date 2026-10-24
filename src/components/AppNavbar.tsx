import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CalendarDays, 
  Plus, 
  Ticket, 
  Users, 
  Calendar, 
  ShieldCheck, 
  UserCheck, 
  User,
  SlidersHorizontal
} from "lucide-react";

interface AppNavbarProps {
  activeTab: 'events' | 'passes' | 'roster';
  onSelectTab: (tab: 'events' | 'passes' | 'roster') => void;
  onOpenCreateEvent: () => void;
  eventCount: number;
  myPassesCount: number;
  totalAttendeesCount: number;
  currentUserName: string;
  onChangeUserName: (name: string) => void;
}

export const AppNavbar = ({
  activeTab,
  onSelectTab,
  onOpenCreateEvent,
  eventCount,
  myPassesCount,
  totalAttendeesCount,
  currentUserName,
  onChangeUserName,
}: AppNavbarProps) => {
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [tempName, setTempName] = useState(currentUserName);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectTab('events')}>
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  EMS
                </span>
                <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Platform
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Event Management System
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 text-xs font-semibold">
            <button
              onClick={() => onSelectTab('events')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg transition-all ${
                activeTab === 'events'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              <span>Events</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'events' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200/80 text-slate-600'
              }`}>
                {eventCount}
              </span>
            </button>

            <button
              onClick={() => onSelectTab('passes')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg transition-all ${
                activeTab === 'passes'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Ticket className="w-3.5 h-3.5 text-emerald-600" />
              <span>My Passes</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'passes' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200/80 text-slate-600'
              }`}>
                {myPassesCount}
              </span>
            </button>

            <button
              onClick={() => onSelectTab('roster')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg transition-all ${
                activeTab === 'roster'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-purple-600" />
              <span className="hidden md:inline">Attendee</span> Roster
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'roster' ? 'bg-purple-100 text-purple-800' : 'bg-slate-200/80 text-slate-600'
              }`}>
                {totalAttendeesCount}
              </span>
            </button>
          </nav>

          {/* Right Action buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* User Profile Chip */}
            <div className="relative hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <User className="w-3.5 h-3.5 text-slate-500" />
              {isEditingUser ? (
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={() => {
                    if (tempName.trim()) onChangeUserName(tempName.trim());
                    setIsEditingUser(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (tempName.trim()) onChangeUserName(tempName.trim());
                      setIsEditingUser(false);
                    }
                  }}
                  autoFocus
                  className="w-24 text-xs font-semibold text-slate-800 bg-white border border-indigo-300 rounded px-1.5 py-0.5 outline-none"
                />
              ) : (
                <span 
                  onClick={() => setIsEditingUser(true)}
                  title="Click to change your display name"
                  className="font-semibold text-slate-800 cursor-pointer hover:underline"
                >
                  {currentUserName}
                </span>
              )}
            </div>

            {/* Create Event Button */}
            <Button
              onClick={onOpenCreateEvent}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-3.5 sm:px-4 py-2 h-9 shadow-sm shadow-indigo-500/20 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </Button>
          </div>

        </div>
      </div>
    </header>
  );
};
