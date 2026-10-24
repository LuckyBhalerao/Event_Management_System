import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldCheck, UserCheck, Eye, EyeOff, Sparkles, KeyRound } from "lucide-react";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (type: 'admin' | 'student', credentials: { username: string; password: string }) => boolean;
  type: 'admin' | 'student';
}

export const LoginModal = ({ isOpen, onClose, onLogin, type: initialType }: LoginModalProps) => {
  const [activeTab, setActiveTab] = useState<'admin' | 'student'>(initialType);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialType);
    setError('');
  }, [initialType, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!username.trim() || !password.trim()) {
      setError('Please provide both username and password.');
      setIsLoading(false);
      return;
    }

    const success = onLogin(activeTab, { username, password });
    
    if (!success) {
      setError(
        activeTab === 'admin' 
          ? 'Invalid administrator credentials. Try demo credentials: admin / admin123' 
          : 'Invalid student credentials. Please verify your details.'
      );
    }
    
    setIsLoading(false);
  };

  const handleFillDemo = (type: 'admin' | 'student') => {
    if (type === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else {
      setUsername('Alex Rivera');
      setPassword('student123');
    }
    setError('');
  };

  const handleClose = () => {
    setUsername('');
    setPassword('');
    setError('');
    setShowPassword(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md p-6 rounded-2xl bg-white border border-slate-200 shadow-2xl">
        <DialogHeader className="text-center pb-2">
          
          {/* Top Brand Icon */}
          <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center gradient-brand shadow-lg shadow-indigo-500/20 text-white">
            {activeTab === 'admin' ? (
              <ShieldCheck className="w-7 h-7" />
            ) : (
              <UserCheck className="w-7 h-7" />
            )}
          </div>

          <DialogTitle className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Event Management Portal
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Sign in to access your role-based dashboard and live features.
          </DialogDescription>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mt-4">
            <button
              type="button"
              onClick={() => {
                setActiveTab('student');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'student'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Student Access
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Portal
            </button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Username Input */}
          <div className="space-y-1.5">
            <Label htmlFor="username" className="text-xs font-semibold text-slate-700">
              {activeTab === 'admin' ? 'Administrator ID' : 'Student Name or Roll Number'}
            </Label>
            <Input
              id="username"
              type="text"
              placeholder={activeTab === 'admin' ? "Enter 'admin'" : "Enter your name (e.g. Alex Rivera)"}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="rounded-xl border-slate-200 focus:ring-2 focus:ring-indigo-500/20 text-sm"
            />
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold text-slate-700">Security Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10 rounded-xl border-slate-200 focus:ring-2 focus:ring-indigo-500/20 text-sm"
              />
              <button
                type="button"
                className="absolute right-0 top-0 h-full px-3 text-slate-400 hover:text-slate-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Error Notice */}
          {error && (
            <Alert variant="destructive" className="py-2.5 rounded-xl text-xs">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* 1-Click Demo Fill Assistant */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 font-medium">
              <KeyRound className="w-3.5 h-3.5 text-indigo-500" />
              <span>Demo Quick-Fill:</span>
            </div>
            <button
              type="button"
              onClick={() => handleFillDemo(activeTab)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 underline"
            >
              {activeTab === 'admin' ? 'admin / admin123' : 'Alex Rivera / demo'}
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1 rounded-xl border-slate-200 text-xs font-semibold py-2.5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold py-2.5 shadow-md shadow-indigo-500/20"
            >
              {isLoading ? 'Verifying...' : `Sign In to ${activeTab === 'admin' ? 'Admin' : 'Student'}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
