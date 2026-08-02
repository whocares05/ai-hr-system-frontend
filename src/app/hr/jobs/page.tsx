"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Briefcase, Plus, Edit2, CheckCircle, EyeOff, XCircle, 
  Sparkles, Sliders, X, AlertCircle 
} from "lucide-react";
import api from "@/lib/api";

interface JobOpening {
  id: number;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  experience_required: string;
  min_experience_years: number;
  short_description: string;
  qualifications: string;
  skills: string;
  status: string;
  applications_count?: number;
  shortlisting_criteria?: any;
}

export default function HRJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobOpening | null>(null);

  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [experienceRequired, setExperienceRequired] = useState("2+ years");
  const [minExpYears, setMinExpYears] = useState(2.0);
  const [description, setDescription] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [skills, setSkills] = useState("");
  const [status, setStatus] = useState("published");

  const [criteria, setCriteria] = useState({
    required_education: "Bachelor's Degree",
    preferred_degree: "",
    min_experience: 2.0,
    required_skills: "",
    preferred_skills: "",
    location_preference: "",
    onsite_availability: "",
    notice_period: "",
    custom_instructions: ""
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/jobs/hr/all");
      setJobs(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/hr/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingJob(null);
    setTitle("");
    setDepartment("");
    setLocation("");
    setEmploymentType("Full-time");
    setExperienceRequired("2+ years");
    setMinExpYears(2.0);
    setDescription("");
    setQualifications("");
    setSkills("");
    setStatus("published");
    setCriteria({
      required_education: "Bachelor's Degree",
      preferred_degree: "",
      min_experience: 2.0,
      required_skills: "",
      preferred_skills: "",
      location_preference: "",
      onsite_availability: "",
      notice_period: "",
      custom_instructions: ""
    });
    setErrorMsg("");
    setModalOpen(true);
  };

  const handleOpenEditModal = (job: JobOpening) => {
    setEditingJob(job);
    setTitle(job.title);
    setDepartment(job.department);
    setLocation(job.location);
    setEmploymentType(job.employment_type);
    setExperienceRequired(job.experience_required);
    setMinExpYears(job.min_experience_years || 0);
    setDescription(job.short_description);
    setQualifications(job.qualifications);
    setSkills(job.skills);
    setStatus(job.status);
    
    if (job.shortlisting_criteria) {
      setCriteria({
        required_education: job.shortlisting_criteria.required_education || "Bachelor's Degree",
        preferred_degree: job.shortlisting_criteria.preferred_degree || "",
        min_experience: job.shortlisting_criteria.min_experience || 0,
        required_skills: job.shortlisting_criteria.required_skills || "",
        preferred_skills: job.shortlisting_criteria.preferred_skills || "",
        location_preference: job.shortlisting_criteria.location_preference || "",
        onsite_availability: job.shortlisting_criteria.onsite_availability || "",
        notice_period: job.shortlisting_criteria.notice_period || "",
        custom_instructions: job.shortlisting_criteria.custom_instructions || ""
      });
    }
    setErrorMsg("");
    setModalOpen(true);
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMsg("");

      const payload = {
        title,
        department,
        location,
        employment_type: employmentType,
        experience_required: experienceRequired,
        min_experience_years: minExpYears,
        short_description: description,
        qualifications,
        skills,
        status,
        shortlisting_criteria: criteria
      };

      if (editingJob) {
        await api.put(`/api/jobs/${editingJob.id}`, payload);
      } else {
        await api.post("/api/jobs", payload);
      }

      setModalOpen(false);
      fetchJobs();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || "Failed to save job opening");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (jobId: number, currentStatus: string) => {
    let newStatus = "published";
    if (currentStatus === "published") newStatus = "draft";
    else if (currentStatus === "draft") newStatus = "closed";

    try {
      await api.put(`/api/jobs/${jobId}`, { status: newStatus });
      fetchJobs();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 sm:p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <Briefcase className="w-6 sm:w-7 h-6 sm:h-7 text-indigo-400" />
            <span>Job Opening Management</span>
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">Create, publish, edit, and define AI shortlisting criteria per job opening.</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create Job Opening</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading job openings...</div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="glass-card rounded-2xl p-5 sm:p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold uppercase text-indigo-400 bg-indigo-950/60 px-2.5 py-1 rounded-md border border-indigo-800/40">
                    {job.department}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    job.status === "published"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      : job.status === "draft"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      : "bg-slate-800 text-slate-400 border-slate-700"
                  }`}>
                    {job.status.toUpperCase()}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white">{job.title}</h3>
                <p className="text-slate-300 text-xs sm:text-sm">{job.location} • {job.employment_type} • Exp: {job.experience_required}</p>
                <div className="text-xs text-slate-400 flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
                  <span>Applications received: <strong className="text-indigo-300">{job.applications_count || 0}</strong></span>
                  {job.shortlisting_criteria && (
                    <span className="flex items-center gap-1 text-purple-400 font-medium">
                      <Sparkles className="w-3.5 h-3.5" />
                      AI Criteria Configured
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto pt-2 md:pt-0 border-t md:border-t-0 border-slate-800/60 w-full md:w-auto justify-end">
                <button
                  onClick={() => handleToggleStatus(job.id, job.status)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-500 transition flex items-center gap-1.5"
                >
                  {job.status === "published" ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{job.status === "published" ? "Unpublish" : "Publish"}</span>
                </button>
                <button
                  onClick={() => handleOpenEditModal(job)}
                  className="px-3 py-2 rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold hover:bg-indigo-600/30 transition flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit & AI Criteria</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 shadow-2xl">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 sm:w-6 h-5 sm:h-6 text-indigo-400" />
                <span>{editingJob ? "Edit Job & AI Criteria" : "Create New Job Opening"}</span>
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveJob} className="space-y-6">

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider">Basic Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Job Title *</label>
                    <input
                      required
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Full Stack AI Engineer"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Department *</label>
                    <input
                      required
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Engineering"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Location *</label>
                    <input
                      required
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="San Francisco, CA / Remote"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Employment Type *</label>
                    <select
                      value={employmentType}
                      onChange={(e) => setEmploymentType(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Experience Required (Label) *</label>
                    <input
                      required
                      type="text"
                      value={experienceRequired}
                      onChange={(e) => setExperienceRequired(e.target.value)}
                      placeholder="2+ years"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum Experience (Numerical Years) *</label>
                    <input
                      required
                      type="number"
                      step="0.5"
                      value={minExpYears}
                      onChange={(e) => setMinExpYears(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Short Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide overview of the role..."
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Qualifications *</label>
                  <textarea
                    required
                    rows={3}
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="List required degrees, certifications..."
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Required Skills (Comma separated) *</label>
                  <input
                    required
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Python, Next.js, SQL, REST APIs"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider">AI Shortlisting Evaluation Criteria</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Required Education</label>
                    <input
                      type="text"
                      value={criteria.required_education}
                      onChange={(e) => setCriteria({ ...criteria, required_education: e.target.value })}
                      placeholder="BS in Computer Science"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Preferred Degree</label>
                    <input
                      type="text"
                      value={criteria.preferred_degree}
                      onChange={(e) => setCriteria({ ...criteria, preferred_degree: e.target.value })}
                      placeholder="MS in Computer Science or AI"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Required Technical Skills</label>
                    <input
                      type="text"
                      value={criteria.required_skills}
                      onChange={(e) => setCriteria({ ...criteria, required_skills: e.target.value })}
                      placeholder="Python, Next.js, SQL, APIs, AI agents"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Preferred Skills</label>
                    <input
                      type="text"
                      value={criteria.preferred_skills}
                      onChange={(e) => setCriteria({ ...criteria, preferred_skills: e.target.value })}
                      placeholder="RAG, Vector DBs, Production experience"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Location Preference</label>
                    <input
                      type="text"
                      value={criteria.location_preference}
                      onChange={(e) => setCriteria({ ...criteria, location_preference: e.target.value })}
                      placeholder="San Francisco / Remote"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Notice Period</label>
                    <input
                      type="text"
                      value={criteria.notice_period}
                      onChange={(e) => setCriteria({ ...criteria, notice_period: e.target.value })}
                      placeholder="Immediate to 30 days"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Instructions for AI</label>
                  <textarea
                    rows={2}
                    value={criteria.custom_instructions}
                    onChange={(e) => setCriteria({ ...criteria, custom_instructions: e.target.value })}
                    placeholder="e.g., Shortlist candidates with at least 1 year dev experience and AI agents background. Give preference to production project experience."
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/20"
                >
                  {saving ? "Saving..." : "Save Job Opening"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
