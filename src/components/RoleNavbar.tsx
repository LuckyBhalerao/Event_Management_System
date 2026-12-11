import { useState } from "react";
import { UserSession } from "@/types/event";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CalendarDays,
  ShieldCheck,
  GraduationCap,
  Plus,
  LogOut,
  Database,
} from "lucide-react";
import { toast } from "sonner";

interface RoleNavbarProps {
  userProfile: UserSession;
  onUpdateProfile: (profile: UserSession) => void;
  onOpenCreateEvent: () => void;
  onLogout: () => void;
  eventCount: number;
}

export const RoleNavbar = ({
  userProfile,
  onUpdateProfile,
  onOpenCreateEvent,
  onLogout,
  eventCount,
}: RoleNavbarProps) => {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [fullName, setFullName] = useState(userProfile.full_name);
  const [organization, setOrganization] = useState(userProfile.organization || "");
  const [studentId, setStudentId] = useState(userProfile.student_id || "");
  const [isSaving, setIsSaving] = useState(false);

  const isAdmin = userProfile.role === "admin";

  const openModal = () => {
    setFullName(userProfile.full_name);
    setOrganization(userProfile.organization || "");
    setStudentId(userProfile.student_id || "");
    setIsProfileModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { user } = await api.updateProfile({
        full_name: fullName.trim(),
        organization: organization.trim() || undefined,
        student_id: studentId.trim() || undefined,
      });
      onUpdateProfile(user);
      setIsProfileModalOpen(false);
      toast.success("Profile updated in SQLite.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white shadow-md shadow-indigo-500/20 flex-shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  EMS
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Database className="w-3 h-3" />
                  SQLite Live • {eventCount} Events
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Event Management System
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
            {isAdmin ? (
              <>
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>Administrator Suite</span>
              </>
            ) : (
              <>
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                <span>Participant Portal</span>
              </>
            )}
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {isAdmin && (
              <Button
                onClick={onOpenCreateEvent}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-3 sm:px-4 h-9 shadow-sm shadow-indigo-500/20 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Create Event</span>
              </Button>
            )}

            <button
              onClick={openModal}
              title="Edit Profile"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[11px]">
                {userProfile.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden md:block">
                <div className="font-semibold text-slate-900 text-xs leading-none">{userProfile.full_name}</div>
                <div className="text-[10px] text-slate-500 leading-none mt-0.5">
                  {isAdmin ? "Administrator" : userProfile.student_id || "Participant"}
                </div>
              </div>
            </button>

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

      <Dialog open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen}>
        <DialogContent className="sm:max-w-md p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Account Profile
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Update your persisted account details in SQLite.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProfile} className="space-y-3.5 pt-2 text-xs">
            <div className="space-y-1">
              <Label htmlFor="prof-name" className="text-xs font-semibold text-slate-700">Full Name</Label>
              <Input
                id="prof-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="rounded-xl border-slate-200 text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="prof-email" className="text-xs font-semibold text-slate-700">Email Address</Label>
              <Input
                id="prof-email"
                type="email"
                value={userProfile.email}
                disabled
                className="rounded-xl border-slate-200 text-xs h-9 bg-slate-50 text-slate-500"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="prof-org" className="text-xs font-semibold text-slate-700">Organization / Department</Label>
              <Input
                id="prof-org"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Computer Science & Engineering"
                className="rounded-xl border-slate-200 text-xs h-9"
              />
            </div>

            {!isAdmin && (
              <div className="space-y-1">
                <Label htmlFor="prof-sid" className="text-xs font-semibold text-slate-700">Student / Member ID</Label>
                <Input
                  id="prof-sid"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. STU-2026-081"
                  className="rounded-xl border-slate-200 text-xs h-9 font-mono"
                />
              </div>
            )}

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
                disabled={isSaving}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-4 h-9"
              >
                {isSaving ? "Saving..." : "Save Profile"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </header>
  );
};
