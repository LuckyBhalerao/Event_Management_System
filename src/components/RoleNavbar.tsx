import { useState } from "react";
import { UserRole, UserProfile } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  CalendarDays, 
  ShieldCheck, 
  GraduationCap, 
  User, 
  Plus, 
  SlidersHorizontal,
  Mail,
  Building2,
  Check,
  LogOut
} from "lucide-react";
import { toast } from "sonner";

interface RoleNavbarProps {
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenCreateEvent: () => void;
  onLogout: () => void;
  eventCount: number;
}

export const RoleNavbar = ({
  currentRole,
  onSelectRole,
  userProfile,
  onUpdateProfile,
  onOpenCreateEvent,
  onLogout,
  eventCount,
}: RoleNavbarProps) => {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState(userProfile);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profileForm);
    setIsProfileModalOpen(false);
    toast.success("Profile credentials updated.");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white shadow-md shadow-indigo-500/20 flex-shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  EMS
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  Campus v2.5
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Event Management System
              </p>
            </div>
          </div>

          {/* Role Segmented Switcher */}
          <div className="flex items-center p-1 bg-slate-100/90 rounded-2xl border border-slate-200">
            <button
              onClick={() => {
                onSelectRole('student');
                toast.info("Switched to Student Portal view.");
              }}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                currentRole === 'student'
                  ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>Student Portal</span>
            </button>

            <button
              onClick={() => {
                onSelectRole('admin');
                toast.info("Switched to Administrator Suite.");
              }}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                currentRole === 'admin'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Admin Suite</span>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Admin Quick Action */}
            {currentRole === 'admin' && (
              <Button
                onClick={onOpenCreateEvent}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-3 sm:px-4 h-9 shadow-sm shadow-indigo-500/20 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Create Event</span>
              </Button>
            )}

            {/* Profile Pill */}
            <button
              onClick={() => {
                setProfileForm(userProfile);
                setIsProfileModalOpen(true);
              }}
              title="Edit Profile"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[11px]">
                {userProfile.name.charAt(0)}
              </div>
              <div className="text-left hidden md:block">
                <div className="font-semibold text-slate-900 text-xs leading-none">{userProfile.name}</div>
                <div className="text-[10px] text-slate-500 leading-none mt-0.5">
                  {currentRole === 'admin' ? "Administrator" : (userProfile.studentId || "Student")}
                </div>
              </div>
            </button>

            {/* Sign Out Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              title="Sign Out"
              className="rounded-xl border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 h-9 px-2.5 sm:px-3 text-xs"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>

        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
        <DialogContent className="sm:max-w-md p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">
              User Profile & Role Credentials
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Customize your active profile information across portals.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProfile} className="space-y-3.5 pt-2 text-xs">
            <div className="space-y-1">
              <Label htmlFor="prof-name" className="text-xs font-semibold text-slate-700">Display Name</Label>
              <Input
                id="prof-name"
                value={profileForm.name}
                onChange={(e) => setProfileForm(p => ({ ...p, name: e.target.value }))}
                required
                className="rounded-xl border-slate-200 text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="prof-email" className="text-xs font-semibold text-slate-700">Email Address</Label>
              <Input
                id="prof-email"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm(p => ({ ...p, email: e.target.value }))}
                required
                className="rounded-xl border-slate-200 text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="prof-sid" className="text-xs font-semibold text-slate-700">Student ID #</Label>
              <Input
                id="prof-sid"
                value={profileForm.studentId || ""}
                onChange={(e) => setProfileForm(p => ({ ...p, studentId: e.target.value }))}
                placeholder="e.g. STU-2025-081"
                className="rounded-xl border-slate-200 text-xs h-9 font-mono"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsProfileModalOpen(false)}
                className="rounded-xl text-xs h-9"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-4 h-9"
              >
                Save Profile
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </header>
  );
};
