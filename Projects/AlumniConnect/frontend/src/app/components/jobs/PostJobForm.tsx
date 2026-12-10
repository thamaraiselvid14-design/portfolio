import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import { Briefcase, ArrowLeft, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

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

export default function PostJobForm({
  navigate,
  currentUser,
  jobToEdit = null,
  onComplete
}: {
  navigate: (p: Page) => void;
  currentUser: any;
  jobToEdit?: Job | null;
  onComplete?: () => void;
}) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [logo, setLogo] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-Time");
  const [department, setDepartment] = useState("Computer Science");
  const [salary, setSalary] = useState("");
  const [experience, setExperience] = useState("Entry Level");
  const [skills, setSkills] = useState("");
  const [description, setDescription] = useState("");
  const [appLink, setAppLink] = useState("");
  const [deadline, setDeadline] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const departments = ["Computer Science", "Electronics", "MBA", "Biotech", "Civil Engineering"];
  const jobTypes = ["Full-Time", "Part-Time", "Internship", "Remote", "Hybrid"];
  const experienceLevels = ["Entry Level", "1-3 Years", "3-5 Years", "5+ Years"];

  useEffect(() => {
    if (jobToEdit) {
      setTitle(jobToEdit.title);
      setCompany(jobToEdit.company);
      setLogo(jobToEdit.company_logo || "");
      setLocation(jobToEdit.location);
      setEmploymentType(jobToEdit.employment_type);
      setDepartment(jobToEdit.department);
      setSalary(jobToEdit.salary || "");
      setExperience(jobToEdit.experience || "Entry Level");
      setSkills(jobToEdit.required_skills.join(", "));
      setDescription(jobToEdit.description);
      setAppLink(jobToEdit.application_link || "");

      // format date to YYYY-MM-DD
      if (jobToEdit.deadline) {
        const d = new Date(jobToEdit.deadline);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        setDeadline(`${y}-${m}-${day}`);
      }
    }
  }, [jobToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setErrorMsg("You must be logged in to perform this action.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    const skillList = skills
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const jobData = {
      title,
      company,
      company_logo: logo || null,
      location,
      employment_type: employmentType,
      department,
      salary: salary || null,
      experience: experience || null,
      required_skills: skillList,
      description,
      application_link: appLink || null,
      deadline: new Date(deadline).toISOString(),
      posted_by: currentUser.id,
      status: "APPROVED" // Auto-approved for development simplicity
    };

    try {
      if (jobToEdit) {
        // Update Job
        const { error } = await supabase
          .from("jobs")
          .update(jobData)
          .eq("id", jobToEdit.id);

        if (error) throw error;
        setSuccessMsg("Job posting updated successfully!");
      } else {
        // Insert Job
        const { error } = await supabase
          .from("jobs")
          .insert(jobData);

        if (error) throw error;
        setSuccessMsg("Job posting created successfully!");
      }

      setTimeout(() => {
        if (onComplete) {
          onComplete();
        } else {
          navigate("jobs");
        }
      }, 1500);
    } catch (err: any) {
      setErrorMsg("Database Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header & Back Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => {
            if (onComplete) onComplete();
            else navigate("jobs");
          }}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl transition-all shadow-sm cursor-pointer"
        >
          <ArrowLeft size={16} className="text-slate-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">{jobToEdit ? "Edit Job Posting" : "Post a New Opportunity"}</h1>
          <p className="text-slate-500 text-xs mt-0.5">Share job and internship positions with students and fellow alumni.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-6">
        {/* Messages */}
        {errorMsg && (
          <div className="flex items-center gap-2.5 px-4 py-3 border border-rose-100 bg-rose-50 text-rose-700 rounded-xl text-sm font-semibold">
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="flex items-center gap-2.5 px-4 py-3 border border-emerald-100 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Title <span className="text-rose-500">*</span></label>
              <input
                type="text"
                required
                placeholder="e.g. Senior Software Engineer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Company Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Company Name <span className="text-rose-500">*</span></label>
              <input
                type="text"
                required
                placeholder="e.g. Microsoft"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Location <span className="text-rose-500">*</span></label>
              <input
                type="text"
                required
                placeholder="e.g. Remote or Bengaluru, India"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Company Logo Link */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Company Logo URL (Optional)</label>
              <input
                type="url"
                placeholder="e.g. https://domain.com/logo.png"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Employment Type */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Type <span className="text-rose-500">*</span></label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full text-sm px-3 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {jobTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Department <span className="text-rose-500">*</span></label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full text-sm px-3 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Experience Level */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Experience <span className="text-rose-500">*</span></label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full text-sm px-3 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {experienceLevels.map((x) => (
                  <option key={x} value={x}>{x}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Salary Range */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Salary Range (Optional)</label>
              <input
                type="text"
                placeholder="e.g. $80,000 - $100,000 or ₹10 - 15 LPA"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Application Deadline <span className="text-rose-500">*</span></label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          {/* External application Link */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">External Application Link (Optional)</label>
            <input
              type="url"
              placeholder="e.g. https://careers.company.com/job-post"
              value={appLink}
              onChange={(e) => setAppLink(e.target.value)}
              className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Required Skills */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Required Skills (Comma Separated) <span className="text-rose-500">*</span></label>
            <input
              type="text"
              required
              placeholder="e.g. React, TypeScript, Node.js, REST APIs"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Job Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Description <span className="text-rose-500">*</span></label>
            <textarea
              required
              rows={6}
              placeholder="Detail the roles, responsibilities, and requirements for this position..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-sm px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Controls */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-50">
            <button
              type="button"
              onClick={() => {
                if (onComplete) onComplete();
                else navigate("jobs");
              }}
              className="px-5 py-2.5 text-sm font-semibold border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {loading ? <RefreshCw className="animate-spin h-4 w-4" /> : jobToEdit ? "Update Posting" : "Publish Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
