import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import {
  Briefcase, Users, FileText, CheckCircle, Trash2,
  RefreshCw, X, ArrowLeft, BarChart2, ShieldAlert
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

type Page =
  | "landing" | "login" | "register"
  | "student-dashboard" | "alumni-dashboard" | "admin-dashboard"
  | "directory" | "profile" | "events" | "create-event"
  | "jobs" | "post-job" | "employer-dashboard" | "admin-job-dashboard";

interface Job {
  id: number;
  title: string;
  company: string;
  company_logo?: string;
  location: string;
  employment_type: string;
  department: string;
  salary?: string;
  experience?: string;
  required_skills: string[];
  description: string;
  application_link?: string;
  deadline: string;
  posted_by: number;
  status: string;
  created_at: string;
  poster?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

// Utility local Card
function LocalCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-200 ${className}`}>
      {children}
    </div>
  );
}

// Utility local Badge
function LocalBadge({ label, color = "blue" }: { label: string; color?: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 border border-blue-100",
    amber: "bg-amber-50 text-amber-700 border border-amber-100",
    green: "bg-green-50 text-green-700 border border-green-100",
    purple: "bg-purple-50 text-purple-700 border border-purple-100",
    red: "bg-red-50 text-red-700 border border-red-100",
    gray: "bg-slate-50 text-slate-600 border border-slate-200",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${colors[color] || colors.blue}`}>
      {label}
    </span>
  );
}

