import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import {
  Briefcase, Users, FileText, ChevronRight, Download, Edit,
  Trash2, RefreshCw, CheckCircle, X, ArrowLeft, Eye
} from "lucide-react";
import PostJobForm from "./PostJobForm";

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
}

interface Applicant {
  id: number;
  job_id: number;
  applicant_id: number;
  resume_url: string;
  cover_letter?: string;
  status: string;
  applied_at: string;
  user?: {
    first_name: string;
    last_name: string;
    email: string;
    avatar_url?: string;
  };
}

export default function EmployerDashboard({ navigate, currentUser }: { navigate: (p: Page) => void; currentUser: any }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected Job for applicant review
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);

  // Edit Job State
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  // Toast
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchEmployerJobs();
  }, [currentUser]);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchEmployerJobs = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .eq("posted_by", currentUser.id);

      if (error) throw error;
      setJobs(data || []);
    } catch (err: any) {
      console.error("Error fetching employer jobs:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditJob = (job: Job) => {
    setEditingJob(job);
  };

  const handleDeleteJob = async (jobId: number) => {
    if (!confirm("Are you sure you want to delete this job posting? All candidate applications will be permanently deleted.")) return;

    try {
      const { error } = await supabase
        .from("jobs")
        .delete()
        .eq("id", jobId);

      if (error) throw error;
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      if (selectedJob?.id === jobId) setSelectedJob(null);
      showToast("Job posting deleted successfully!");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleSelectJob = async (job: Job) => {
    setSelectedJob(job);
    setAppsLoading(true);
    try {
      // Fetch applications along with user profile info
      const { data, error } = await supabase
        .from("job_applications")
        .select("*, user:users(first_name, last_name, email, avatar_url)")
        .eq("job_id", job.id);

      if (error) throw error;
      setApplicants(data || []);
    } catch (err: any) {
      console.error("Error fetching applicants:", err.message);
    } finally {
      setAppsLoading(false);
    }
  };

  const handleStatusUpdate = async (appId: number, nextStatus: "REVIEWING" | "ACCEPTED" | "REJECTED") => {
    try {
      const { error } = await supabase
        .from("job_applications")
        .update({ status: nextStatus })
        .eq("id", appId);

      if (error) throw error;
      setApplicants((prev) =>
        prev.map((app) => (app.id === appId ? { ...app, status: nextStatus } : app))
      );
      showToast(`Candidate status updated to ${nextStatus.toLowerCase()}`);
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACCEPTED": return "text-emerald-700 bg-emerald-50 border-emerald-100";
      case "REVIEWING": return "text-amber-700 bg-amber-50 border-amber-100";
      case "REJECTED": return "text-rose-700 bg-rose-50 border-rose-100";
      default: return "text-blue-700 bg-blue-50 border-blue-100";
    }
  };

  if (editingJob) {
    return (
      <PostJobForm
        navigate={navigate}
        currentUser={currentUser}
        jobToEdit={editingJob}
        onComplete={() => {
          setEditingJob(null);
          fetchEmployerJobs();
        }}
      />
    );
  }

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
          <h1 className="text-2xl font-bold text-slate-800">Employer Console</h1>
          <p className="text-slate-500 mt-0.5">Manage your job listings and review candidate applications.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side - Postings list */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-50">
            <span className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><Briefcase size={15} /> Your Postings ({jobs.length})</span>
          </div>

          {loading ? (
            <div className="text-center py-10 bg-white border border-slate-100 rounded-2xl">
              <RefreshCw className="animate-spin h-6 w-6 text-[#2563EB] mx-auto" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-10 bg-white border border-slate-100 rounded-2xl p-4 text-slate-400 text-sm italic">
              You haven&apos;t posted any jobs yet.
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => handleSelectJob(job)}
                  className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer relative group ${selectedJob?.id === job.id ? "bg-blue-50/50 border-[#2563EB]" : "bg-white border-slate-100 hover:shadow-sm"}`}
                >
                  <h3 className="font-bold text-slate-800 text-sm pr-12 group-hover:text-[#2563EB] transition-colors">{job.title}</h3>
                  <p className="text-slate-500 text-xs mt-1">{job.location} · {job.employment_type}</p>

                  <div className="flex gap-2 justify-end mt-4 pt-2 border-t border-slate-50">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleEditJob(job); }}
                      className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                      title="Edit posting"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteJob(job.id); }}
                      className="p-1 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete posting"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side - Candidate Review Area */}
        <div className="lg:col-span-2">
          {selectedJob ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
              <div>
                <h2 className="font-bold text-slate-800 text-lg">{selectedJob.title}</h2>
                <p className="text-slate-500 text-xs mt-0.5">Deadline: {new Date(selectedJob.deadline).toLocaleDateString()}</p>
              </div>

              <div className="border-t border-slate-50 pt-4">
                <h3 className="font-bold text-slate-700 text-sm mb-4 flex items-center gap-1.5"><Users size={16} /> Applicants ({applicants.length})</h3>

                {appsLoading ? (
                  <div className="text-center py-10">
                    <RefreshCw className="animate-spin h-6 w-6 text-[#2563EB] mx-auto" />
                  </div>
                ) : applicants.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-sm italic">
                    No applications received for this job yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applicants.map((app) => {
                      const name = `${app.user?.first_name || ""} ${app.user?.last_name || ""}`.trim();
                      return (
                        <div key={app.id} className="p-4 rounded-xl border border-slate-100 space-y-3 bg-slate-50/50">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                              <p className="font-semibold text-slate-800 text-sm">{name}</p>
                              <p className="text-xs text-slate-400">{app.user?.email}</p>
                            </div>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </div>

                          {app.cover_letter && (
                            <div className="p-3 bg-white border border-slate-100 rounded-xl text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                              <p className="font-bold text-slate-400 mb-1 text-[10px] uppercase">Cover Letter</p>
                              {app.cover_letter}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100/60">
                            <a
                              href={app.resume_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#2563EB] text-xs font-bold hover:underline"
                            >
                              <Download size={13} /> Download Resume
                            </a>

                            <div className="flex gap-2">
                              <button
                                onClick={() => handleStatusUpdate(app.id, "REVIEWING")}
                                className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg cursor-pointer"
                              >
                                Reviewing
                              </button>
                              <button
                                onClick={() => handleStatusUpdate(app.id, "ACCEPTED")}
                                className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg cursor-pointer"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleStatusUpdate(app.id, "REJECTED")}
                                className="px-2.5 py-1 text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 rounded-lg cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center py-20 text-center">
              <Eye size={40} className="text-slate-200 mb-4" />
              <p className="font-semibold text-slate-600 text-sm">Select a job posting from the left pane</p>
              <p className="text-slate-400 text-xs mt-1">Select a posting to review applicant profiles and manage their status.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
