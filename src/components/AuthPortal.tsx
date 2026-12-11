import { useState } from "react";
import { UserSession } from "@/types/event";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CalendarDays,
  ShieldCheck,
  GraduationCap,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface AuthPortalProps {
  onLoginSuccess: (session: UserSession) => void;
}

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Business & Management",
  "Electrical & Electronics",
  "Mechanical Engineering",
  "Arts & Humanities",
  "Biomedical & Sciences",
];

export const AuthPortal = ({ onLoginSuccess }: AuthPortalProps) => {
  const [roleTab, setRoleTab] = useState<"participant" | "admin">("participant");
  const [participantMode, setParticipantMode] = useState<"signin" | "register">("signin");

  // Participant Signin
  const [studentIdentifier, setStudentIdentifier] = useState("");
  const [studentPassword, setStudentPassword] = useState("");

  // Participant Registration
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regStudentId, setRegStudentId] = useState("");
  const [regDepartment, setRegDepartment] = useState("Computer Science & Engineering");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  // Admin Signin
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleParticipantLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const { user } = await api.login(studentIdentifier.trim(), studentPassword);
      toast.success(`Welcome back, ${user.full_name}!`);
      onLoginSuccess(user);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to sign in.";
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleParticipantRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      setErrorMsg("Please fill in all required registration fields.");
      return;
    }
    if (regPassword.length < 4) {
      setErrorMsg("Password should be at least 4 characters long.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg("Passwords do not match. Please re-enter.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { user } = await api.register({
        full_name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        organization: regDepartment,
        student_id: regStudentId.trim() || undefined,
      });
      toast.success(`Account created! Welcome, ${user.full_name}.`);
      onLoginSuccess(user);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Registration failed.";
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const { user } = await api.login(adminEmail.trim(), adminPassword);
      if (user.role !== "admin") {
        setErrorMsg("This account does not have administrator privileges.");
        return;
      }
      toast.success(`Welcome, ${user.full_name}! Administrator session authenticated.`);
      onLoginSuccess(user);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Invalid administrator credentials.";
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoParticipant = () => {
    setErrorMsg("");
    setParticipantMode("signin");
    setStudentIdentifier("alex.rivera@university.edu");
    setStudentPassword("Student@2026");
  };

  const fillDemoAdmin = () => {
    setErrorMsg("");
    setAdminEmail("lucky775808@gmail.com");
    setAdminPassword("Admin@2026");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden text-slate-800">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10 mb-8">
        <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center text-white mx-auto shadow-xl shadow-indigo-500/25 mb-4">
          <CalendarDays className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Event Management System
        </h1>
        <p className="text-xs sm:text-sm text-indigo-200/80 mt-1.5 font-medium">
          SQLite-Backed Campus & Enterprise Event Operations
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setRoleTab("participant");
                setErrorMsg("");
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                roleTab === "participant"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>Participant Portal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRoleTab("admin");
                setErrorMsg("");
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                roleTab === "admin"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Admin Suite</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 mb-5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">{errorMsg}</div>
            </div>
          )}

          {roleTab === "participant" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-900">
                  {participantMode === "signin" ? "Participant Sign In" : "Create Participant Account"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setParticipantMode(participantMode === "signin" ? "register" : "signin");
                    setErrorMsg("");
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  {participantMode === "signin" ? "Create Account (Register)" : "Back to Sign In"}
                </button>
              </div>

              {participantMode === "signin" ? (
                <form onSubmit={handleParticipantLogin} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <Label htmlFor="stu-id" className="text-xs font-semibold text-slate-700">
                      Email or Student ID #
                    </Label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="stu-id"
                        type="text"
                        placeholder="alex.rivera@university.edu or STU-2026-081"
                        value={studentIdentifier}
                        onChange={(e) => setStudentIdentifier(e.target.value)}
                        required
                        className="pl-9 rounded-xl border-slate-200 text-xs h-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stu-pass" className="text-xs font-semibold text-slate-700">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="stu-pass"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password"
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        required
                        className="pl-9 pr-9 rounded-xl border-slate-200 text-xs h-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold h-10 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                    <span>{isSubmitting ? "Signing In..." : "Sign In to Participant Portal"}</span>
                  </Button>

                  <div className="pt-2 text-center space-y-3">
                    <p className="text-slate-500 text-[11px]">
                      New here?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setParticipantMode("register");
                          setErrorMsg("");
                        }}
                        className="text-indigo-600 font-bold hover:underline"
                      >
                        Register a participant account
                      </button>
                    </p>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={fillDemoParticipant}
                      className="w-full rounded-xl border-slate-200 text-slate-600 text-[11px] h-8 hover:bg-slate-50"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 mr-1.5" />
                      Fill Seeded Participant Credentials
                    </Button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleParticipantRegister} className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <Label htmlFor="reg-name" className="text-xs font-semibold text-slate-700">
                      Full Name *
                    </Label>
                    <Input
                      id="reg-name"
                      type="text"
                      placeholder="e.g. Jordan Patel"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                      className="rounded-xl border-slate-200 text-xs h-9"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <Label htmlFor="reg-email" className="text-xs font-semibold text-slate-700">
                        Email Address *
                      </Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="name@university.edu"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required
                        className="rounded-xl border-slate-200 text-xs h-9"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="reg-sid" className="text-xs font-semibold text-slate-700">
                        Student / Member ID
                      </Label>
                      <Input
                        id="reg-sid"
                        type="text"
                        placeholder="STU-2026-104"
                        value={regStudentId}
                        onChange={(e) => setRegStudentId(e.target.value)}
                        className="rounded-xl border-slate-200 text-xs h-9 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-slate-700">
                      Organization / Department
                    </Label>
                    <Select value={regDepartment} onValueChange={setRegDepartment}>
                      <SelectTrigger className="rounded-xl border-slate-200 text-xs h-9">
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {DEPARTMENTS.map((dept) => (
                          <SelectItem key={dept} value={dept} className="text-xs">
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <Label htmlFor="reg-pass" className="text-xs font-semibold text-slate-700">
                        Password *
                      </Label>
                      <Input
                        id="reg-pass"
                        type="password"
                        placeholder="Min 4 characters"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
                        className="rounded-xl border-slate-200 text-xs h-9"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="reg-cpass" className="text-xs font-semibold text-slate-700">
                        Confirm Password *
                      </Label>
                      <Input
                        id="reg-cpass"
                        type="password"
                        placeholder="Repeat password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        required
                        className="rounded-xl border-slate-200 text-xs h-9"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold h-10 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 mt-2"
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                    <span>{isSubmitting ? "Creating Account..." : "Create Account & Continue"}</span>
                  </Button>
                </form>
              )}
            </div>
          )}

          {roleTab === "admin" && (
            <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1 text-center">
                <div className="font-bold text-slate-900 text-sm">Organizer & Admin Suite</div>
                <p className="text-slate-500 text-[11px]">
                  Authenticated access to event publishing, rosters, and live metrics
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adm-user" className="text-xs font-semibold text-slate-700">
                  Administrator Email
                </Label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="adm-user"
                    type="email"
                    placeholder="lucky775808@gmail.com"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    required
                    className="pl-9 rounded-xl border-slate-200 text-xs h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adm-pass" className="text-xs font-semibold text-slate-700">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="adm-pass"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter admin password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    required
                    className="pl-9 pr-9 rounded-xl border-slate-200 text-xs h-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold h-10 shadow-md flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-indigo-400" />}
                <span>{isSubmitting ? "Authenticating..." : "Sign In as Administrator"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDemoAdmin}
                className="w-full rounded-xl border-slate-200 text-slate-600 text-[11px] h-8 hover:bg-slate-50 mt-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
                Fill Seeded Admin Credentials
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
