import { useState, useEffect } from "react";
import { Event, Attendee, UserRole, UserProfile, UserSession, StudentAccount } from "@/types/event";
import { RoleNavbar } from "@/components/RoleNavbar";
import { StudentPortal } from "@/components/StudentPortal";
import { AdminPortal } from "@/components/AdminPortal";
import { AuthPortal } from "@/components/AuthPortal";
import { EventEditorDialog } from "@/components/EventEditorDialog";
import { RsvpDialog } from "@/components/RsvpDialog";
import { EventRosterModal } from "@/components/EventRosterModal";
import { toast } from "sonner";

const STORAGE_KEY_EVENTS = "ems_database_events";
const STORAGE_KEY_MY_PASSES = "ems_database_my_passes";
const STORAGE_KEY_STUDENTS = "ems_registered_students";
const STORAGE_KEY_SESSION = "ems_user_session";
const STORAGE_KEY_ADMIN_PROFILE = "ems_admin_profile";

const Index = () => {
  // Persistent Registered Student Accounts in database
  const [registeredStudents, setRegisteredStudents] = useState<StudentAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STUDENTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: "std-1",
        name: "Alex Rivera",
        email: "alex.rivera@university.edu",
        studentId: "STU-2025-081",
        department: "Computer Science & Engineering",
        password: "student123",
        registeredAt: new Date().toISOString(),
      }
    ];
  });

  // Active Authenticated Session (requires Login first)
  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
  });

  // Admin Profile (Lucky Bhalerao)
  const [adminProfile, setAdminProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ADMIN_PROFILE);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      role: 'admin',
      name: 'Lucky Bhalerao',
      email: 'lucky775808@gmail.com',
      department: 'Campus Event Operations & Administration'
    };
  });

  // Real events array (starts clean, persists to localStorage)
  const [events, setEvents] = useState<Event[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EVENTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load events from storage", e);
    }
    return [];
  });

  // User claimed passes
  const [myAttendees, setMyAttendees] = useState<Attendee[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MY_PASSES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load passes from storage", e);
    }
    return [];
  });

  // Dialog states
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const [isRsvpOpen, setIsRsvpOpen] = useState(false);
  const [rsvpEvent, setRsvpEvent] = useState<Event | null>(null);

  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [rosterEvent, setRosterEvent] = useState<Event | null>(null);

  // Sync state to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));
    } catch (e) {
      console.error(e);
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MY_PASSES, JSON.stringify(myAttendees));
    } catch (e) {
      console.error(e);
    }
  }, [myAttendees]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(registeredStudents));
    } catch (e) {
      console.error(e);
    }
  }, [registeredStudents]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEY_SESSION);
      }
    } catch (e) {
      console.error(e);
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ADMIN_PROFILE, JSON.stringify(adminProfile));
    } catch (e) {
      console.error(e);
    }
  }, [adminProfile]);

  // Handle new student registration
  const handleRegisterStudent = (newStudentData: Omit<StudentAccount, 'id' | 'registeredAt'>) => {
    const newStudent: StudentAccount = {
      id: Date.now().toString(),
      ...newStudentData,
      registeredAt: new Date().toISOString(),
    };
    setRegisteredStudents(prev => [...prev, newStudent]);
    return newStudent;
  };

  const handleLoginSuccess = (userSession: UserSession) => {
    setSession(userSession);
  };

  const handleLogout = () => {
    setSession(null);
    toast.info("Signed out. Please log in to continue.");
  };

  const handleRoleSwitch = (newRole: UserRole) => {
    if (newRole === session?.role) return;
    
    if (newRole === 'admin') {
      // Switching to Admin Suite: log into admin session
      setSession({
        role: 'admin',
        name: adminProfile.name,
        email: adminProfile.email,
        department: adminProfile.department,
      });
      toast.info("Switched to Administrator Suite.");
    } else {
      // Switching to Student: if registered students exist, use active or prompt
      if (registeredStudents.length > 0) {
        const student = registeredStudents[0];
        setSession({
          role: 'student',
          name: student.name,
          email: student.email,
          studentId: student.studentId,
          department: student.department,
        });
        toast.info(`Switched to Student Portal (${student.name}).`);
      } else {
        setSession(null);
      }
    }
  };

  // --- Handlers ---
  const handleOpenCreateEvent = () => {
    setEditingEvent(null);
    setIsEditorOpen(true);
  };

  const handleOpenEditEvent = (event: Event) => {
    setEditingEvent(event);
    setIsEditorOpen(true);
  };

  const handleSaveEvent = (data: {
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    maxAttendees: number;
    category: string;
    createdBy: string;
  }) => {
    if (editingEvent) {
      setEvents(prev => prev.map(e => {
        if (e.id === editingEvent.id) {
          return {
            ...e,
            ...data,
          };
        }
        return e;
      }));
      toast.success(`Event "${data.title}" updated successfully.`);
    } else {
      const newEvent: Event = {
        id: Date.now().toString(),
        ...data,
        registeredCount: 0,
        attendees: [],
        status: 'open',
      };
      setEvents(prev => [newEvent, ...prev]);
      toast.success(`Event "${data.title}" published to catalog.`);
    }
  };

  const handleDeleteEvent = (eventId: string) => {
    const toDelete = events.find(e => e.id === eventId);
    setEvents(prev => prev.filter(e => e.id !== eventId));
    setMyAttendees(prev => prev.filter(a => a.eventId !== eventId));
    toast.success(`Event "${toDelete?.title || 'Event'}" removed.`);
  };

  const handleToggleEventStatus = (eventId: string) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        const nextStatus = e.status === 'closed' ? 'open' : 'closed';
        toast.info(`Event registrations ${nextStatus === 'closed' ? 'closed' : 'reopened'}.`);
        return { ...e, status: nextStatus };
      }
      return e;
    }));
  };

  const handleOpenRsvp = (event: Event) => {
    setRsvpEvent(event);
    setIsRsvpOpen(true);
  };

  const handleConfirmRsvp = (eventId: string, attendeeData: { name: string; email: string; studentId?: string }) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    const currentCount = event.attendees?.length || 0;
    if (currentCount >= event.maxAttendees || event.status === 'closed') {
      toast.error("This event is full or registration is closed.");
      return;
    }

    const ticketCode = `EMS-${Math.floor(1000 + Math.random() * 9000)}`;
    const newAttendee: Attendee = {
      id: Date.now().toString(),
      eventId: event.id,
      eventTitle: event.title,
      name: attendeeData.name,
      email: attendeeData.email,
      studentId: attendeeData.studentId || session?.studentId,
      ticketCode,
      registeredAt: new Date().toISOString(),
      checkedIn: false,
    };

    // Update event
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        const attendees = e.attendees || [];
        return {
          ...e,
          registeredCount: attendees.length + 1,
          attendees: [...attendees, newAttendee],
        };
      }
      return e;
    }));

    // Add to student's tickets
    setMyAttendees(prev => [...prev, newAttendee]);

    toast.success(`Pass Confirmed! Ticket Reference: ${ticketCode}`);
  };

  const handleCancelPass = (eventId: string, attendeeId: string) => {
    // Remove from student passes
    setMyAttendees(prev => prev.filter(a => a.id !== attendeeId));

    // Release seat in event roster
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        const updated = (e.attendees || []).filter(a => a.id !== attendeeId);
        return {
          ...e,
          registeredCount: updated.length,
          attendees: updated,
        };
      }
      return e;
    }));
  };

  const handleOpenRoster = (event: Event) => {
    const current = events.find(e => e.id === event.id) || event;
    setRosterEvent(current);
    setIsRosterOpen(true);
  };

  const handleToggleCheckIn = (eventId: string, attendeeId: string) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        const updated = (e.attendees || []).map(a => {
          if (a.id === attendeeId) {
            const nextChecked = !a.checkedIn;
            toast.info(`${a.name} marked as ${nextChecked ? 'Checked In' : 'Pending Entry'}.`);
            return { ...a, checkedIn: nextChecked };
          }
          return a;
        });
        return { ...e, attendees: updated };
      }
      return e;
    }));

    setMyAttendees(prev => prev.map(a => {
      if (a.id === attendeeId) {
        return { ...a, checkedIn: !a.checkedIn };
      }
      return a;
    }));
  };

  const handleRemoveAttendee = (eventId: string, attendeeId: string) => {
    handleCancelPass(eventId, attendeeId);
  };

  // Sync modal event if updated
  useEffect(() => {
    if (rosterEvent) {
      const updated = events.find(e => e.id === rosterEvent.id);
      if (updated) setRosterEvent(updated);
    }
  }, [events]);

  // If no active session, render the Authentication Portal
  if (!session) {
    return (
      <AuthPortal
        onLoginSuccess={handleLoginSuccess}
        registeredStudents={registeredStudents}
        onRegisterStudent={handleRegisterStudent}
      />
    );
  }

  // Filter student passes for this authenticated student
  const studentPasses = session.role === 'student'
    ? myAttendees.filter(a => 
        (session.email && a.email.toLowerCase() === session.email.toLowerCase()) ||
        (session.studentId && a.studentId && a.studentId.toLowerCase() === session.studentId.toLowerCase())
      )
    : myAttendees;

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col font-sans">
      
      {/* Top Navbar with Role Switcher & Sign Out */}
      <RoleNavbar
        currentRole={session.role}
        onSelectRole={handleRoleSwitch}
        userProfile={session}
        onUpdateProfile={(updated) => setSession({ ...session, ...updated })}
        onOpenCreateEvent={handleOpenCreateEvent}
        onLogout={handleLogout}
        eventCount={events.length}
      />

      {/* Main Workspace based on Authenticated Role */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {session.role === 'student' ? (
          <StudentPortal
            events={events}
            myAttendees={studentPasses}
            studentProfile={session}
            onOpenRsvp={handleOpenRsvp}
            onCancelPass={handleCancelPass}
          />
        ) : (
          <AdminPortal
            events={events}
            adminProfile={adminProfile}
            onOpenCreateEvent={handleOpenCreateEvent}
            onEditEvent={handleOpenEditEvent}
            onDeleteEvent={handleDeleteEvent}
            onToggleEventStatus={handleToggleEventStatus}
            onOpenEventRoster={handleOpenRoster}
            onToggleCheckIn={handleToggleCheckIn}
            onRemoveAttendee={handleRemoveAttendee}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium text-slate-600">
            Event Management System (EMS) • Campus Authentication & Role Isolation
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Signed in as {session.name} ({session.role === 'admin' ? "Administrator" : "Student"})</span>
            <span>•</span>
            <button onClick={handleLogout} className="text-rose-600 hover:underline font-semibold">
              Sign Out
            </button>
          </div>
        </div>
      </footer>

      {/* Shared Modals */}
      <EventEditorDialog
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSubmit={handleSaveEvent}
        event={editingEvent}
        currentUser={adminProfile.name}
      />

      <RsvpDialog
        isOpen={isRsvpOpen}
        onClose={() => setIsRsvpOpen(false)}
        event={rsvpEvent}
        defaultName={session.name}
        defaultEmail={session.email}
        defaultStudentId={session.studentId}
        onConfirm={handleConfirmRsvp}
      />

      <EventRosterModal
        isOpen={isRosterOpen}
        onClose={() => setIsRosterOpen(false)}
        event={rosterEvent}
        onToggleCheckIn={handleToggleCheckIn}
        onRemoveAttendee={handleRemoveAttendee}
      />

    </div>
  );
};

export default Index;
