import { useState } from "react";
import { UserRole, UserSession, StudentAccount } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Building2,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";

interface AuthPortalProps {
  onLoginSuccess: (session: UserSession) => void;
  registeredStudents: StudentAccount[];
  onRegisterStudent: (newStudent: Omit<StudentAccount, 'id' | 'registeredAt'>) => StudentAccount;
}

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Business & Management",
  "Electrical & Electronics",
  "Mechanical Engineering",
  "Arts & Humanities",
  "Biomedical & Sciences"
];

export const AuthPortal = ({
  onLoginSuccess,
  registeredStudents,
  onRegisterStudent,
}: AuthPortalProps) => {
  const [role, setRole] = useState<UserRole>('student');
  
  // Student auth mode: 'signin' | 'register'
  const [studentMode, setStudentMode] = useState<'signin' | 'register'>('signin');

  // Student Signin inputs
  const [studentIdentifier, setStudentIdentifier] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  
  // Student Registration inputs
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regStudentId, setRegStudentId] = useState("");
  const [regDepartment, setRegDepartment] = useState("Computer Science & Engineering");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  // Admin inputs
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Handle Student Login
  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const term = studentIdentifier.trim().toLowerCase();
    const student = registeredStudents.find(
      s => s.email.toLowerCase() === term || s.studentId.toLowerCase() === term
    );

    if (!student) {
      setErrorMsg("No student account found with this Email or Student ID. Please register an account below.");
      return;
    }

    if (student.password !== studentPassword) {
      setErrorMsg("Incorrect student password. Please try again or use the demo quick-fill.");
      return;
    }

    toast.success(`Welcome back, ${student.name}!`);
    onLoginSuccess({
      role: 'student',
      name: student.name,
      email: student.email,
      studentId: student.studentId,
      department: student.department,
    });
  };

  // Handle Student Registration
  const handleStudentRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!regName.trim() || !regEmail.trim() || !regStudentId.trim() || !regPassword) {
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

    // Check if email or studentId already exists
    const existing = registeredStudents.find(
      s => s.email.toLowerCase() === regEmail.trim().toLowerCase() ||
           s.studentId.toLowerCase() === regStudentId.trim().toLowerCase()
    );

    if (existing) {
      setErrorMsg("An account with this Email or Student ID already exists. Please log in.");
      return;
    }

    // Register new student
    const created = onRegisterStudent({
      name: regName.trim(),
      email: regEmail.trim(),
      studentId: regStudentId.trim(),
      department: regDepartment,
      password: regPassword,
    });

    toast.success(`Account created successfully! Welcome, ${created.name}.`);
    onLoginSuccess({
      role: 'student',
      name: created.name,
      email: created.email,
      studentId: created.studentId,
      department: created.department,
    });
  };

  // Handle Admin Login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const user = adminUsername.trim().toLowerCase();
    const pass = adminPassword.trim();

    // Accept Lucky Bhalerao credentials or standard admin
    const isValidAdmin = 
      (user === "lucky bhalerao" || user === "lucky" || user === "lucky775808@gmail.com" || user === "admin") &&
      (pass === "admin123" || pass === "lucky123" || pass === "admin");

    if (isValidAdmin) {
      toast.success("Welcome, Lucky Bhalerao! Administrator session authenticated.");
      onLoginSuccess({
        role: 'admin',
        name: 'Lucky Bhalerao',
        email: 'lucky775808@gmail.com',
        department: 'Campus Event Operations & Administration',
      });
    } else {
      setErrorMsg("Invalid administrator credentials. Try: Lucky Bhalerao (password: admin123)");
    }
  };

  // Quick Demo Fillers
  const fillDemoStudent = () => {
    setErrorMsg("");
    setStudentMode('signin');
    // If registered students exist, use first; else use default
    if (registeredStudents.length > 0) {
      setStudentIdentifier(registeredStudents[0].email);
      setStudentPassword(registeredStudents[0].password);
    } else {
      setStudentIdentifier("alex.rivera@university.edu");
      setStudentPassword("student123");
    }
  };

  const fillDemoAdmin = () => {
    setErrorMsg("");
    setAdminUsername("Lucky Bhalerao");
    setAdminPassword("admin123");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden text-slate-800">
      
      {/* Background glow effects */}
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
          Campus & Enterprise Event Operations Gateway
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 p-6 sm:p-8">
          
          {/* Role Segmented Selector */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setErrorMsg("");
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                role === 'student'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>Student Portal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRole('admin');
                setErrorMsg("");
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                role === 'admin'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Admin Suite</span>
            </button>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 mb-5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                {errorMsg}
                {role === 'student' && studentMode === 'signin' && errorMsg.includes("register") && (
                  <button
                    onClick={() => {
                      setStudentMode('register');
                      setErrorMsg("");
                    }}
                    className="block mt-1 font-bold text-rose-800 underline hover:text-rose-900"
                  >
                    Click here to register your student account →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STUDENT AUTHENTICATION */}
          {role === 'student' && (
            <div className="space-y-5">
              
              {/* Student Mode Switcher: Sign In vs Register */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-900">
                  {studentMode === 'signin' ? "Student Sign In" : "Register Student Account"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStudentMode(studentMode === 'signin' ? 'register' : 'signin');
                    setErrorMsg("");
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  {studentMode === 'signin' ? "Create Account (Register)" : "Back to Sign In"}
                </button>
              </div>

              {/* Student Sign In Form */}
              {studentMode === 'signin' ? (
                <form onSubmit={handleStudentLogin} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <Label htmlFor="stu-id" className="text-xs font-semibold text-slate-700">
                      Student Email or Student ID #
                    </Label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        id="stu-id"
                        type="text"
                        placeholder="e.g. alex.rivera@university.edu or STU-2025-081"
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
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold h-10 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to Student Portal</span>
                  </Button>

                  {/* Register prompt & Quick Demo */}
                  <div className="pt-2 text-center space-y-3">
                    <p className="text-slate-500 text-[11px]">
                      Account not present?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setStudentMode('register');
                          setErrorMsg("");
                        }}
                        className="text-indigo-600 font-bold hover:underline"
                      >
                        Register student account now
                      </button>
                    </p>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={fillDemoStudent}
                      className="w-full rounded-xl border-slate-200 text-slate-600 text-[11px] h-8 hover:bg-slate-50"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 mr-1.5" />
                      Quick Fill Demo Student
                    </Button>
                  </div>
                </form>
              ) : (
                /* Student Registration Form */
                <form onSubmit={handleStudentRegister} className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <Label htmlFor="reg-name" className="text-xs font-semibold text-slate-700">
                      Full Name *
                    </Label>
                    <Input
                      id="reg-name"
                      type="text"
                      placeholder="e.g. Maya Chen"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                      className="rounded-xl border-slate-200 text-xs h-9"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <Label htmlFor="reg-email" className="text-xs font-semibold text-slate-700">
                        Student Email *
                      </Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="student@univ.edu"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required
                        className="rounded-xl border-slate-200 text-xs h-9"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="reg-sid" className="text-xs font-semibold text-slate-700">
                        Student ID # *
                      </Label>
                      <Input
                        id="reg-sid"
                        type="text"
                        placeholder="STU-2025-092"
                        value={regStudentId}
                        onChange={(e) => setRegStudentId(e.target.value)}
                        required
                        className="rounded-xl border-slate-200 text-xs h-9 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-slate-700">
                      Department / Field of Study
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
                        Create Password *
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
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold h-10 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 mt-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create Account & Continue</span>
                  </Button>

                  <p className="text-center text-slate-500 text-[11px] pt-1">
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setStudentMode('signin');
                        setErrorMsg("");
                      }}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      Sign in here
                    </button>
                  </p>
                </form>
              )}

            </div>
          )}

          {/* ADMINISTRATOR AUTHENTICATION */}
          {role === 'admin' && (
            <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1 text-center">
                <div className="font-bold text-slate-900 text-sm">Lucky Bhalerao</div>
                <p className="text-slate-500 text-[11px]">
                  Lead Administrator • Campus Event Operations
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adm-user" className="text-xs font-semibold text-slate-700">
                  Administrator Username or Email
                </Label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="adm-user"
                    type="text"
                    placeholder="Lucky Bhalerao or lucky775808@gmail.com"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    required
                    className="pl-9 rounded-xl border-slate-200 text-xs h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adm-pass" className="text-xs font-semibold text-slate-700">
                  Admin Password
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
                className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold h-10 shadow-md flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>Sign In as Lead Administrator</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDemoAdmin}
                className="w-full rounded-xl border-slate-200 text-slate-600 text-[11px] h-8 hover:bg-slate-50 mt-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
                Quick Fill Lucky Bhalerao Credentials
              </Button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
