import { useState, useEffect } from "react";
import { supabase, isConfigured } from "./supabase";
import {
  GraduationCap, Users, Calendar, Bell, Search, ChevronRight,
  BarChart2, Settings, LogOut, Menu, X, Mail, Phone, MapPin,
  Linkedin, Twitter, Github, Globe, Edit, Plus, Filter,
  CheckCircle, Clock, Star, TrendingUp, Award, BookOpen,
  Briefcase, Home, FileText, Info, MessageSquare, ChevronDown,
  Building, UserCheck, Layers, ArrowRight, Send, Eye, Trash2,
  Download, AlertCircle, User, Lock, RefreshCw
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts";
import ExploreMoreEventsButton from "./components/ExploreMoreEventsButton";
import JobsPortal from "./components/jobs/JobsPortal";
import PostJobForm from "./components/jobs/PostJobForm";
import EmployerDashboard from "./components/jobs/EmployerDashboard";
import AdminJobDashboard from "./components/jobs/AdminJobDashboard";

type Page =
  | "landing" | "login" | "register"
  | "student-dashboard" | "alumni-dashboard" | "admin-dashboard"
  | "directory" | "profile" | "events" | "create-event"
  | "jobs" | "post-job" | "employer-dashboard" | "admin-job-dashboard"
  | "about" | "contact" | "404";

type Role = "guest" | "student" | "alumni" | "admin";

// ─── Data ────────────────────────────────────────────────────────────────────

const STATS = [
  { label: "Alumni Registered", value: "12,847", icon: GraduationCap, color: "#2563EB", bg: "#EFF6FF" },
  { label: "Events Hosted", value: "856", icon: Calendar, color: "#F59E0B", bg: "#FFFBEB" },
  { label: "Partner Companies", value: "2,310", icon: Briefcase, color: "#22C55E", bg: "#F0FDF4" },
  { label: "Countries Reached", value: "47", icon: Globe, color: "#A855F7", bg: "#FAF5FF" },
];

const FEATURES = [
  { icon: Users, title: "Centralized Alumni Directory", desc: "Browse and connect with alumni across all batches and departments in one unified, searchable directory.", color: "#2563EB" },
  { icon: Calendar, title: "Event Management", desc: "Organize reunions, webinars, and networking events with seamless RSVP and announcement tools.", color: "#F59E0B" },
  { icon: TrendingUp, title: "Career Network", desc: "Access job postings, mentorship opportunities, and professional connections from your alumni network.", color: "#22C55E" },
  { icon: Award, title: "Alumni Recognition", desc: "Celebrate achievements and spotlight distinguished alumni through curated profiles and awards.", color: "#A855F7" },
  { icon: BookOpen, title: "Knowledge Hub", desc: "Share research papers, industry insights, and resources across the alumni community.", color: "#F97316" },
  { icon: MessageSquare, title: "Engagement Platform", desc: "Keep alumni engaged with announcements, polls, and community discussions.", color: "#EF4444" },
];

const TESTIMONIALS = [
  {
    name: "Dr. Priya Sharma", batch: "2008", dept: "Computer Science", role: "CTO at TechNova",
    text: "AlumniConnect helped me reconnect with batchmates I hadn't spoken to in years. The networking opportunities here led directly to two key hires for my startup.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&auto=format",
    rating: 5
  },
  {
    name: "Arjun Mehta", batch: "2015", dept: "Mechanical Engineering", role: "Senior Engineer at Boeing",
    text: "The events section is fantastic. I attended three virtual sessions and found a mentor who guided my career transition into aerospace. Highly recommend.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&auto=format",
    rating: 5
  },
  {
    name: "Nisha Kapoor", batch: "2012", dept: "MBA", role: "Founder, GreenLeaf Ventures",
    text: "As a founder, having access to the alumni network was invaluable. I found my co-founder through the directory and raised our seed round through alumni connections.",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&auto=format",
    rating: 5
  },
];

const ALUMNI_LIST = [
  { id: 1, name: "Rahul Verma", batch: "2010", dept: "Computer Science", company: "Google", role: "Staff Engineer", location: "San Francisco", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&auto=format", skills: ["React", "Go", "ML"], connected: false },
  { id: 2, name: "Anika Singh", batch: "2014", dept: "Electronics", company: "Samsung R&D", role: "Principal Researcher", location: "Seoul", avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=80&h=80&fit=crop&auto=format", skills: ["VLSI", "IoT", "Python"], connected: true },
  { id: 3, name: "Kiran Nair", batch: "2011", dept: "MBA", company: "McKinsey & Co.", role: "Associate Partner", location: "Mumbai", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&auto=format", skills: ["Strategy", "Finance", "Operations"], connected: false },
  { id: 4, name: "Sunita Reddy", batch: "2016", dept: "Biotech", company: "Biocon", role: "Research Scientist", location: "Bengaluru", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&auto=format", skills: ["Genomics", "R", "Lab Research"], connected: true },
  { id: 5, name: "Devesh Joshi", batch: "2009", dept: "Civil Engineering", company: "L&T Infrastructure", role: "Project Director", location: "Delhi", avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop&auto=format", skills: ["Project Mgmt", "AutoCAD", "BIM"], connected: false },
  { id: 6, name: "Meera Pillai", batch: "2013", dept: "Computer Science", company: "Microsoft", role: "PM II", location: "Seattle", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&auto=format", skills: ["Product", "Azure", "Agile"], connected: true },
];

const EVENTS = [
  { id: 1, title: "Annual Alumni Reunion 2025", date: "2025-03-15", time: "10:00 AM", venue: "Main Campus Auditorium", type: "In-Person", category: "Reunion", desc: "Celebrate another year with batchmates from all graduation years. Evening dinner and awards ceremony included.", attendees: 342, capacity: 500, registered: false, image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=300&fit=crop&auto=format" },
  { id: 2, title: "Tech Talk: AI in Healthcare", date: "2025-02-08", time: "3:00 PM", venue: "Virtual (Zoom)", type: "Virtual", category: "Webinar", desc: "Join Dr. Priya Sharma for an in-depth exploration of machine learning applications reshaping diagnostics.", attendees: 89, capacity: 200, registered: true, image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&h=300&fit=crop&auto=format" },
  { id: 3, title: "Startup Pitch Night", date: "2025-02-22", time: "5:00 PM", venue: "Innovation Hub, Block C", type: "In-Person", category: "Networking", desc: "Ten alumni-founded startups pitch to a panel of investors. Networking cocktail hour follows.", attendees: 156, capacity: 200, registered: false, image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&h=300&fit=crop&auto=format" },
  { id: 4, title: "Career Mentorship Program Launch", date: "2025-03-01", time: "2:00 PM", venue: "Virtual (Teams)", type: "Virtual", category: "Mentorship", desc: "Kick off the 2025 mentorship cycle. Alumni mentors and student mentees are matched across 12 disciplines.", attendees: 210, capacity: 300, registered: true, image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=300&fit=crop&auto=format" },
];

const ANNOUNCEMENTS = [
  { id: 1, title: "Alumni Excellence Award 2025 — Nominations Open", date: "Jan 20, 2025", type: "Award", urgent: true },
  { id: 2, title: "New Job Portal Integration Now Live", date: "Jan 18, 2025", type: "Platform", urgent: false },
  { id: 3, title: "Chapter Launch: AlumniConnect Singapore", date: "Jan 14, 2025", type: "Community", urgent: false },
  { id: 4, title: "Scholarship Fund: Application Window Open", date: "Jan 10, 2025", type: "Scholarship", urgent: true },
];

const CHART_MONTHLY = [
  { month: "Aug", alumni: 210, events: 4 }, { month: "Sep", alumni: 340, events: 6 },
  { month: "Oct", alumni: 290, events: 5 }, { month: "Nov", alumni: 480, events: 8 },
  { month: "Dec", alumni: 320, events: 3 }, { month: "Jan", alumni: 580, events: 9 },
];

const CHART_DEPT = [
  { name: "CS", value: 32 }, { name: "EE", value: 18 }, { name: "MBA", value: 22 },
  { name: "Civil", value: 12 }, { name: "Bio", value: 9 }, { name: "Others", value: 7 },
];

const PIE_COLORS = ["#2563EB", "#F59E0B", "#22C55E", "#A855F7", "#F97316", "#64748B"];

const ADMIN_USERS = [
  { name: "Rahul Verma", email: "rahul@alumni.edu", role: "Alumni", dept: "CS", batch: "2010", status: "Active" },
  { name: "Priya Sharma", email: "priya@alumni.edu", role: "Alumni", dept: "CS", batch: "2008", status: "Active" },
  { name: "Arjun Mehta", email: "arjun@alumni.edu", role: "Alumni", dept: "Mech", batch: "2015", status: "Active" },
  { name: "Sneha Patel", email: "sneha@student.edu", role: "Student", dept: "EE", batch: "2025", status: "Active" },
  { name: "Dev Kumar", email: "dev@student.edu", role: "Student", dept: "MBA", batch: "2026", status: "Inactive" },
];

// ─── Shared Components ────────────────────────────────────────────────────────

function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(" ");
}

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

function Btn({ variant = "primary", size = "md", children, className, ...props }: BtnProps) {
  const base = "inline-flex items-center gap-2 font-semibold rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-5 py-2.5 text-sm", lg: "px-7 py-3.5 text-base" };
  const variants = {
    primary: "bg-[#2563EB] text-white hover:bg-[#1D4ED8] focus:ring-[#2563EB] shadow-sm hover:shadow-md",
    secondary: "bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] focus:ring-[#2563EB]",
    outline: "border-2 border-[#2563EB] text-[#2563EB] hover:bg-[#EFF6FF] focus:ring-[#2563EB]",
    ghost: "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] focus:ring-[#2563EB]",
    danger: "bg-[#EF4444] text-white hover:bg-[#DC2626] focus:ring-[#EF4444]",
    accent: "bg-[#F59E0B] text-white hover:bg-[#D97706] focus:ring-[#F59E0B] shadow-sm hover:shadow-md",
  };
  return (
    <button className={cn(base, sizes[size], variants[variant], className)} {...props}>
      {children}
    </button>
  );
}

function Badge({ label, color = "blue" }: { label: string; color?: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-100 text-blue-700", amber: "bg-amber-100 text-amber-700",
    green: "bg-green-100 text-green-700", purple: "bg-purple-100 text-purple-700",
    red: "bg-red-100 text-red-700", gray: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold", colors[color] || colors.blue)}>
      {label}
    </span>
  );
}

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

function Card({ children, className, ...props }: CardProps) {
  return (
    <div className={cn("bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200", className)} {...props}>
      {children}
    </div>
  );
}

function InputField({ label, icon: Icon, type = "text", placeholder, ...props }: {
  label: string; icon?: React.ComponentType<{ size?: number; className?: string }>;
  type?: string; placeholder?: string; [key: string]: unknown;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        {Icon && <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />}
        <input
          type={type}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400",
            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200",
            "py-2.5 text-sm",
            Icon ? "pl-10 pr-4" : "px-4"
          )}
          {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, bg, change }: {
  label: string; value: string; icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  color: string; bg: string; change?: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-800">{value}</p>
          {change && <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1"><TrendingUp size={12} />{change} this month</p>}
        </div>
        <div className="p-3 rounded-xl" style={{ backgroundColor: bg }}>
          <Icon size={22} style={{ color }} />
        </div>
      </div>
    </Card>
  );
}

// ─── Navbar (Public) ──────────────────────────────────────────────────────────

function Navbar({ navigate, role }: { navigate: (p: Page) => void; role: Role }) {
  const [open, setOpen] = useState(false);
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => navigate("landing")} className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center shadow-sm">
              <GraduationCap size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg text-slate-800">Alumni<span className="text-[#2563EB]">Connect</span></span>
          </button>

          <div className="hidden md:flex items-center gap-1">
            {[["landing", "Home"], ["directory", "Directory"], ["events", "Events"], ["about", "About"], ["contact", "Contact"]].map(([page, label]) => (
              <button key={page} onClick={() => navigate(page as Page)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-[#2563EB] hover:bg-blue-50 rounded-xl transition-all duration-150 cursor-pointer">
                {label}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {role === "guest" ? (
              <>
                <Btn variant="ghost" size="sm" onClick={() => navigate("login")}>Log In</Btn>
                <Btn size="sm" onClick={() => navigate("register")}>Get Started</Btn>
              </>
            ) : (
              <Btn size="sm" onClick={() => navigate(role === "admin" ? "admin-dashboard" : role === "alumni" ? "alumni-dashboard" : "student-dashboard")}>
                Dashboard
              </Btn>
            )}
          </div>

          <button className="md:hidden p-2 rounded-xl hover:bg-slate-100" onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pb-4 pt-2 space-y-1">
          {[["landing", "Home"], ["directory", "Directory"], ["events", "Events"], ["about", "About"], ["contact", "Contact"]].map(([page, label]) => (
            <button key={page} onClick={() => { navigate(page as Page); setOpen(false); }}
              className="block w-full text-left px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl">
              {label}
            </button>
          ))}
          <div className="flex gap-2 pt-2">
            <Btn variant="outline" size="sm" className="flex-1 justify-center" onClick={() => navigate("login")}>Log In</Btn>
            <Btn size="sm" className="flex-1 justify-center" onClick={() => navigate("register")}>Get Started</Btn>
          </div>
        </div>
      )}
    </nav>
  );
}

// ─── Sidebar (Dashboard) ──────────────────────────────────────────────────────

function Sidebar({ navigate, current, role, onLogout, currentUser }: {
  navigate: (p: Page) => void; current: Page; role: Role; onLogout: () => void; currentUser?: any;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { icon: React.ComponentType<{ size?: number }>; label: string; page: Page }[] = role === "admin"
    ? [
      { icon: BarChart2, label: "Dashboard", page: "admin-dashboard" },
      { icon: Users, label: "Alumni Directory", page: "directory" },
      { icon: Calendar, label: "Events", page: "events" },
      { icon: Plus, label: "Create Event", page: "create-event" },
      { icon: Briefcase, label: "Job Portal", page: "jobs" as Page },
      { icon: BarChart2, label: "Job Console", page: "admin-job-dashboard" as Page },
      { icon: User, label: "Profile", page: "profile" },
    ]
    : role === "alumni"
    ? [
      { icon: Home, label: "Dashboard", page: "alumni-dashboard" },
      { icon: Users, label: "Directory", page: "directory" },
      { icon: Calendar, label: "Events", page: "events" },
      { icon: Briefcase, label: "Job Portal", page: "jobs" as Page },
      { icon: Building, label: "Employer Console", page: "employer-dashboard" as Page },
      { icon: User, label: "My Profile", page: "profile" },
    ]
    : [
      { icon: Home, label: "Dashboard", page: "student-dashboard" },
      { icon: Users, label: "Alumni", page: "directory" },
      { icon: Calendar, label: "Events", page: "events" },
      { icon: Briefcase, label: "Jobs & Internships", page: "jobs" as Page },
      { icon: User, label: "My Profile", page: "profile" },
    ];

  const fullName = currentUser ? `${currentUser.first_name || ""} ${currentUser.last_name || ""}`.trim() : (role === "admin" ? "Admin User" : role === "alumni" ? "Arjun Mehta" : "Student User");
  const avatarUrl = currentUser?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&auto=format";

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0F172A]">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center flex-shrink-0">
          <GraduationCap size={18} className="text-white" />
        </div>
        {!collapsed && <span className="font-bold text-white text-base">Alumni<span className="text-[#60A5FA]">Connect</span></span>}
      </div>

      {!collapsed && (
        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
            <img src={avatarUrl} alt="User" className="w-9 h-9 rounded-full object-cover bg-white" />
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-semibold truncate">{fullName}</p>
              <p className="text-slate-400 text-xs capitalize">{role}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, page }) => (
          <button key={page} onClick={() => { navigate(page); setMobileOpen(false); }}
            className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer",
              current === page
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-slate-400 hover:bg-white/5 hover:text-white")}>
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        <button onClick={() => navigate("landing")}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-all cursor-pointer">
          <Globe size={18} />
          {!collapsed && <span>Public Site</span>}
        </button>
        <button onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all cursor-pointer">
          <LogOut size={18} />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-[#0F172A] text-white rounded-xl flex items-center justify-center shadow-lg">
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="w-64 flex-shrink-0 h-full"><SidebarContent /></div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Desktop sidebar */}
      <div className={cn("hidden lg:flex flex-col h-screen flex-shrink-0 transition-all duration-300", collapsed ? "w-16" : "w-60")}>
        <SidebarContent />
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute bottom-20 -right-3 bg-white border border-slate-200 rounded-full w-6 h-6 flex items-center justify-center shadow-sm text-slate-400 hover:text-slate-600 cursor-pointer hidden lg:flex">
          <ChevronDown size={12} className={cn("transition-transform duration-200", collapsed ? "rotate-90" : "-rotate-90")} />
        </button>
      </div>
    </>
  );
}

// ─── Dashboard Layout ─────────────────────────────────────────────────────────

function DashboardLayout({ children, navigate, current, role, onLogout, currentUser }: {
  children: React.ReactNode; navigate: (p: Page) => void; current: Page; role: Role; onLogout: () => void; currentUser?: any;
}) {
  const avatarUrl = currentUser?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&auto=format";
  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative">
      <Sidebar navigate={navigate} current={current} role={role} onLogout={onLogout} currentUser={currentUser} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div className="lg:hidden w-8" />
          <div className="hidden lg:flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input placeholder="Search anything…" className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer">
              <Bell size={18} className="text-slate-500" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <img src={avatarUrl}
              alt="Avatar" className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-100 cursor-pointer bg-white" onClick={() => navigate("profile")} />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}

// ─── Public Layout ────────────────────────────────────────────────────────────

function PublicLayout({ children, navigate, role, onViewOwnProfile }: { children: React.ReactNode; navigate: (p: Page) => void; role: Role; onViewOwnProfile?: () => void }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar navigate={navigate} role={role} />
      <div className="pt-16">{children}</div>
      <Footer navigate={navigate} />
    </div>
  );
}

function Footer({ navigate }: { navigate: (p: Page) => void }) {
  return (
    <footer className="bg-[#0F172A] text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center">
                <GraduationCap size={18} className="text-white" />
              </div>
              <span className="font-bold text-xl text-white">Alumni<span className="text-[#60A5FA]">Connect</span></span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              Bridging the gap between students, alumni, and institutions through meaningful connections and shared opportunities.
            </p>
            <div className="flex gap-3 mt-5">
              {[Twitter, Linkedin, Github, Globe].map((Icon, i) => (
                <button key={i} className="w-9 h-9 bg-white/5 hover:bg-[#2563EB] rounded-xl flex items-center justify-center transition-colors cursor-pointer">
                  <Icon size={16} className="text-slate-400 hover:text-white" />
                </button>
              ))}
            </div>
          </div>
          {[
            { heading: "Platform", links: [["Landing", "landing"], ["Directory", "directory"], ["Events", "events"], ["About", "about"]] },
            { heading: "Account", links: [["Login", "login"], ["Register", "register"], ["Contact", "contact"]] },
          ].map(({ heading, links }) => (
            <div key={heading}>
              <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">{heading}</h4>
              <ul className="space-y-2">
                {links.map(([label, page]) => (
                  <li key={page}>
                    <button onClick={() => navigate(page as Page)}
                      className="text-sm text-slate-400 hover:text-white transition-colors cursor-pointer">{label}</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-slate-500 text-sm">© 2025 AlumniConnect. All rights reserved.</p>
          <p className="text-slate-500 text-sm">Built with ❤ for the alumni community</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────

function LandingPage({ navigate }: { navigate: (p: Page) => void }) {
  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#0F172A] via-[#1E3A5F] to-[#2563EB] overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 bg-blue-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-amber-400 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold px-4 py-2 rounded-full mb-6">
                <Star size={12} className="text-amber-400" /> Trusted by 12,847 Alumni Worldwide
              </span>
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight mb-6">
                Reconnect. <span className="text-[#F59E0B]">Grow.</span><br />Give Back.
              </h1>
              <p className="text-slate-300 text-lg leading-relaxed mb-8 max-w-lg">
                AlumniConnect is the central hub for your institution's alumni ecosystem — from directory and events to mentorship and career opportunities.
              </p>
              <div className="flex flex-wrap gap-4">
                <Btn size="lg" onClick={() => navigate("register")}>
                  Join the Network <ArrowRight size={18} />
                </Btn>
                <Btn variant="outline" size="lg" className="border-white/30 text-white hover:bg-white/10" onClick={() => navigate("directory")}>
                  Browse Alumni
                </Btn>
              </div>
            </div>
            <div className="hidden lg:grid grid-cols-2 gap-4">
              <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=340&h=280&fit=crop&auto=format" alt="Campus" className="rounded-2xl object-cover w-full h-52 shadow-xl" />
              <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=340&h=180&fit=crop&auto=format" alt="Collaboration" className="rounded-2xl object-cover w-full h-36 shadow-xl mt-8" />
              <img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=340&h=180&fit=crop&auto=format" alt="Event" className="rounded-2xl object-cover w-full h-36 shadow-xl -mt-4" />
              <img src="https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=340&h=280&fit=crop&auto=format" alt="Networking" className="rounded-2xl object-cover w-full h-52 -mt-12 shadow-xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-5 shadow-lg border border-slate-100">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: s.bg }}>
                <s.icon size={20} style={{ color: s.color }} />
              </div>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              <p className="text-sm text-slate-500 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <Badge label="Platform Features" color="blue" />
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mt-4 mb-4">Everything Your Alumni Network Needs</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">A comprehensive suite of tools to keep your alumni community engaged, connected, and thriving.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-6 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200" style={{ backgroundColor: `${f.color}15` }}>
                <f.icon size={24} style={{ color: f.color }} />
              </div>
              <h3 className="font-bold text-slate-800 mb-2 text-base">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gradient-to-b from-[#EFF6FF] to-[#F8FAFC] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <Badge label="Testimonials" color="blue" />
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 mt-4 mb-4">What Our Alumni Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <Card key={t.name} className="p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={14} className="fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{t.name}</p>
                    <p className="text-slate-500 text-xs">{t.role} · Batch {t.batch}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#2563EB] py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">Ready to Reconnect with Your Alumni Network?</h2>
          <p className="text-blue-200 mb-8 text-lg">Join thousands of graduates already building meaningful connections.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Btn variant="accent" size="lg" onClick={() => navigate("register")}>Create Free Account <ArrowRight size={18} /></Btn>
            <Btn size="lg" className="bg-white text-[#2563EB] hover:bg-blue-50" onClick={() => navigate("login")}>Sign In</Btn>
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────

function LoginPage({ navigate, onLogin }: { navigate: (p: Page) => void; onLogin: (r: Role) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role>("alumni");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Sign in via Supabase Auth
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        throw new Error(authError.message);
      }

      // 2. Fetch the corresponding record from public.users table to verify role
      const { data: dbUser, error: dbError } = await supabase
        .from("users")
        .select("*")
        .eq("email", email.toLowerCase())
        .maybeSingle();

      if (dbError || !dbUser) {
        throw new Error("Could not find matching user profile in database.");
      }

      const userRole = dbUser.role.toLowerCase() as Role;
      onLogin(userRole);
      navigate(userRole === "admin" ? "admin-dashboard" : userRole === "alumni" ? "alumni-dashboard" : "student-dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Please enter your email address to reset password.");
      return;
    }
    setError("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      alert("Password reset email sent!");
    } catch (err: any) {
      setError(err.message || "Failed to send reset email.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-[#0F172A] via-[#1E3A5F] to-[#2563EB] flex-col justify-between p-12">
        <button onClick={() => navigate("landing")} className="flex items-center gap-2.5 cursor-pointer">
          <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="font-bold text-white text-lg">Alumni<span className="text-[#93C5FD]">Connect</span></span>
        </button>
        <div>
          <h2 className="text-4xl font-bold text-white mb-4 leading-tight">Your alumni<br />community awaits.</h2>
          <p className="text-blue-200 text-lg mb-8">Connect, collaborate, and grow with thousands of graduates.</p>
          <div className="grid grid-cols-2 gap-4">
            {STATS.slice(0, 4).map((s) => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-4">
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-blue-200 text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-blue-300 text-sm">© 2025 AlumniConnect</p>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg text-slate-800">Alumni<span className="text-[#2563EB]">Connect</span></span>
          </div>

          <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome back</h1>
          <p className="text-slate-500 mb-8">Sign in to your account to continue.</p>

          <div className="flex gap-2 bg-slate-100 p-1 rounded-xl mb-6">
            {(["student", "alumni", "admin"] as Role[]).map((r) => (
              <button key={r} onClick={() => setSelectedRole(r)}
                className={cn("flex-1 py-2 text-sm font-semibold rounded-lg capitalize transition-all cursor-pointer",
                  selectedRole === r ? "bg-white text-[#2563EB] shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                {r}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
            <InputField label="Email Address" icon={Mail} type="email" placeholder="you@example.com" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} />
            <InputField label="Password" icon={Lock} type="password" placeholder="Enter your password" value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-slate-600">Remember me</span>
              </label>
              <button type="button" onClick={handleForgotPassword} className="text-sm text-[#2563EB] font-semibold hover:underline cursor-pointer">
                Forgot password?
              </button>
            </div>

            <Btn className="w-full justify-center mt-2" size="lg" type="submit" disabled={loading}>
              {loading ? "Signing In..." : <>Sign In <ArrowRight size={18} /></>}
            </Btn>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            Don&apos;t have an account?{" "}
            <button onClick={() => navigate("register")} className="text-[#2563EB] font-semibold hover:underline cursor-pointer">
              Create one
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Register Page ────────────────────────────────────────────────────────────

function RegisterPage({ navigate, onLogin }: { navigate: (p: Page) => void; onLogin: (r: Role) => void }) {
  const [role, setRole] = useState<"student" | "alumni">("student");
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [batch, setBatch] = useState("");
  const [department, setDepartment] = useState("");
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Sign up user via Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) {
        throw new Error(authError.message);
      }

      const authUser = authData.user;
      if (!authUser) {
        throw new Error("Registration failed.");
      }

      // 2. Split full name
      const nameParts = fullName.trim().split(" ");
      const first_name = nameParts[0] || "User";
      const last_name = nameParts.slice(1).join(" ") || "";

      // 3. Insert user into public.users table
      const upperRole = role.toUpperCase();
      const is_verified = (role === "student"); // Students auto-verified, alumni pending admin approval

      const { data: dbUser, error: dbError } = await supabase
        .from("users")
        .insert({
          email: email.toLowerCase(),
          password_hash: "supabase_auth_managed", // Dummy hash
          role: upperRole,
          first_name,
          last_name,
          is_verified
        })
        .select("*")
        .single();

      if (dbError) {
        throw new Error("Failed to create database profile: " + dbError.message);
      }

      // 4. Create alumni profile if user is alumni
      if (role === "alumni") {
        const { error: profileError } = await supabase
          .from("alumni_profiles")
          .insert({
            user_id: dbUser.id,
            batch_year: parseInt(batch, 10) || new Date().getFullYear(),
            department: department || "General",
            current_company: "",
            job_title: "",
            skills: [],
            linkedin_url: "",
            github_url: "",
            is_mentoring_available: false
          });

        if (profileError) {
          throw new Error("Failed to create alumni profile: " + profileError.message);
        }
      }

      // 5. Success redirect
      onLogin(role);
      navigate(role === "alumni" ? "alumni-dashboard" : "student-dashboard");
    } catch (err: any) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <button onClick={() => navigate("landing")} className="flex items-center gap-2 mb-8 cursor-pointer">
          <div className="w-9 h-9 bg-[#2563EB] rounded-xl flex items-center justify-center">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg text-slate-800">Alumni<span className="text-[#2563EB]">Connect</span></span>
        </button>

        <Card className="p-8">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              {[1, 2].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                    step >= s ? "bg-[#2563EB] text-white" : "bg-slate-100 text-slate-400")}>
                    {step > s ? <CheckCircle size={16} /> : s}
                  </div>
                  {s < 2 && <div className={cn("h-0.5 w-16 transition-colors", step > s ? "bg-[#2563EB]" : "bg-slate-100")} />}
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-500">{step === 1 ? "Basic information" : "Account details"}</p>
          </div>

          <h1 className="text-2xl font-bold text-slate-800 mb-1">Create your account</h1>
          <p className="text-slate-500 text-sm mb-6">Join the AlumniConnect community today.</p>

          <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2); } : handleRegister} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            {step === 1 ? (
              <>
                <InputField label="Full Name" icon={User} placeholder="Arjun Mehta" value={fullName} onChange={(e: any) => setFullName(e.target.value)} required />
                <InputField label="Email Address" icon={Mail} type="email" placeholder="arjun@example.com" value={email} onChange={(e: any) => setEmail(e.target.value)} required />
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">I am a…</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(["student", "alumni"] as const).map((r) => (
                      <button key={r} type="button" onClick={() => setRole(r)}
                        className={cn("flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all cursor-pointer",
                          role === r ? "border-[#2563EB] bg-[#EFF6FF]" : "border-slate-200 hover:border-slate-300")}>
                        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center",
                          role === r ? "bg-[#2563EB] text-white" : "bg-slate-100 text-slate-500")}>
                          {r === "student" ? <BookOpen size={16} /> : <GraduationCap size={16} />}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-sm capitalize">{r}</p>
                          <p className="text-xs text-slate-500">{r === "student" ? "Currently studying" : "Graduate"}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <InputField label="Password" icon={Lock} type="password" placeholder="Create a strong password" value={password} onChange={(e: any) => setPassword(e.target.value)} required />
                <InputField label="Confirm Password" icon={Lock} type="password" placeholder="Confirm your password" value={confirmPassword} onChange={(e: any) => setConfirmPassword(e.target.value)} required />
                {role === "alumni" && (
                  <>
                    <InputField label="Graduation Year" icon={Calendar} placeholder="2018" value={batch} onChange={(e: any) => setBatch(e.target.value)} required />
                    <InputField label="Department" icon={BookOpen} placeholder="Computer Science" value={department} onChange={(e: any) => setDepartment(e.target.value)} required />
                  </>
                )}
                {role === "student" && (
                  <InputField label="Roll Number / Student ID" icon={FileText} placeholder="CS2021001" value={studentId} onChange={(e: any) => setStudentId(e.target.value)} required />
                )}
              </>
            )}

            <Btn className="w-full justify-center" size="lg" type="submit" disabled={loading}>
              {loading ? "Registering..." : (step === 1 ? "Continue" : "Create Account")} <ArrowRight size={18} />
            </Btn>
          </form>

          <p className="text-center text-slate-500 text-sm mt-5">
            Already have an account?{" "}
            <button onClick={() => navigate("login")} className="text-[#2563EB] font-semibold hover:underline cursor-pointer">
              Sign in
            </button>
          </p>
        </Card>
      </div>
    </div>
  );
}

// ─── Student Dashboard ────────────────────────────────────────────────────────

function StudentDashboard({ navigate, currentUser }: { navigate: (p: Page) => void; currentUser?: any }) {
  const [events, setEvents] = useState<any[]>([]);
  const [alumni, setAlumni] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ connected: 12, events: 4, mentors: 1, views: 89 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch events
        const { data: eventData } = await supabase
          .from("events")
          .select("*, users(first_name, last_name)")
          .order("event_date", { ascending: true })
          .limit(2);

        // Fetch featured alumni (mentors)
        const { data: alumniData } = await supabase
          .from("alumni_profiles")
          .select("*, users(*)")
          .eq("is_mentoring_available", true)
          .limit(3);

        if (eventData) setEvents(eventData);
        if (alumniData) setAlumni(alumniData);

        // Fetch stats if user is logged in
        if (currentUser) {
          const { count: rsvpCount } = await supabase
            .from("event_rsvps")
            .select("*", { count: "exact", head: true })
            .eq("user_id", currentUser.id);

          setStats((prev) => ({
            ...prev,
            events: rsvpCount || 0
          }));
        }
      } catch (err) {
        console.error("Error loading student dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  const firstName = currentUser?.first_name || "Student";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Good morning, {firstName}! 👋</h1>
          <p className="text-slate-500 mt-1">Here&apos;s what&apos;s happening in your alumni network today.</p>
        </div>
        <Btn size="sm" onClick={() => navigate("directory")}>
          <Search size={16} /> Find Alumni
        </Btn>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Alumni Connected", value: stats.connected.toString(), icon: Users, color: "#2563EB", bg: "#EFF6FF", change: "+3" },
          { label: "Events Attended", value: stats.events.toString(), icon: Calendar, color: "#F59E0B", bg: "#FFFBEB", change: "+1" },
          { label: "Mentors Found", value: stats.mentors.toString(), icon: Star, color: "#22C55E", bg: "#F0FDF4", change: "New!" },
          { label: "Profile Views", value: stats.views.toString(), icon: Eye, color: "#A855F7", bg: "#FAF5FF", change: "+12" },
        ].map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {loading ? (
        <div className="text-center py-10">
          <RefreshCw className="animate-spin h-6 w-6 text-[#2563EB] mx-auto" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-800 text-lg">Upcoming Events</h2>
              <button onClick={() => navigate("events")} className="text-sm text-[#2563EB] font-semibold hover:underline cursor-pointer">View all</button>
            </div>
            {events.length === 0 ? (
              <p className="text-slate-400 text-sm italic">No upcoming events listed</p>
            ) : (
              events.map((e) => (
                <Card key={e.id} className="p-4 flex gap-4">
                  <img src={e.cover_image_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=300&fit=crop&auto=format"} alt={e.title} className="w-20 h-16 rounded-xl object-cover flex-shrink-0 bg-slate-100" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-800 text-sm leading-snug truncate">{e.title}</h3>
                      <Badge label={e.location === "Virtual" ? "Virtual" : "In-Person"} color={e.location === "Virtual" ? "purple" : "green"} />
                    </div>
                    <p className="text-slate-500 text-xs mt-1 flex items-center gap-1"><Calendar size={11} /> {new Date(e.event_date).toLocaleDateString()}</p>
                    <div className="flex items-center justify-end mt-2">
                      <Btn size="sm" onClick={() => navigate("events")}>
                        View Details
                      </Btn>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 text-lg">Featured Alumni</h2>
              <button onClick={() => navigate("directory")} className="text-sm text-[#2563EB] font-semibold hover:underline cursor-pointer">See all</button>
            </div>
            <div className="space-y-3">
              {alumni.length === 0 ? (
                <p className="text-slate-400 text-sm italic">No mentors listed yet</p>
              ) : (
                alumni.map((a) => {
                  const fullName = `${a.users?.first_name || ""} ${a.users?.last_name || ""}`.trim();
                  return (
                    <Card key={a.id} className="p-4 flex items-center gap-3 hover:shadow-md cursor-pointer" onClick={() => navigate("directory")}>
                      <img src={a.users?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&auto=format"} alt={fullName} className="w-10 h-10 rounded-full object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 text-sm truncate">{fullName}</p>
                        <p className="text-slate-500 text-xs truncate">{a.job_title || "Graduate"} {a.current_company ? `@ ${a.current_company}` : ""}</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 flex-shrink-0" />
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="font-bold text-slate-800 text-lg mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: "Browse Alumni", icon: Users, color: "#2563EB", bg: "#EFF6FF", page: "directory" as Page },
            { label: "Find Events", icon: Calendar, color: "#F59E0B", bg: "#FFFBEB", page: "events" as Page },
            { label: "Edit Profile", icon: Edit, color: "#22C55E", bg: "#F0FDF4", page: "profile" as Page },
            { label: "Get Mentorship", icon: Star, color: "#A855F7", bg: "#FAF5FF", page: "directory" as Page },
          ].map(({ label, icon: Icon, color, bg, page }) => (
            <button key={label} onClick={() => navigate(page)}
              className="flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform" style={{ backgroundColor: bg }}>
                <Icon size={22} style={{ color }} />
              </div>
              <p className="font-semibold text-slate-700 text-sm text-center">{label}</p>
            </button>
          ))}
          <ExploreMoreEventsButton variant="quick-action-card" />
        </div>
      </div>
    </div>
  );
}

// ─── Alumni Dashboard ─────────────────────────────────────────────────────────

function AlumniDashboard({ navigate, currentUser }: { navigate: (p: Page) => void; currentUser?: any }) {
  const [profile, setProfile] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlumniData = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        const { data: profileData } = await supabase
          .from("alumni_profiles")
          .select("*, users(*)")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (profileData) {
          setProfile(profileData);
        }

        const { data: eventData } = await supabase
          .from("events")
          .select("*")
          .order("event_date", { ascending: true })
          .limit(2);

        if (eventData) {
          setEvents(eventData);
        }
      } catch (err) {
        console.error("Error loading alumni dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAlumniData();
  }, [currentUser]);

  const fullName = currentUser ? `${currentUser.first_name || ""} ${currentUser.last_name || ""}`.trim() : "Alumnus";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-4">
          <img src={currentUser?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&auto=format"} alt="Profile" className="w-16 h-16 rounded-2xl object-cover shadow-sm bg-white" />
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{fullName}</h1>
            <p className="text-slate-500">{profile?.job_title || "Graduate"} {profile?.current_company ? `at ${profile.current_company}` : ""}</p>
            <div className="flex gap-2 mt-1">
              <Badge label={profile?.department || "Alumni"} color="blue" />
              <Badge label={`Batch ${profile?.batch_year || ""}`} color="green" />
            </div>
          </div>
        </div>
        <Btn variant="outline" size="sm" onClick={() => navigate("profile")}><Edit size={15} /> Edit Profile</Btn>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Profile Completeness", value: "95%", icon: UserCheck, color: "#22C55E", bg: "#F0FDF4", change: "+5%" },
          { label: "Connections", value: "48", icon: Users, color: "#2563EB", bg: "#EFF6FF", change: "+2" },
          { label: "Events Registered", value: "3", icon: Calendar, color: "#F59E0B", bg: "#FFFBEB" },
          { label: "Mentoring Offered", value: profile?.is_mentoring_available ? "Yes" : "No", icon: Star, color: "#A855F7", bg: "#FAF5FF" },
        ].map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {loading ? (
        <div className="text-center py-10">
          <RefreshCw className="animate-spin h-6 w-6 text-[#2563EB] mx-auto" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h2 className="font-bold text-slate-800 text-base mb-4">Career Information</h2>
              <div className="space-y-3">
                {[
                  { icon: Briefcase, label: "Current Role", value: profile?.job_title || "Not Specified" },
                  { icon: Building, label: "Current Company", value: profile?.current_company || "Not Specified" },
                  { icon: GraduationCap, label: "Graduation Year", value: profile?.batch_year || "Not Specified" },
                  { icon: Star, label: "Mentoring Available", value: profile?.is_mentoring_available ? "Yes" : "No" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon size={16} className="text-slate-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">{label}</p>
                      <p className="text-sm font-semibold text-slate-700">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-800 text-base">Upcoming Events</h2>
                <button onClick={() => navigate("events")} className="text-sm text-[#2563EB] font-semibold hover:underline cursor-pointer">View all</button>
              </div>
              <div className="space-y-3">
                {events.length === 0 ? (
                  <p className="text-slate-400 text-sm italic">No upcoming events</p>
                ) : (
                  events.map((e) => (
                    <div key={e.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center flex-shrink-0">
                        <Calendar size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 text-sm truncate">{e.title}</p>
                        <p className="text-slate-500 text-xs">{new Date(e.event_date).toLocaleDateString()} · {e.location}</p>
                      </div>
                      <Badge label="Open" color="blue" />
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="p-6">
              <h2 className="font-bold text-slate-800 text-base mb-4">Quick Actions</h2>
              <div className="space-y-2">
                {[
                  { label: "Update Profile", icon: Edit, page: "profile" as Page },
                  { label: "Browse Directory", icon: Users, page: "directory" as Page },
                  { label: "Register for Event", icon: Calendar, page: "events" as Page },
                ].map(({ label, icon: Icon, page }) => (
                  <button key={label} onClick={() => navigate(page)}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-blue-50 hover:text-[#2563EB] rounded-xl text-sm font-medium text-slate-600 transition-all cursor-pointer">
                    <Icon size={16} />{label}<ChevronRight size={14} className="ml-auto" />
                  </button>
                ))}
                <ExploreMoreEventsButton variant="quick-action-list" />
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────

function AdminDashboard({ navigate }: { navigate: (p: Page) => void }) {
  const [alumniCount, setAlumniCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [eventsCount, setEventsCount] = useState(0);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch alumni count
      const { count: alumniC } = await supabase
        .from("users")
        .select("*", { count: "exact", head: true })
        .eq("role", "ALUMNI");

      // 2. Fetch student count
      const { count: studentC } = await supabase
        .from("users")
        .select("*", { count: "exact", head: true })
        .eq("role", "STUDENT");

      // 3. Fetch events count
      const { count: eventsC } = await supabase
        .from("events")
        .select("*", { count: "exact", head: true });

      // 4. Fetch recent users (join with alumni_profiles if exists)
      const { data: usersData } = await supabase
        .from("users")
        .select("*, alumni_profiles(department, batch_year)")
        .order("created_at", { ascending: false })
        .limit(5);

      if (alumniC !== null) setAlumniCount(alumniC);
      if (studentC !== null) setStudentCount(studentC);
      if (eventsC !== null) setEventsCount(eventsC);
      if (usersData) setRecentUsers(usersData);
    } catch (err) {
      console.error("Error loading admin dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this user? All profile and authentication records will be permanently removed.")) return;
    try {
      const { error } = await supabase
        .from("users")
        .delete()
        .eq("id", userId);

      if (error) throw error;
      setRecentUsers((prev) => prev.filter((u) => u.id !== userId));
      alert("User deleted successfully!");
    } catch (err: any) {
      alert("Failed to delete user: " + err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
          <p className="text-slate-500">Platform overview & live analytics</p>
        </div>
        <Btn size="sm" onClick={() => navigate("create-event")}>
          <Plus size={16} /> New Event
        </Btn>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Alumni", value: alumniCount.toString(), icon: GraduationCap, color: "#2563EB", bg: "#EFF6FF", change: "+1" },
          { label: "Active Students", value: studentCount.toString(), icon: BookOpen, color: "#22C55E", bg: "#F0FDF4", change: "+2" },
          { label: "Events Live", value: eventsCount.toString(), icon: Calendar, color: "#F59E0B", bg: "#FFFBEB" },
          { label: "New Registrations", value: recentUsers.length.toString(), icon: UserCheck, color: "#A855F7", bg: "#FAF5FF" },
        ].map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {loading ? (
        <div className="text-center py-10">
          <RefreshCw className="animate-spin h-6 w-6 text-[#2563EB] mx-auto" />
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="font-bold text-slate-800 text-lg mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "New Event", icon: Plus, page: "create-event" as Page, color: "#2563EB", bg: "#EFF6FF" },
                { label: "Manage Users", icon: Users, page: "directory" as Page, color: "#22C55E", bg: "#F0FDF4" },
                { label: "View Events", icon: Calendar, page: "events" as Page, color: "#F59E0B", bg: "#FFFBEB" },
              ].map(({ label, icon: Icon, color, bg, page }) => (
                <button key={label} onClick={() => navigate(page)}
                  className="flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform" style={{ backgroundColor: bg }}>
                    <Icon size={22} style={{ color }} />
                  </div>
                  <p className="font-semibold text-slate-700 text-sm text-center">{label}</p>
                </button>
              ))}
              <ExploreMoreEventsButton variant="quick-action-card" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 p-6">
              <h2 className="font-bold text-slate-800 mb-5">Monthly Registrations</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={CHART_MONTHLY} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  <Bar dataKey="alumni" fill="#2563EB" radius={[6, 6, 0, 0]} name="Alumni" />
                  <Bar dataKey="events" fill="#F59E0B" radius={[6, 6, 0, 0]} name="Events" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6">
              <h2 className="font-bold text-slate-800 mb-5">Alumni by Department</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={CHART_DEPT} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {CHART_DEPT.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {CHART_DEPT.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                    <span className="text-xs text-slate-500 truncate">{d.name} {d.value}%</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 text-base">Recent Users</h2>
              <button onClick={() => navigate("directory")} className="text-sm text-[#2563EB] font-semibold hover:underline cursor-pointer">Manage all</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-slate-100">
                    {["Name", "Email", "Role", "Department", "Batch", "Actions"].map((h) => (
                      <th key={h} className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wide pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentUsers.map((u) => {
                    const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim();
                    const profileData = u.alumni_profiles?.[0] || {};

                    return (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 pr-4 text-sm font-semibold text-slate-800">{fullName}</td>
                        <td className="py-3 pr-4 text-sm text-slate-500">{u.email}</td>
                        <td className="py-3 pr-4">
                          <Badge label={u.role} color={u.role === "ALUMNI" ? "blue" : "green"} />
                        </td>
                        <td className="py-3 pr-4 text-sm text-slate-600">{profileData.department || "N/A"}</td>
                        <td className="py-3 pr-4 text-sm text-slate-600">{profileData.batch_year || "N/A"}</td>
                        <td className="py-3">
                          <div className="flex gap-1">
                            <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

// ─── Alumni Directory ─────────────────────────────────────────────────────────

function AlumniDirectory({ navigate, onViewProfile }: { navigate: (p: Page) => void; onViewProfile?: (id: number) => void }) {
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("All");
  const [batch, setBatch] = useState("All");
  const [alumniList, setAlumniList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [connections, setConnections] = useState<Record<number, boolean>>({});

  const depts = ["All", "Computer Science", "Electronics", "MBA", "Biotech", "Civil Engineering"];
  const batches = ["All", "2009", "2010", "2011", "2012", "2013", "2014", "2015", "2016"];

  useEffect(() => {
    const fetchAlumni = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from("alumni_profiles")
          .select("*, users(id, first_name, last_name, email, role, avatar_url)");

        if (dept !== "All") {
          query = query.ilike("department", `%${dept}%`);
        }
        if (batch !== "All") {
          query = query.eq("batch_year", parseInt(batch, 10));
        }

        const { data, error } = await query;
        if (error) {
          console.error("Error loading directory:", error.message);
        } else if (data) {
          setAlumniList(data);
          // Initialize connections map mock
          const connMap: Record<number, boolean> = {};
          data.forEach((a) => {
            connMap[a.id] = false;
          });
          setConnections(connMap);
        }
      } catch (err) {
        console.error("Error fetching alumni list:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAlumni();
  }, [dept, batch]);

  // Clientside search filter
  const filtered = alumniList.filter((a) => {
    const name = `${a.users?.first_name || ""} ${a.users?.last_name || ""}`.toLowerCase();
    const company = (a.current_company || "").toLowerCase();
    const role = (a.job_title || "").toLowerCase();
    const term = search.toLowerCase();
    return name.includes(term) || company.includes(term) || role.includes(term);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Alumni Directory</h1>
        <p className="text-slate-500 mt-1">Connect with graduates across the world.</p>
      </div>

      <Card className="p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Search by name, company, or role…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select value={dept} onChange={(e) => setDept(e.target.value)}
            className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
            {depts.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select value={batch} onChange={(e) => setBatch(e.target.value)}
            className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
            {batches.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <p className="text-slate-400 text-xs mt-3 flex items-center gap-1"><Filter size={11} /> {filtered.length} results</p>
      </Card>

      {loading ? (
        <div className="text-center py-20">
          <RefreshCw className="animate-spin h-8 w-8 text-[#2563EB] mx-auto mb-4" />
          <p className="text-slate-400 text-sm">Loading alumni directory...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((a) => (
              <Card key={a.id} className="p-5 hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <img src={a.users?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&auto=format"} alt={a.users?.first_name} className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 bg-slate-100" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-800 text-base leading-tight">
                      {`${a.users?.first_name || ""} ${a.users?.last_name || ""}`.trim()}
                    </h3>
                    <p className="text-slate-500 text-sm truncate">{a.job_title || "Graduate"}</p>
                    {a.current_company && (
                      <div className="flex items-center gap-1 mt-1">
                        <Building size={12} className="text-slate-400" />
                        <span className="text-slate-600 text-xs font-medium truncate">{a.current_company}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap mb-4">
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">{a.department}</span>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">Batch {a.batch_year}</span>
                </div>
                <div className="flex gap-1 flex-wrap mb-4">
                  {a.skills && a.skills.map((s: string) => <Badge key={s} label={s} color="blue" />)}
                </div>
                <div className="flex gap-2">
                  <Btn
                    variant={connections[a.id] ? "secondary" : "primary"}
                    size="sm"
                    className="flex-1 justify-center"
                    onClick={() => setConnections((prev) => ({ ...prev, [a.id]: !prev[a.id] }))}>
                    {connections[a.id] ? <><CheckCircle size={14} /> Connected</> : <><Plus size={14} /> Connect</>}
                  </Btn>
                  <Btn variant="outline" size="sm" onClick={() => onViewProfile ? onViewProfile(a.id) : navigate("profile")}>View</Btn>
                </div>
              </Card>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search size={28} className="text-slate-300" />
              </div>
              <h3 className="font-bold text-slate-700 mb-2">No alumni found</h3>
              <p className="text-slate-400 text-sm">Try adjusting your search or filters.</p>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 pt-2">
            {[1].map((p) => (
              <button key={p}
                className={cn("w-9 h-9 rounded-xl text-sm font-semibold transition-all cursor-pointer bg-[#2563EB] text-white")}>
                {p}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Alumni Profile ───────────────────────────────────────────────────────────

function AlumniProfile({ navigate, profileId, currentUser }: {
  navigate: (p: Page) => void;
  profileId?: number | null;
  currentUser?: any;
}) {
  const [profile, setProfile] = useState<any>(null);
  const [experiences, setExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [editCompany, setEditCompany] = useState("");
  const [editJobTitle, setEditJobTitle] = useState("");
  const [editSkills, setEditSkills] = useState("");
  const [editLinkedin, setEditLinkedin] = useState("");
  const [editGithub, setEditGithub] = useState("");
  const [editMentoring, setEditMentoring] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isOwnProfile = currentUser && profile && profile.user_id === currentUser.id;

  const fetchProfileAndExperiences = async () => {
    setLoading(true);
    try {
      let targetProfile = null;
      if (profileId) {
        const { data, error } = await supabase
          .from("alumni_profiles")
          .select("*, users(id, first_name, last_name, email, role, avatar_url)")
          .eq("id", profileId)
          .maybeSingle();
        if (data) targetProfile = data;
      } else if (currentUser) {
        const { data, error } = await supabase
          .from("alumni_profiles")
          .select("*, users(id, first_name, last_name, email, role, avatar_url)")
          .eq("user_id", currentUser.id)
          .maybeSingle();
        if (data) targetProfile = data;
      }

      if (targetProfile) {
        setProfile(targetProfile);
        setEditCompany(targetProfile.current_company || "");
        setEditJobTitle(targetProfile.job_title || "");
        setEditSkills(targetProfile.skills ? targetProfile.skills.join(", ") : "");
        setEditLinkedin(targetProfile.linkedin_url || "");
        setEditGithub(targetProfile.github_url || "");
        setEditMentoring(targetProfile.is_mentoring_available || false);

        // Fetch experience timeline
        const { data: expData } = await supabase
          .from("experiences")
          .select("*")
          .eq("alumni_profile_id", targetProfile.id)
          .order("start_date", { ascending: false });

        if (expData) {
          setExperiences(expData);
        }
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndExperiences();
  }, [profileId, currentUser]);

  const handleSave = async () => {
    if (!profile) return;
    try {
      const skillsArray = editSkills.split(",").map(s => s.trim()).filter(Boolean);
      const { data, error } = await supabase
        .from("alumni_profiles")
        .update({
          current_company: editCompany,
          job_title: editJobTitle,
          skills: skillsArray,
          linkedin_url: editLinkedin,
          github_url: editGithub,
          is_mentoring_available: editMentoring
        })
        .eq("id", profile.id)
        .select("*, users(*)")
        .single();

      if (error) throw error;
      setProfile(data);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err: any) {
      alert("Failed to update profile: " + err.message);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${currentUser.id}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: publicUrl })
        .eq('id', currentUser.id);

      if (updateError) throw updateError;

      setProfile((prev: any) => ({
        ...prev,
        users: { ...prev.users, avatar_url: publicUrl }
      }));
      alert('Avatar updated successfully!');
    } catch (err: any) {
      alert('Error uploading avatar: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <RefreshCw className="animate-spin h-8 w-8 text-[#2563EB] mx-auto mb-4" />
        <p className="text-slate-400 text-sm">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <h3 className="font-bold text-slate-700 mb-2">Profile not found</h3>
        <p className="text-slate-400 text-sm">We couldn&apos;t load the requested profile.</p>
        <Btn className="mt-4" onClick={() => navigate("directory")}>Back to Directory</Btn>
      </div>
    );
  }

  const fullName = `${profile.users?.first_name || ""} ${profile.users?.last_name || ""}`.trim();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate("directory")} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm font-medium cursor-pointer transition-colors">
        <ChevronRight size={16} className="rotate-180" /> Back to Directory
      </button>

      <Card className="overflow-hidden">
        <div className="h-40 bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] relative">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32"></div>
          </div>
        </div>
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-6">
            <div className="relative group">
              <img src={profile.users?.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop&auto=format"}
                alt={fullName} className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg bg-white" />
              {isOwnProfile && (
                <label className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-xs font-semibold">
                  {uploading ? "..." : "Upload"}
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              )}
            </div>
            <div className="sm:pb-2 flex-1">
              <h1 className="text-2xl font-bold text-slate-800">{fullName}</h1>
              <p className="text-slate-500">{profile.job_title || "Graduate"} {profile.current_company ? `at ${profile.current_company}` : ""}</p>
            </div>
            <div className="flex gap-2">
              {!isOwnProfile && (
                <>
                  <Btn size="sm"><Plus size={15} /> Connect</Btn>
                  <Btn variant="outline" size="sm"><Mail size={15} /> Message</Btn>
                </>
              )}
              {isOwnProfile && (
                <Btn variant="ghost" size="sm" onClick={() => setIsEditing(!isEditing)}>
                  <Edit size={15} /> {isEditing ? "Cancel" : "Edit Profile"}
                </Btn>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Batch", value: profile.batch_year },
              { label: "Department", value: profile.department },
              { label: "Mentoring Status", value: profile.is_mentoring_available ? "Available" : "Not Available" },
              { label: "Role", value: "Alumni" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-slate-50 rounded-xl p-3 text-center">
                <p className="font-bold text-slate-800 text-sm truncate">{value}</p>
                <p className="text-slate-400 text-xs font-medium mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {isEditing ? (
            <Card className="p-6 space-y-4">
              <h2 className="font-bold text-slate-800 text-base">Edit Profile Information</h2>
              <InputField label="Job Title" placeholder="e.g. Senior Software Engineer" value={editJobTitle} onChange={(e: any) => setEditJobTitle(e.target.value)} />
              <InputField label="Current Company" placeholder="e.g. Google" value={editCompany} onChange={(e: any) => setEditCompany(e.target.value)} />
              <InputField label="Skills (comma separated)" placeholder="React, Node.js, PostgreSQL" value={editSkills} onChange={(e: any) => setEditSkills(e.target.value)} />
              <InputField label="LinkedIn URL" placeholder="https://linkedin.com/in/username" value={editLinkedin} onChange={(e: any) => setEditLinkedin(e.target.value)} />
              <InputField label="GitHub URL" placeholder="https://github.com/username" value={editGithub} onChange={(e: any) => setEditGithub(e.target.value)} />
              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input type="checkbox" checked={editMentoring} onChange={(e) => setEditMentoring(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm font-semibold text-slate-700">Available for Mentoring</span>
              </label>
              <Btn className="w-full justify-center mt-4" onClick={handleSave}>Save Changes</Btn>
            </Card>
          ) : (
            <>
              <Card className="p-6">
                <h2 className="font-bold text-slate-800 text-base mb-4 flex items-center gap-2"><Info size={16} className="text-blue-500" /> Professional Details</h2>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Graduated from the {profile.department} department in {profile.batch_year}.
                  Currently working as {profile.job_title || "Graduate"} {profile.current_company ? `at ${profile.current_company}` : ""}.
                </p>
              </Card>

              <Card className="p-6">
                <h2 className="font-bold text-slate-800 text-base mb-4 flex items-center gap-2"><Briefcase size={16} className="text-blue-500" /> Professional Experience</h2>
                {experiences.length === 0 ? (
                  <p className="text-slate-400 text-sm italic">No experience details added yet.</p>
                ) : (
                  <div className="space-y-4">
                    {experiences.map((e) => (
                      <div key={e.id} className="flex gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                          <Building size={16} className="text-slate-500" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800 text-sm">{e.job_title}</h3>
                          <p className="text-slate-500 text-xs">{e.company_name} · {new Date(e.start_date).getFullYear()} – {e.end_date ? new Date(e.end_date).getFullYear() : "Present"}</p>
                          {e.description && <p className="text-slate-600 text-sm mt-1">{e.description}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          )}
        </div>

        <div className="space-y-5">
          <Card className="p-6">
            <h2 className="font-bold text-slate-800 text-base mb-4">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills && profile.skills.length > 0 ? (
                profile.skills.map((s: string) => <Badge key={s} label={s} color="blue" />)
              ) : (
                <span className="text-slate-400 text-xs italic">No skills listed</span>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-bold text-slate-800 text-base mb-4">Social Links</h2>
            <div className="space-y-2">
              {[
                { icon: Linkedin, label: "LinkedIn", handle: profile.linkedin_url || "Not connected" },
                { icon: Github, label: "GitHub", handle: profile.github_url || "Not connected" },
              ].map(({ icon: Icon, label, handle }) => (
                <div key={label} className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center">
                    <Icon size={15} className="text-slate-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400 font-medium">{label}</p>
                    <p className="text-slate-700 font-semibold text-xs truncate">{handle}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Events Page ──────────────────────────────────────────────────────────────

function EventsPage({ navigate, currentUser }: { navigate: (p: Page) => void; currentUser?: any }) {
  const [filter, setFilter] = useState("All");
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [registered, setRegistered] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);

  const categories = ["All", "Reunion", "Webinar", "Networking", "Mentorship", "Workshop"];

  const fetchEvents = async () => {
    setLoading(true);
    try {
      // Fetch events along with created_by details
      const { data, error } = await supabase
        .from("events")
        .select("*, users(id, first_name, last_name, email), event_rsvps(count)")
        .order("event_date", { ascending: true });

      if (error) throw error;
      if (data) {
        setEventsList(data);
      }
    } catch (err) {
      console.error("Error loading events:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRSVPs = async () => {
    if (!currentUser) return;
    try {
      const { data, error } = await supabase
        .from("event_rsvps")
        .select("event_id")
        .eq("user_id", currentUser.id);

      if (data) {
        const rsvpMap: Record<number, boolean> = {};
        data.forEach((r) => {
          rsvpMap[r.event_id] = true;
        });
        setRegistered(rsvpMap);
      }
    } catch (err) {
      console.error("Error fetching RSVPs:", err);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchRSVPs();
  }, [currentUser]);

  const handleRSVP = async (eventId: number) => {
    if (!currentUser) {
      alert("Please log in to RSVP for events.");
      navigate("login");
      return;
    }
    const isRegistered = registered[eventId];
    try {
      if (isRegistered) {
        // Unregister
        const { error } = await supabase
          .from("event_rsvps")
          .delete()
          .eq("event_id", eventId)
          .eq("user_id", currentUser.id);

        if (error) throw error;
        setRegistered((prev) => ({ ...prev, [eventId]: false }));
        setEventsList((prev) =>
          prev.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  event_rsvps: [{ count: Math.max(0, (e.event_rsvps?.[0]?.count || 0) - 1) }]
                }
              : e
          )
        );
      } else {
        // Register
        const { error } = await supabase
          .from("event_rsvps")
          .insert({
            event_id: eventId,
            user_id: currentUser.id,
            status: "YES"
          });

        if (error) throw error;
        setRegistered((prev) => ({ ...prev, [eventId]: true }));
        setEventsList((prev) =>
          prev.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  event_rsvps: [{ count: (e.event_rsvps?.[0]?.count || 0) + 1 }]
                }
              : e
          )
        );
      }
    } catch (err: any) {
      alert("RSVP action failed: " + err.message);
    }
  };

  const handleDeleteEvent = async (eventId: number) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", eventId);

      if (error) throw error;
      setEventsList((prev) => prev.filter((e) => e.id !== eventId));
      alert("Event deleted successfully!");
    } catch (err: any) {
      alert("Failed to delete event: " + err.message);
    }
  };

  const filtered = filter === "All" ? eventsList : eventsList.filter((e) => e.location?.toLowerCase().includes(filter.toLowerCase()) || e.title?.toLowerCase().includes(filter.toLowerCase()) || filter === "All");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Events & Announcements</h1>
          <p className="text-slate-500 mt-1">Stay updated on everything happening in the alumni network.</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <ExploreMoreEventsButton variant="outline" size="sm" />
          {currentUser?.role === "ADMIN" && (
            <Btn onClick={() => navigate("create-event")} size="sm">
              <Plus size={16} /> New Event
            </Btn>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button key={c} onClick={() => setFilter(c)}
            className={cn("px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer",
              filter === c ? "bg-[#2563EB] text-white shadow-sm" : "bg-white text-slate-600 border border-slate-200 hover:border-blue-300")}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20">
          <RefreshCw className="animate-spin h-8 w-8 text-[#2563EB] mx-auto mb-4" />
          <p className="text-slate-400 text-sm">Loading events...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((e) => {
            const dateObj = new Date(e.event_date);
            const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            const timeStr = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
            const rsvpCount = e.event_rsvps?.[0]?.count || 0;

            return (
              <Card key={e.id} className="overflow-hidden hover:shadow-lg transition-all duration-300">
                <div className="relative">
                  <img src={e.cover_image_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=300&fit=crop&auto=format"} alt={e.title} className="w-full h-44 object-cover bg-slate-100" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge label={e.location === "Virtual" ? "Virtual" : "In-Person"} color={e.location === "Virtual" ? "purple" : "green"} />
                  </div>
                  {currentUser?.role === "ADMIN" && (
                    <button onClick={() => handleDeleteEvent(e.id)} className="absolute top-3 right-3 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors cursor-pointer shadow-md">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-slate-800 text-base mb-2">{e.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-2">{e.description}</p>
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Calendar size={13} className="text-slate-400" />{dateStr} at {timeStr}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500"><MapPin size={13} className="text-slate-400" />{e.location}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Users size={13} className="text-slate-400" />{rsvpCount} attendees</div>
                  </div>
                  <div className="flex gap-2">
                    <Btn
                      variant={registered[e.id] ? "secondary" : "primary"}
                      size="sm"
                      className="flex-1 justify-center"
                      onClick={() => handleRSVP(e.id)}>
                      {registered[e.id] ? <><CheckCircle size={15} /> Registered</> : "Register Now"}
                    </Btn>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <div className="bg-[#0F172A] rounded-2xl p-8">
        <h2 className="font-bold text-white text-xl mb-2">Announcements</h2>
        <p className="text-slate-400 text-sm mb-6">Important updates from the alumni office.</p>
        <div className="space-y-4">
          {ANNOUNCEMENTS.map((a) => (
            <div key={a.id} className="flex items-center gap-4 bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors cursor-pointer">
              <div className={cn("w-2 h-2 rounded-full flex-shrink-0", a.urgent ? "bg-[#F59E0B]" : "bg-slate-500")} />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium">{a.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{a.date}</p>
              </div>
              <Badge label={a.type} color={a.urgent ? "amber" : "gray"} />
              <ChevronRight size={16} className="text-slate-500 flex-shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Create Event ─────────────────────────────────────────────────────────────

function CreateEventPage({ navigate, currentUser }: { navigate: (p: Page) => void; currentUser?: any }) {
  const [submitted, setSubmitted] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");
  const [type, setType] = useState("In-Person");
  const [capacity, setCapacity] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !date || !time) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const eventDateTime = new Date(`${date}T${time}`).toISOString();

      const { error: publishError } = await supabase
        .from("events")
        .insert({
          title,
          description,
          event_date: eventDateTime,
          location: venue || type,
          cover_image_url: coverUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=300&fit=crop&auto=format",
          created_by: currentUser?.id
        });

      if (publishError) throw publishError;
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to publish event.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Event Created!</h2>
          <p className="text-slate-500 mb-6">Your event is now live and visible to all alumni and students.</p>
          <div className="flex gap-3 justify-center">
            <Btn onClick={() => navigate("events")}>View Events</Btn>
            <Btn variant="outline" onClick={() => setSubmitted(false)}>Create Another</Btn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Create New Event</h1>
        <p className="text-slate-500 mt-1">Fill in the details to publish a new event.</p>
      </div>

      <Card className="p-7">
        <form onSubmit={handlePublish} className="space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}
          <InputField label="Event Title" placeholder="e.g. Annual Alumni Reunion 2025" value={title} onChange={(e: any) => setTitle(e.target.value)} required />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea rows={4} placeholder="Describe the event, agenda, and what attendees can expect…" value={description} onChange={(e: any) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Date" type="date" value={date} onChange={(e: any) => setDate(e.target.value)} required />
            <InputField label="Time" type="time" value={time} onChange={(e: any) => setTime(e.target.value)} required />
          </div>
          <InputField label="Venue" icon={MapPin} placeholder="e.g. Main Auditorium or Virtual (Zoom)" value={venue} onChange={(e: any) => setVenue(e.target.value)} />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Event Type</label>
              <select className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
                {["In-Person", "Virtual", "Hybrid"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
              <select className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
                {["Reunion", "Webinar", "Networking", "Mentorship", "Workshop"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <InputField label="Capacity" type="number" placeholder="e.g. 200" />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Cover Image URL</label>
            <input type="url" placeholder="https://images.unsplash.com/…"
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="flex gap-3 pt-2">
            <Btn type="submit" className="flex-1 justify-center" size="lg">
              <CheckCircle size={18} /> Publish Event
            </Btn>
            <Btn variant="outline" type="button" onClick={() => navigate("admin-dashboard")}>Cancel</Btn>
          </div>
        </form>
      </Card>
    </div>
  );
}

// ─── About Page ───────────────────────────────────────────────────────────────

function AboutPage({ navigate }: { navigate: (p: Page) => void }) {
  return (
    <div>
      <section className="bg-gradient-to-br from-[#0F172A] to-[#1E3A5F] py-20">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <Badge label="About AlumniConnect" color="blue" />
          <h1 className="text-4xl lg:text-5xl font-bold text-white mt-4 mb-4">Built for Every Graduate,<br /><span className="text-[#F59E0B]">Across Every Decade</span></h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">AlumniConnect was born from the belief that the bond between graduates and their institution should never fade with time.</p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <Badge label="Our Mission" color="blue" />
            <h2 className="text-3xl font-bold text-slate-800 mt-3 mb-4">Connecting Generations of Excellence</h2>
            <p className="text-slate-600 leading-relaxed mb-4">Our mission is to create a seamless digital ecosystem where alumni, students, and institutions can engage meaningfully — fostering mentorship, career growth, and lifelong community.</p>
            <p className="text-slate-600 leading-relaxed">We believe every graduate carries forward the institution's legacy. AlumniConnect ensures that legacy remains alive through technology, community, and shared purpose.</p>
          </div>
          <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&h=400&fit=crop&auto=format" alt="Campus" className="rounded-2xl shadow-xl object-cover h-72 w-full bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {[
            { icon: Star, title: "Vision", desc: "To be the most trusted alumni engagement platform across South Asia, empowering 100,000 graduates by 2030.", color: "#F59E0B", bg: "#FFFBEB" },
            { icon: Award, title: "Values", desc: "Integrity, inclusion, innovation, and a deep commitment to community — these values guide every feature we build.", color: "#2563EB", bg: "#EFF6FF" },
            { icon: TrendingUp, title: "Impact", desc: "Over 12,000 connections made, 850 events hosted, and 2,300 jobs posted through our platform since launch.", color: "#22C55E", bg: "#F0FDF4" },
          ].map(({ icon: Icon, title, desc, color, bg }) => (
            <Card key={title} className="p-6 text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: bg }}>
                <Icon size={28} style={{ color }} />
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">{title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
            </Card>
          ))}
        </div>

        <div>
          <h2 className="text-3xl font-bold text-slate-800 text-center mb-10">Meet the Team</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {[
              { name: "Prof. R. Krishnamurthy", role: "Faculty Advisor", img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&auto=format" },
              { name: "Tanvi Agarwal", role: "Lead Developer", img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&auto=format" },
              { name: "Rohan Das", role: "UI/UX Designer", img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&auto=format" },
              { name: "Priya Nair", role: "Community Manager", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&auto=format" },
            ].map((m) => (
              <Card key={m.name} className="p-4 text-center">
                <img src={m.img} alt={m.name} className="w-16 h-16 rounded-2xl object-cover mx-auto mb-3 bg-slate-100" />
                <p className="font-bold text-slate-800 text-sm">{m.name}</p>
                <p className="text-slate-500 text-xs mt-0.5">{m.role}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F1F5F9] py-16 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-slate-800 mb-4">Ready to join the community?</h2>
          <Btn size="lg" onClick={() => navigate("register")} className="mx-auto">Get Started <ArrowRight size={18} /></Btn>
        </div>
      </section>
    </div>
  );
}

// ─── Contact Page ─────────────────────────────────────────────────────────────

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-14">
        <Badge label="Get in Touch" color="blue" />
        <h1 className="text-3xl lg:text-4xl font-bold text-slate-800 mt-4 mb-4">Contact Us</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Have a question, suggestion, or need support? We&apos;re here to help.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-5">
          {[
            { icon: Mail, title: "Email", value: "hello@alumniconnect.edu", color: "#2563EB", bg: "#EFF6FF" },
            { icon: Phone, title: "Phone", value: "+91 80 2345 6789", color: "#22C55E", bg: "#F0FDF4" },
            { icon: MapPin, title: "Address", value: "Alumni Office, Block A, Main Campus, Bengaluru — 560001", color: "#F59E0B", bg: "#FFFBEB" },
            { icon: Clock, title: "Office Hours", value: "Mon–Fri, 9:00 AM – 5:30 PM IST", color: "#A855F7", bg: "#FAF5FF" },
          ].map(({ icon: Icon, title, value, color, bg }) => (
            <Card key={title} className="p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
                <Icon size={20} style={{ color }} />
              </div>
              <div>
                <p className="font-bold text-slate-800 text-sm">{title}</p>
                <p className="text-slate-500 text-sm mt-0.5">{value}</p>
              </div>
            </Card>
          ))}

          <Card className="p-5">
            <div className="w-full h-48 bg-slate-100 rounded-xl flex items-center justify-center">
              <div className="text-center">
                <MapPin size={32} className="text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-sm font-medium">Map Placeholder</p>
                <p className="text-slate-400 text-xs">Main Campus, Bengaluru</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card className="p-8">
            {sent ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green-500" />
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-2">Message Sent!</h2>
                <p className="text-slate-500 text-sm mb-5">We&apos;ll get back to you within 1–2 business days.</p>
                <Btn variant="outline" onClick={() => setSent(false)}>Send Another</Btn>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
                <h2 className="font-bold text-slate-800 text-xl mb-2">Send us a Message</h2>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Full Name" icon={User} placeholder="Your name" />
                  <InputField label="Email" icon={Mail} type="email" placeholder="you@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Subject</label>
                  <select className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
                    {["General Inquiry", "Technical Support", "Alumni Data Issue", "Event Request", "Partnership"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Message</label>
                  <textarea rows={5} placeholder="Describe your query in detail…"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" />
                </div>
                <Btn type="submit" className="w-full justify-center" size="lg">
                  <Send size={17} /> Send Message
                </Btn>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── 404 Page ─────────────────────────────────────────────────────────────────

function NotFoundPage({ navigate }: { navigate: (p: Page) => void }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="relative mb-8">
          <div className="text-[9rem] font-black text-slate-100 leading-none select-none">404</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-[#EFF6FF] rounded-3xl flex items-center justify-center shadow-sm">
              <AlertCircle size={48} className="text-[#2563EB]" />
            </div>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-3">Page Not Found</h1>
        <p className="text-slate-500 mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Btn size="lg" onClick={() => navigate("landing")}>
            <Home size={18} /> Back to Home
          </Btn>
          <Btn variant="outline" size="lg" onClick={() => navigate("directory")}>
            Browse Alumni
          </Btn>
        </div>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("landing");
  const [session, setSession] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<Role>("guest");
  const [loading, setLoading] = useState(true);
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);

  const navigate = (p: Page) => {
    setPage(p);
    window.scrollTo(0, 0);
  };

  const resolveDBUser = async (email: string) => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", email.toLowerCase())
        .maybeSingle();

      if (error) {
        console.error("Error fetching user from public.users:", error.message);
        return null;
      }
      return data;
    } catch (err) {
      console.error("Error resolving user:", err);
      return null;
    }
  };

  useEffect(() => {
    document.body.style.fontFamily = "'Poppins', sans-serif";

    if (!isConfigured) {
      setLoading(false);
      return;
    }

    // Check active session on mount
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      if (session?.user?.email) {
        const dbUser = await resolveDBUser(session.user.email);
        if (dbUser) {
          setUser(dbUser);
          setRole(dbUser.role.toLowerCase() as Role);
        }
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        setSession(newSession);
        if (newSession?.user?.email) {
          const dbUser = await resolveDBUser(newSession.user.email);
          if (dbUser) {
            setUser(dbUser);
            setRole(dbUser.role.toLowerCase() as Role);
          }
        } else {
          setUser(null);
          setRole("guest");
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = (r: Role) => setRole(r);

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setUser(null);
    setRole("guest");
    navigate("landing");
    setLoading(false);
  };

  const viewProfile = (profileId: number) => {
    setSelectedProfileId(profileId);
    navigate("profile");
  };

  const viewOwnProfile = () => {
    setSelectedProfileId(null);
    navigate("profile");
  };

  const isDashboard = ["student-dashboard", "alumni-dashboard", "admin-dashboard", "directory", "profile", "events", "create-event", "jobs", "post-job", "employer-dashboard", "admin-job-dashboard"].includes(page) && role !== "guest";

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-800 border border-slate-700/60 rounded-3xl p-8 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-amber-500 animate-pulse">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">Configuration Required</h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Supabase environment variables are missing. Please configure them in your Vercel Project Settings to run the application.
            </p>
          </div>
          <div className="bg-slate-900/50 rounded-xl p-4 text-left border border-slate-700/50 space-y-3 font-mono text-xs text-slate-300">
            <div>
              <span className="text-amber-400 font-semibold">VITE_SUPABASE_URL</span>
              <div className="text-slate-500 italic mt-0.5">// Add to Vercel Environment Variables</div>
            </div>
            <div className="pt-2 border-t border-slate-700/30">
              <span className="text-amber-400 font-semibold">VITE_SUPABASE_ANON_KEY</span>
              <div className="text-slate-500 italic mt-0.5">// Add to Vercel Environment Variables</div>
            </div>
          </div>
          <div className="pt-2">
            <a
              href="https://vercel.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-lg shadow-blue-600/20 cursor-pointer"
            >
              Go to Vercel Dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-10 w-10 text-[#2563EB] animate-spin" />
          <p className="text-slate-500 font-semibold text-sm">Loading AlumniConnect...</p>
        </div>
      </div>
    );
  }

  if (isDashboard) {
    const dashRole = role as Exclude<Role, "guest">;
    return (
      <DashboardLayout navigate={navigate} current={page} role={dashRole} onLogout={handleLogout}>
        {page === "student-dashboard" && <StudentDashboard navigate={navigate} currentUser={user} />}
        {page === "alumni-dashboard" && <AlumniDashboard navigate={navigate} currentUser={user} />}
        {page === "admin-dashboard" && <AdminDashboard navigate={navigate} />}
        {page === "directory" && <AlumniDirectory navigate={navigate} onViewProfile={viewProfile} />}
        {page === "profile" && <AlumniProfile navigate={navigate} profileId={selectedProfileId} currentUser={user} />}
        {page === "events" && <EventsPage navigate={navigate} currentUser={user} />}
        {page === "create-event" && <CreateEventPage navigate={navigate} currentUser={user} />}
        {page === "jobs" && <JobsPortal navigate={navigate} currentUser={user} />}
        {page === "post-job" && <PostJobForm navigate={navigate} currentUser={user} />}
        {page === "employer-dashboard" && <EmployerDashboard navigate={navigate} currentUser={user} />}
        {page === "admin-job-dashboard" && <AdminJobDashboard navigate={navigate} />}
      </DashboardLayout>
    );
  }

  if (page === "login") return <LoginPage navigate={navigate} onLogin={handleLogin} />;
  if (page === "register") return <RegisterPage navigate={navigate} onLogin={handleLogin} />;

  return (
    <PublicLayout navigate={navigate} role={role} onViewOwnProfile={viewOwnProfile}>
      {page === "landing" && <LandingPage navigate={navigate} />}
      {page === "directory" && <AlumniDirectory navigate={navigate} onViewProfile={viewProfile} />}
      {page === "events" && <EventsPage navigate={navigate} currentUser={user} />}
      {page === "about" && <AboutPage navigate={navigate} />}
      {page === "contact" && <ContactPage />}
      {page === "404" && <NotFoundPage navigate={navigate} />}
      {!["landing", "directory", "events", "about", "contact", "404"].includes(page) && <NotFoundPage navigate={navigate} />}
    </PublicLayout>
  );
}
