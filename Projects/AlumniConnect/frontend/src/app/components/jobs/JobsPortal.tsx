import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import {
  Search, Filter, MapPin, Briefcase, Calendar, Star,
  FileText, ChevronRight, Building, Clock, ArrowUpRight,
  Download, RefreshCw, X, CheckCircle, AlertCircle, Trash2, Heart, Plus
} from "lucide-react";

type Page =
  | "landing" | "login" | "register"
  | "student-dashboard" | "alumni-dashboard" | "admin-dashboard"
  | "directory" | "profile" | "events" | "create-event"
  | "jobs" | "post-job" | "employer-dashboard" | "admin-job-dashboard";

type Role = "guest" | "student" | "alumni" | "admin";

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
}

interface Application {
  id: number;
  job_id: number;
  applicant_id: number;
  resume_url: string;
  cover_letter?: string;
  status: string;
  applied_at: string;
  job?: Job;
}

// Utility local Button matching App.tsx design
function LocalBtn({ variant = "primary", size = "md", children, className = "", ...props }: any) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes: Record<string, string> = { sm: "px-3 py-1.5 text-xs", md: "px-5 py-2.5 text-sm", lg: "px-7 py-3.5 text-base" };
  const variants: Record<string, string> = {
    primary: "bg-[#2563EB] text-white hover:bg-[#1D4ED8] focus:ring-[#2563EB] shadow-sm hover:shadow-md",
    secondary: "bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] focus:ring-[#2563EB]",
    outline: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 focus:ring-[#2563EB]",
    ghost: "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] focus:ring-[#2563EB]",
    danger: "bg-[#EF4444] text-white hover:bg-[#DC2626] focus:ring-[#EF4444]",
    accent: "bg-[#F59E0B] text-white hover:bg-[#D97706] focus:ring-[#F59E0B] shadow-sm hover:shadow-md",
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

// Utility local Badge matching App.tsx design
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

export default function JobsPortal({ navigate, currentUser }: { navigate: (p: Page) => void; currentUser: any }) {
  const [activeTab, setActiveTab] = useState<"all" | "internships" | "saved" | "applied">("all");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<number[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [expFilter, setExpFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"latest" | "deadline">("latest");

  // Selected Job & Application Drawer
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const departments = ["All", "Computer Science", "Electronics", "MBA", "Biotech", "Civil Engineering"];
  const jobTypes = ["All", "Full-Time", "Part-Time", "Internship", "Remote", "Hybrid"];
  const locations = ["All", "Remote", "Bengaluru", "Mumbai", "Delhi", "Pune", "Hyderabad", "San Francisco", "Seoul", "Seattle"];
  const experienceLevels = ["All", "Entry Level", "1-3 Years", "3-5 Years", "5+ Years"];

  useEffect(() => {
    fetchJobs();
    if (currentUser) {
      fetchSavedJobs();
      fetchApplications();
    }
  }, [currentUser, activeTab]);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("jobs")
        .select("*")
        .eq("status", "APPROVED");

      if (activeTab === "internships") {
        query = query.eq("employment_type", "Internship");
      }

      const { data, error } = await query;
      if (error) throw error;
      setJobs(data || []);
    } catch (err: any) {
      console.error("Error loading jobs:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    if (!currentUser) return;
    try {
      const { data, error } = await supabase
        .from("saved_jobs")
        .select("job_id")
        .eq("user_id", currentUser.id);
      if (error) throw error;
      setSavedJobIds(data?.map((s: any) => s.job_id) || []);
    } catch (err: any) {
      console.error("Error loading saved jobs:", err.message);
    }
  };

  const fetchApplications = async () => {
    if (!currentUser) return;
    try {
      const { data, error } = await supabase
        .from("job_applications")
        .select("*, job:jobs(*)")
        .eq("applicant_id", currentUser.id);
      if (error) throw error;
      setApplications(data || []);
    } catch (err: any) {
      console.error("Error loading applications:", err.message);
    }
  };

  const handleSaveToggle = async (e: React.MouseEvent, jobId: number) => {
    e.stopPropagation();
    if (!currentUser) {
      showToast("Please log in to save jobs", "error");
      return;
    }
    const isSaved = savedJobIds.includes(jobId);
    try {
      if (isSaved) {
        // Unsave
        const { error } = await supabase
          .from("saved_jobs")
          .delete()
          .eq("user_id", currentUser.id)
          .eq("job_id", jobId);
        if (error) throw error;
        setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
        showToast("Job removed from saved jobs");
      } else {
        // Save
        const { error } = await supabase
          .from("saved_jobs")
          .insert({ user_id: currentUser.id, job_id: jobId });
        if (error) throw error;
        setSavedJobIds((prev) => [...prev, jobId]);
        showToast("Job saved successfully!");
      }
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedJob) return;
    if (!resumeFile) {
      showToast("Please upload a PDF resume", "error");
      return;
    }

    setSubmitLoading(true);
    try {
      // 1. Check duplicate application
      const alreadyApplied = applications.some((app) => app.job_id === selectedJob.id);
      if (alreadyApplied) {
        throw new Error("You have already applied for this job!");
      }

      // 2. Upload resume to Supabase Storage resumes bucket
      const fileExt = resumeFile.name.split(".").pop();
      if (fileExt?.toLowerCase() !== "pdf") {
        throw new Error("Only PDF files are allowed for resumes.");
      }
      const fileName = `${currentUser.id}-${selectedJob.id}-${Date.now()}.pdf`;
      const { data: storageData, error: storageError } = await supabase.storage
        .from("resumes")
        .upload(fileName, resumeFile);

      if (storageError) throw storageError;

      // 3. Get Public URL
      const { data: urlData } = supabase.storage
        .from("resumes")
        .getPublicUrl(fileName);

      const resumeUrl = urlData.publicUrl;

      // 4. Insert application row
      const { error: appError } = await supabase
        .from("job_applications")
        .insert({
          job_id: selectedJob.id,
          applicant_id: currentUser.id,
          resume_url: resumeUrl,
          cover_letter: coverLetter,
          status: "APPLIED"
        });

      if (appError) throw appError;

      showToast("Application submitted successfully!");
      setIsApplying(false);
      setResumeFile(null);
      setCoverLetter("");
      fetchApplications();
    } catch (err: any) {
      showToast(err.message, "error");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Filter and Sort Jobs
  const filteredJobs = jobs
    .filter((job) => {
      // Saved Jobs tab filter
      if (activeTab === "saved" && !savedJobIds.includes(job.id)) return false;

      // Search Filter
      const matchSearch =
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.company.toLowerCase().includes(search.toLowerCase()) ||
        job.required_skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));

      // Location Filter
      const matchLocation = locationFilter === "All" || job.location.toLowerCase().includes(locationFilter.toLowerCase());

      // Job Type Filter
      const matchType = typeFilter === "All" || job.employment_type === typeFilter;

      // Department Filter
      const matchDept = deptFilter === "All" || job.department === deptFilter;

      // Experience level filter (simplistic match)
      const matchExp = expFilter === "All" || (job.experience && job.experience.toLowerCase().includes(expFilter.toLowerCase()));

      return matchSearch && matchLocation && matchType && matchDept && matchExp;
    })
    .sort((a, b) => {
      if (sortBy === "deadline") {
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACCEPTED": return "green";
      case "REVIEWING": return "amber";
      case "REJECTED": return "red";
      default: return "blue";
    }
  };

  const getInitials = (company: string) => {
    return company.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl shadow-lg border text-white transition-all ${toastMessage.type === "success" ? "bg-emerald-600 border-emerald-500" : "bg-rose-600 border-rose-500"}`}>
          {toastMessage.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span className="text-sm font-semibold">{toastMessage.text}</span>
        </div>
      )}

      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Job & Internship Portal</h1>
          <p className="text-slate-500 mt-1">Discover career opportunities and apply directly within your network.</p>
        </div>
        <div className="flex items-center gap-3">
          {currentUser && (currentUser.role === "ALUMNI" || currentUser.role === "ADMIN") && (
            <LocalBtn onClick={() => navigate("post-job")}>
              <Plus size={16} /> Post Opportunity
            </LocalBtn>
          )}
          {currentUser && currentUser.role === "ALUMNI" && (
            <LocalBtn variant="outline" onClick={() => navigate("employer-dashboard")}>
              Employer Console <ArrowUpRight size={15} />
            </LocalBtn>
          )}
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-100 gap-1 pb-px overflow-x-auto">
        <button
          onClick={() => { setActiveTab("all"); setSelectedJob(null); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${activeTab === "all" ? "border-[#2563EB] text-[#2563EB]" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          All Jobs
        </button>
        <button
          onClick={() => { setActiveTab("internships"); setSelectedJob(null); }}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${activeTab === "internships" ? "border-[#2563EB] text-[#2563EB]" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          Internships
        </button>
        {currentUser && (
          <>
            <button
              onClick={() => { setActiveTab("saved"); setSelectedJob(null); }}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${activeTab === "saved" ? "border-[#2563EB] text-[#2563EB]" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              Saved Jobs ({savedJobIds.length})
            </button>
            <button
              onClick={() => { setActiveTab("applied"); setSelectedJob(null); }}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${activeTab === "applied" ? "border-[#2563EB] text-[#2563EB]" : "border-transparent text-slate-500 hover:text-slate-700"}`}
            >
              My Applications ({applications.length})
            </button>
          </>
        )}
      </div>

      {activeTab !== "applied" ? (
        <>
          {/* Filters Sidebar and Search Area */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5 h-fit">
              <div className="flex items-center justify-between pb-2 border-b border-slate-50">
                <span className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><Filter size={15} /> Filters</span>
                <button
                  onClick={() => {
                    setSearch("");
                    setLocationFilter("All");
                    setTypeFilter("All");
                    setDeptFilter("All");
                    setExpFilter("All");
                  }}
                  className="text-xs text-[#2563EB] font-semibold hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              {/* Department Filter */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Department</label>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Location</label>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {locations.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              {/* Job Type Filter */}
              {activeTab !== "internships" && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Employment Type</label>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {jobTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Experience Filter */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Experience</label>
                <select
                  value={expFilter}
                  onChange={(e) => setExpFilter(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {experienceLevels.map((x) => (
                    <option key={x} value={x}>{x}</option>
                  ))}
                </select>
              </div>

              {/* Sorting */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="latest">Latest Posted</option>
                  <option value="deadline">Approaching Deadline</option>
                </select>
              </div>
            </div>

            {/* Job Listings Area */}
            <div className="lg:col-span-3 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by job title, company, or skills..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-slate-200 bg-white rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                />
              </div>

              {loading ? (
                <div className="text-center py-20 bg-white border border-slate-100 rounded-2xl">
                  <RefreshCw className="animate-spin h-8 w-8 text-[#2563EB] mx-auto mb-3" />
                  <p className="text-slate-400 text-sm">Loading opportunities...</p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="text-center py-20 bg-white border border-slate-100 rounded-2xl p-6">
                  <Briefcase size={40} className="text-slate-300 mx-auto mb-4" />
                  <p className="font-semibold text-slate-700 text-base">No opportunities found</p>
                  <p className="text-slate-400 text-sm mt-1">Try resetting your search query or filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {filteredJobs.map((job) => {
                    const isSaved = savedJobIds.includes(job.id);
                    return (
                      <div
                        key={job.id}
                        onClick={() => setSelectedJob(job)}
                        className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex gap-4 relative group"
                      >
                        {/* Company Logo representation */}
                        {job.company_logo ? (
                          <img src={job.company_logo} alt={job.company} className="w-12 h-12 rounded-xl object-cover bg-slate-50 border border-slate-100" />
                        ) : (
                          <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-[#2563EB] font-bold text-base flex items-center justify-center rounded-xl flex-shrink-0">
                            {getInitials(job.company)}
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-slate-800 text-base leading-snug group-hover:text-[#2563EB] transition-colors truncate pr-8">{job.title}</h3>
                          </div>
                          <p className="text-slate-500 font-semibold text-sm mt-0.5">{job.company}</p>

                          <div className="flex flex-wrap items-center gap-3 text-slate-400 text-xs mt-3">
                            <span className="flex items-center gap-1"><MapPin size={13} />{job.location}</span>
                            <span className="flex items-center gap-1"><Briefcase size={13} />{job.employment_type}</span>
                            {job.salary && <span className="font-semibold text-slate-500">{job.salary}</span>}
                          </div>

                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {job.required_skills.slice(0, 3).map((skill) => (
                              <span key={skill} className="px-2 py-0.5 text-xs bg-slate-50 text-slate-600 rounded-md border border-slate-200">{skill}</span>
                            ))}
                            {job.required_skills.length > 3 && (
                              <span className="px-2 py-0.5 text-xs bg-slate-50 text-slate-500 rounded-md border border-slate-200">+{job.required_skills.length - 3} more</span>
                            )}
                          </div>
                        </div>

                        {/* Save icon button */}
                        {currentUser && (
                          <button
                            onClick={(e) => handleSaveToggle(e, job.id)}
                            className={`absolute top-4 right-4 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer ${isSaved ? "text-rose-500" : "text-slate-300 hover:text-slate-500"}`}
                          >
                            <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Applications Tab View */
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2"><FileText size={18} className="text-[#2563EB]" /> Application History</h2>

          {loading ? (
            <div className="text-center py-10">
              <RefreshCw className="animate-spin h-6 w-6 text-[#2563EB] mx-auto" />
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-10 text-slate-400 italic">
              You haven&apos;t submitted any job applications yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-slate-100">
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Job Title</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Company</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Applied Date</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider pr-4">Status</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 pr-4 font-semibold text-slate-800 text-sm">{app.job?.title || "Unknown Job"}</td>
                      <td className="py-4 pr-4 text-slate-500 text-sm font-semibold">{app.job?.company || "Unknown Company"}</td>
                      <td className="py-4 pr-4 text-slate-400 text-sm">{new Date(app.applied_at).toLocaleDateString()}</td>
                      <td className="py-4 pr-4">
                        <LocalBadge label={app.status} color={getStatusColor(app.status)} />
                      </td>
                      <td className="py-4">
                        <a href={app.resume_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#2563EB] text-xs font-bold hover:underline">
                          <Download size={13} /> View Resume
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Selected Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl border border-slate-100 shadow-2xl relative overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header image banner */}
            <div className="h-16 bg-gradient-to-r from-blue-600 to-indigo-600 relative flex-shrink-0">
              <button
                onClick={() => { setSelectedJob(null); setIsApplying(false); }}
                className="absolute top-4 right-4 p-1.5 bg-white/20 text-white hover:bg-white/30 rounded-xl transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div className="flex gap-4">
                {selectedJob.company_logo ? (
                  <img src={selectedJob.company_logo} alt={selectedJob.company} className="w-16 h-16 rounded-2xl object-cover bg-slate-50 border border-slate-100 flex-shrink-0" />
                ) : (
                  <div className="w-16 h-16 bg-blue-50 border border-blue-100 text-[#2563EB] font-bold text-2xl flex items-center justify-center rounded-2xl flex-shrink-0">
                    {getInitials(selectedJob.company)}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-extrabold text-slate-800 text-xl leading-snug">{selectedJob.title}</h2>
                  <p className="text-slate-500 font-semibold text-base">{selectedJob.company}</p>

                  <div className="flex flex-wrap gap-2 mt-2">
                    <LocalBadge label={selectedJob.employment_type} color="blue" />
                    <LocalBadge label={selectedJob.department} color="purple" />
                    {selectedJob.salary && <LocalBadge label={selectedJob.salary} color="green" />}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <MapPin size={16} className="text-slate-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Location</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedJob.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock size={16} className="text-slate-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Experience Level</p>
                    <p className="text-sm font-semibold text-slate-700">{selectedJob.experience || "Not Specified"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar size={16} className="text-slate-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Application Deadline</p>
                    <p className="text-sm font-semibold text-rose-600">{new Date(selectedJob.deadline).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock size={16} className="text-slate-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Posted Date</p>
                    <p className="text-sm font-semibold text-slate-700">{new Date(selectedJob.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.required_skills.map((skill) => (
                    <span key={skill} className="px-3 py-1 bg-white text-slate-700 rounded-xl border border-slate-200 font-medium text-xs">{skill}</span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Job Description</h3>
                <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line bg-slate-50/50 p-4 rounded-2xl border border-slate-50">{selectedJob.description}</div>
              </div>

              {/* Share info link */}
              {selectedJob.application_link && (
                <div className="bg-blue-50 border border-blue-100 p-3.5 rounded-xl text-xs text-blue-700 flex items-center justify-between">
                  <span>This position requires applying on an external portal. You can apply directly using the link.</span>
                  <a href={selectedJob.application_link} target="_blank" rel="noopener noreferrer" className="font-bold underline flex items-center gap-0.5">
                    External Link <ArrowUpRight size={13} />
                  </a>
                </div>
              )}

              {/* Apply Form Toggle */}
              {isApplying && currentUser && (
                <form onSubmit={handleApplySubmit} className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="font-bold text-slate-800 text-base flex items-center gap-1.5"><FileText size={16} className="text-[#2563EB]" /> Submit Application</h3>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Resume (PDF Only) <span className="text-rose-500">*</span></label>
                    <input
                      type="file"
                      accept=".pdf"
                      required
                      onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#2563EB] hover:file:bg-blue-100 border border-dashed border-slate-200 p-3 rounded-2xl"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Cover Letter (Optional)</label>
                    <textarea
                      placeholder="Explain why you are a great fit for this position..."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      rows={4}
                      className="w-full text-sm px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-3 justify-end">
                    <LocalBtn variant="outline" type="button" onClick={() => setIsApplying(false)}>Cancel</LocalBtn>
                    <LocalBtn type="submit" disabled={submitLoading}>
                      {submitLoading ? <RefreshCw className="animate-spin h-4 w-4" /> : "Submit Application"}
                    </LocalBtn>
                  </div>
                </form>
              )}
            </div>

            {/* Modal Footer Controls */}
            {!isApplying && (
              <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-between flex-shrink-0">
                <button
                  onClick={(e) => handleSaveToggle(e, selectedJob.id)}
                  className={`inline-flex items-center gap-2 text-sm font-semibold hover:underline cursor-pointer ${savedJobIds.includes(selectedJob.id) ? "text-rose-500" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <Heart size={16} fill={savedJobIds.includes(selectedJob.id) ? "currentColor" : "none"} />
                  {savedJobIds.includes(selectedJob.id) ? "Saved" : "Save Job"}
                </button>

                <div className="flex gap-2">
                  <LocalBtn variant="outline" onClick={() => { setSelectedJob(null); setIsApplying(false); }}>Close</LocalBtn>
                  {currentUser ? (
                    applications.some((app) => app.job_id === selectedJob.id) ? (
                      <LocalBtn disabled variant="secondary"><CheckCircle size={16} /> Applied</LocalBtn>
                    ) : selectedJob.application_link ? (
                      <a href={selectedJob.application_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold rounded-xl px-5 py-2.5 text-sm bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-md">
                        Apply on External Site <ArrowUpRight size={16} />
                      </a>
                    ) : (
                      <LocalBtn onClick={() => setIsApplying(true)}>Apply Now</LocalBtn>
                    )
                  ) : (
                    <LocalBtn onClick={() => { setSelectedJob(null); navigate("login"); }}>Log In to Apply</LocalBtn>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