export default function AdminJobDashboard({ navigate }: { navigate: (p: Page) => void }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalInternships: 0,
    totalApplications: 0,
    activeEmployers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Charts data states
  const [deptChartData, setDeptChartData] = useState<any[]>([]);
  const [compChartData, setCompChartData] = useState<any[]>([]);

  const PIE_COLORS = ["#2563EB", "#22C55E", "#F59E0B", "#A855F7", "#F97316", "#EF4444"];

  useEffect(() => {
    fetchAdminData();
  }, []);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch jobs with poster user info
      const { data: jobsData, error: jobsError } = await supabase
        .from("jobs")
        .select("*, poster:users(first_name, last_name, email)");

      if (jobsError) throw jobsError;
      const allJobs = jobsData || [];
      setJobs(allJobs);

      // 2. Fetch applications count
      const { count: appsCount, error: appsError } = await supabase
        .from("job_applications")
        .select("*", { count: "exact", head: true });

      if (appsError) throw appsError;

      // 3. Calculate statistics
      const totalJobs = allJobs.length;
      const totalInternships = allJobs.filter(j => j.employment_type === "Internship").length;
      const totalApplications = appsCount || 0;

      const employersSet = new Set(allJobs.map(j => j.posted_by));
      const activeEmployers = employersSet.size;

      setStats({ totalJobs, totalInternships, totalApplications, activeEmployers });

      // 4. Group data for Department Chart
      const deptMap: Record<string, number> = {};
      allJobs.forEach(j => {
        deptMap[j.department] = (deptMap[j.department] || 0) + 1;
      });
      const deptData = Object.keys(deptMap).map(key => ({
        name: key.replace("Engineering", "Eng."),
        value: deptMap[key]
      }));
      setDeptChartData(deptData);

      // 5. Group data for Company Chart
      const compMap: Record<string, number> = {};
      allJobs.forEach(j => {
        compMap[j.company] = (compMap[j.company] || 0) + 1;
      });
      const compData = Object.keys(compMap).map(key => ({
        name: key,
        jobs: compMap[key]
      })).slice(0, 5); // top 5 companies
      setCompChartData(compData);

    } catch (err: any) {
      console.error("Error loading admin jobs console:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (jobId: number) => {
    try {
      const { error } = await supabase
        .from("jobs")
        .update({ status: "APPROVED" })
        .eq("id", jobId);

      if (error) throw error;
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, status: "APPROVED" } : j))
      );
      showToast("Job posting approved successfully!");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleDelete = async (jobId: number) => {
    if (!confirm("Are you sure you want to remove this listing? This action cannot be undone.")) return;
    try {
      const { error } = await supabase
        .from("jobs")
        .delete()
        .eq("id", jobId);

      if (error) throw error;
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      showToast("Listing removed successfully");
      fetchAdminData();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED": return "green";
      case "PENDING": return "amber";
      default: return "gray";
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl shadow-lg border text-white transition-all ${toast.type === "success" ? "bg-emerald-600 border-emerald-500" : "bg-rose-600 border-rose-500"}`}>
          <CheckCircle size={18} />
          <span className="text-sm font-semibold">{toast.text}</span>
        </div>
      )}

      {/* Header Area */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("jobs")}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl transition-all shadow-sm cursor-pointer"
        >
          <ArrowLeft size={16} className="text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Job Console (Admin)</h1>
          <p className="text-slate-500 mt-0.5">Moderate postings and review system analytics.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Opportunities", value: stats.totalJobs.toString(), icon: Briefcase, color: "#2563EB", bg: "#EFF6FF" },
          { label: "Total Internships", value: stats.totalInternships.toString(), icon: Users, color: "#22C55E", bg: "#F0FDF4" },
          { label: "Applications Submitted", value: stats.totalApplications.toString(), icon: FileText, color: "#F59E0B", bg: "#FFFBEB" },
          { label: "Active Employers", value: stats.activeEmployers.toString(), icon: BarChart2, color: "#A855F7", bg: "#FAF5FF" },
        ].map((s) => (
          <LocalCard key={s.label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1">{s.label}</p>
                <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              </div>
              <div className="p-3 rounded-xl flex-shrink-0" style={{ backgroundColor: s.bg }}>
                <s.icon size={22} style={{ color: s.color }} />
              </div>
            </div>
          </LocalCard>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 bg-white border border-slate-100 rounded-2xl">
          <RefreshCw className="animate-spin h-8 w-8 text-[#2563EB] mx-auto mb-3" />
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie Chart Department */}
            <LocalCard className="p-6 col-span-1">
              <h2 className="font-bold text-slate-800 mb-5 text-sm uppercase tracking-wide">Jobs by Department</h2>
              <div className="h-[200px] flex items-center justify-center">
                {deptChartData.length === 0 ? (
                  <p className="text-slate-400 italic text-sm">No data available</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={deptChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={2} dataKey="value">
                        {deptChartData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {deptChartData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1.5 min-w-0">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-xs text-slate-500 truncate">{d.name} ({d.value})</span>
                  </div>
                ))}
              </div>
            </LocalCard>

            {/* Bar Chart Company */}
            <LocalCard className="p-6 col-span-2">
              <h2 className="font-bold text-slate-800 mb-5 text-sm uppercase tracking-wide">Top Hiring Partners</h2>
              <div className="h-[230px]">
                {compChartData.length === 0 ? (
                  <p className="text-slate-400 italic text-sm text-center py-20">No data available</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compChartData} barSize={18}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 11 }} />
                      <Bar dataKey="jobs" fill="#2563EB" radius={[6, 6, 0, 0]} name="Active Postings" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </LocalCard>
          </div>

          {/* Job Moderation Table */}
          <LocalCard className="p-6">
            <h2 className="font-bold text-slate-800 text-base mb-4 flex items-center gap-2"><ShieldAlert size={18} className="text-[#2563EB]" /> Manage Postings</h2>

            {jobs.length === 0 ? (
              <div className="text-center py-10 text-slate-400 italic">No jobs found in the system.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-slate-100">
                      <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Title</th>
                      <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Company</th>
                      <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Department</th>
                      <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Posted By</th>
                      <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Status</th>
                      <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {jobs.map((job) => {
                      const posterName = job.poster ? `${job.poster.first_name} ${job.poster.last_name}` : "System";
                      return (
                        <tr key={job.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 pr-4 font-semibold text-slate-800 text-sm">{job.title}</td>
                          <td className="py-4 pr-4 text-slate-500 text-sm font-semibold">{job.company}</td>
                          <td className="py-4 pr-4 text-slate-500 text-xs">{job.department}</td>
                          <td className="py-4 pr-4 text-slate-400 text-xs">
                            <p>{posterName}</p>
                            <p className="text-[10px]">{job.poster?.email}</p>
                          </td>
                          <td className="py-4 pr-4">
                            <LocalBadge label={job.status} color={getStatusColor(job.status)} />
                          </td>
                          <td className="py-4">
                            <div className="flex gap-2">
                              {job.status === "PENDING" && (
                                <button
                                  onClick={() => handleApprove(job.id)}
                                  className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                                >
                                  Approve
                                </button>
                              )}
                              <button
                                onClick={() => handleDelete(job.id)}
                                className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                                title="Remove listing"
                              >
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
            )}
          </LocalCard>
        </>
      )}
    </div>
  );
}
