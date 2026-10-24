# 🌟 Event Management System (EMS)

An enterprise-ready, modern **Event Management System** engineered for university campuses, corporate workshops, and student organizations. Built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Shadcn UI**.

---

## 🚀 Key Highlights & Features

- **⚡ Real-Time RSVP & Seat Tracking**: Live capacity progress bars and automatic ticket confirmation prevent venue overbooking.
- **🛡️ Role-Based Access Control**:
  - **Student Portal**: Discover campus events, filter by categories, secure 1-click verified digital passes, and manage registrations.
  - **Administrator Suite**: Create, edit, and delete events, track seat utilization metrics, and export data.
- **🔍 Multi-Facet Event Directory**: Instant live keyword search, status filtering (Open Spots, Upcoming), and category filtering (Technology, Cultural, Sports, Academic, Workshop, Social).
- **📊 Executive Analytics & CSV Export**: Admins can instantly analyze RSVPs, venue fill rates, and download comprehensive event reports in CSV format.
- **🎨 Modern Glassmorphic Design**: Clean typography (Plus Jakarta Sans & Inter), subtle gradients, glowing ambient effects, and responsive mobile-first layouts.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| **Build Tooling** | [Vite 5](https://vitejs.dev/) with SWC compiler |
| **Styling & Design** | [Tailwind CSS](https://tailwindcss.com/) + Custom Glassmorphism System |
| **UI Components** | [Radix UI](https://www.radix-ui.com/) & [Shadcn UI](https://ui.shadcn.com/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **State & Notifications** | React Hooks + Sonner / Shadcn Toast |

---

## 🔑 Quick Demo Credentials

| Role | Username | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` | Full dashboard, create/edit/delete events, CSV report export |
| **Student** | `Alex Rivera` (or any name) | `student123` | Register for sessions, view & cancel digital passes |

> *Tip: The sign-in modal features 1-click **Demo Quick-Fill** buttons for immediate testing.*

---

## 📦 Getting Started & Local Setup

### Prerequisites
- Node.js (version 18 or later)
- npm or bun

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/event-management-system.git
cd event-management-system
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start development server
```bash
npm run dev
```

The application will run locally at `http://localhost:8080/`.

### 4. Build for Production
```bash
npm run build
```

---

## 📂 Project Architecture

```
event-management-system/
├── public/                 # Static assets & icons
├── src/
│   ├── components/         # Modular application components
│   │   ├── ui/             # Radix & Shadcn UI building blocks
│   │   ├── Header.tsx      # Brand navbar & navigation
│   │   ├── HeroSection.tsx # Landing hero with live metrics & quick chips
│   │   ├── EventsDisplay.tsx # Search, filter bar, & capacity cards
│   │   ├── UpcomingEventsSection.tsx # Public events directory
│   │   ├── FeaturesSection.tsx # 6-pillar high-tech capability showcase
│   │   ├── HowItWorksSection.tsx # 3-step workflow diagram
│   │   ├── StudentDashboard.tsx # Student pass manager & registered schedule
│   │   ├── AdminDashboard.tsx   # Admin metrics, CSV export, & event table
│   │   ├── EventForm.tsx        # Event creation & editing dialog
│   │   ├── LoginModal.tsx       # Dual-role authentication modal
│   │   └── Footer.tsx           # Footer & repository links
│   ├── hooks/              # Custom React utility hooks
│   ├── pages/
│   │   ├── Index.tsx       # Central application state & routing
│   │   └── NotFound.tsx    # 404 error page
│   ├── index.css           # Global design system & theme variables
│   └── main.tsx            # React application root
├── index.html              # HTML entry point with meta tags & Google fonts
├── package.json            # Project manifest & dependencies
├── tailwind.config.ts      # Tailwind CSS design system tokens
└── vite.config.ts          # Vite build configuration
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). Feel free to fork, customize, and deploy for your institution or portfolio!
