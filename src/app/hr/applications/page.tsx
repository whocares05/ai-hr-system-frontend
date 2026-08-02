"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, Search, Filter, Sparkles, FileText, Download, 
  MessageSquare, X, CheckCircle2, AlertTriangle, ChevronRight, 
  GraduationCap, Briefcase, Award, AlertCircle, RefreshCw, Send
} from "lucide-react";
import api from "@/lib/api";

interface EducationRecord {
  id: number;
  qualification: string;
  institution: string;
  field_of_study: string;
  graduation_year: number;
  cgpa?: string;
}

interface InternalNote {
  id: number;
  author_name: string;
  content: string;
  created_at: string;
}

interface AIShortlistResult {
  id: number;
  match_score: number;
  recommendation: string;
  matching_qualifications: string[];
  missing_requirements: string[];
  key_strengths: string[];
  possible_concerns: string[];
  ai_summary: string;
  evaluated_at: string;
}

interface Application {
  id: number;
  job_id: number;
  job_title?: string;
  job_department?: string;
  full_name: string;
  email: string;
  phone: string;
  current_location: string;
  linkedin_url?: string;
  portfolio_url?: string;

  current_job_title: string;
  total_experience_years: number;
  current_company?: string;
  expected_salary?: string;
  notice_period: string;
  employment_status: string;

  skills_technical?: string;
  skills_software?: string;
  skills_programming?: string;
  skills_ai?: string;
  skills_other?: string;

  why_interested: string;
  why_consider: string;
  willing_onsite: string;
  available_joining_date: string;

  cv_filename: string;
  status: string;
  created_at: string;

  education_records: EducationRecord[];
  notes: InternalNote[];
  latest_ai_result?: AIShortlistResult;
}

export default function HRApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [minExp, setMinExp] = useState<string>("");

  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [evaluatingAi, setEvaluatingAi] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [addingNote, setAddingNote] = useState(false);

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, [selectedJob, selectedStatus, minExp]);

  const fetchJobs = async () => {
    try {
      const res = await api.get("/api/jobs/hr/all");
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (selectedJob) params.job_id = selectedJob;
      if (selectedStatus) params.status = selectedStatus;
      if (minExp) params.min_exp = minExp;
      if (search) params.search = search;

      const res = await api.get("/api/applications", { params });
      setApplications(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/hr/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId: number, newStatus: string) => {
    try {
      const res = await api.patch(`/api/applications/${appId}/status`, { status: newStatus });
      setApplications(applications.map((a) => (a.id === appId ? res.data : a)));
      if (selectedApp && selectedApp.id === appId) {
        setSelectedApp(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunAiEvaluation = async (appId: number) => {
    try {
      setEvaluatingAi(true);
      await api.post(`/api/ai/applications/${appId}/evaluate`);
      const res = await api.get(`/api/applications/${appId}`);
      setSelectedApp(res.data);
      fetchApplications();
    } catch (err) {
      console.error("AI Evaluation failed", err);
    } finally {
      setEvaluatingAi(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !newNoteContent.trim()) return;

    try {
      setAddingNote(true);
      await api.post(`/api/applications/${selectedApp.id}/notes`, { content: newNoteContent });
      setNewNoteContent("");
      const res = await api.get(`/api/applications/${selectedApp.id}`);
      setSelectedApp(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setAddingNote(false);
    }
  };

  const handleDownloadCv = (appId: number) => {
    const token = localStorage.getItem("hr_token");
    window.open(`${api.defaults.baseURL}/api/applications/${appId}/cv?token=${token}`, "_blank");
  };

  const statuses = [
    "New", "AI Shortlisted", "HR Review", "Interview", "Hold", "Rejected", "Selected", "Hired"
  ];

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 sm:p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-6 sm:w-7 h-6 sm:h-7 text-indigo-400" />
            <span>Candidate Applications</span>
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">Review candidates, inspect CVs, trigger AI shortlisting evaluation, and track hiring stages.</p>
        </div>
      </div>

      <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search candidate, skill, title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchApplications()}
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
            />
          </div>

          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-sm"
          >
            <option value="">All Job Openings</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>{j.title}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-sm"
          >
            <option value="">All Application Statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={minExp}
            onChange={(e) => setMinExp(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-sm"
          >
            <option value="">Any Experience</option>
            <option value="1">1+ Years Exp</option>
            <option value="2">2+ Years Exp</option>
            <option value="3">3+ Years Exp</option>
            <option value="5">5+ Years Exp</option>
          </select>

        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading candidates...</div>
      ) : applications.length === 0 ? (
        <div className="p-12 text-center glass-card rounded-2xl">
          <Users className="w-10 h-10 text-slate-500 mx-auto mb-2" />
          <p className="text-slate-300">No applications match your filter criteria.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {applications.map((app) => (
              <div key={app.id} className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-white text-lg">{app.full_name}</h3>
                    <p className="text-xs text-slate-400">{app.email} • {app.current_location}</p>
                    <p className="text-xs text-indigo-400 font-medium mt-0.5">{app.current_job_title}</p>
                  </div>
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      app.status === "Hired" || app.status === "Selected"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : app.status === "AI Shortlisted"
                        ? "bg-purple-500/10 text-purple-400 border-purple-500/30"
                        : app.status === "Rejected"
                        ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                        : "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                    }`}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s} className="bg-slate-900 text-slate-100">{s}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-800/60 text-slate-300">
                  <div>
                    <span className="text-slate-500 block">Applied Position</span>
                    <span className="font-semibold text-slate-200">{app.job_title}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Experience</span>
                    <span className="font-medium">{app.total_experience_years} Years</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    {app.latest_ai_result ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-950/80 text-purple-300 border border-purple-800/50">
                        <Sparkles className="w-3 h-3 text-purple-400" />
                        <span>{app.latest_ai_result.match_score}% Score</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 italic">Not evaluated</span>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedApp(app)}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition"
                  >
                    Review Profile
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900/80 text-xs uppercase text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Candidate</th>
                    <th className="px-6 py-4">Applied Job</th>
                    <th className="px-6 py-4">Experience</th>
                    <th className="px-6 py-4">AI Score</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-800/40 transition">
                      
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-bold text-white text-base">{app.full_name}</div>
                          <div className="text-xs text-slate-400">{app.email} • {app.current_location}</div>
                          <div className="text-xs text-indigo-400 font-medium">{app.current_job_title}</div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-200">{app.job_title}</span>
                        <div className="text-xs text-slate-500">{app.job_department}</div>
                      </td>

                      <td className="px-6 py-4 font-medium text-slate-300">
                        {app.total_experience_years} Years
                      </td>

                      <td className="px-6 py-4">
                        {app.latest_ai_result ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-950/80 text-purple-300 border border-purple-800/50">
                            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                            <span>{app.latest_ai_result.match_score}% ({app.latest_ai_result.recommendation})</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 italic">Not evaluated</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                            app.status === "Hired" || app.status === "Selected"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : app.status === "AI Shortlisted"
                              ? "bg-purple-500/10 text-purple-400 border-purple-500/30"
                              : app.status === "Rejected"
                              ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                              : "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                          }`}
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s} className="bg-slate-900 text-slate-100">{s}</option>
                          ))}
                        </select>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition"
                        >
                          Review Profile
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end p-0 sm:p-4">
          <div className="bg-slate-950 border-l sm:border border-slate-800 max-w-3xl w-full h-full sm:h-auto sm:max-h-[92vh] sm:rounded-3xl overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 shadow-2xl flex flex-col">
            
            <div className="flex items-center justify-between border-b border-slate-800 p-4 sm:p-6 bg-slate-900">
              <div>
                <span className="text-xs uppercase font-semibold text-indigo-400 tracking-wider">Candidate Profile</span>
                <h2 className="text-xl sm:text-2xl font-bold text-white">{selectedApp.full_name}</h2>
                <p className="text-xs text-slate-400">{selectedApp.email} • {selectedApp.phone} • {selectedApp.current_location}</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <h3 className="text-sm sm:text-base font-bold text-white">AI Candidate Shortlisting Breakdown</h3>
                </div>
                <button
                  onClick={() => handleRunAiEvaluation(selectedApp.id)}
                  disabled={evaluatingAi}
                  className="w-full sm:w-auto px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/20 disabled:opacity-50 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${evaluatingAi ? "animate-spin" : ""}`} />
                  <span>{evaluatingAi ? "Evaluating..." : "Re-Run AI Evaluation"}</span>
                </button>
              </div>

              {selectedApp.latest_ai_result ? (
                <div className="space-y-4 text-xs">
                  
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="text-center px-4 py-2 bg-purple-900/60 rounded-xl border border-purple-700 w-full sm:w-auto">
                      <div className="text-2xl font-black text-purple-200">{selectedApp.latest_ai_result.match_score}%</div>
                      <div className="text-[10px] text-purple-300 font-semibold uppercase">Match Score</div>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{selectedApp.latest_ai_result.recommendation}</div>
                      <p className="text-slate-300 mt-0.5">{selectedApp.latest_ai_result.ai_summary}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/40 space-y-1.5">
                      <span className="font-bold text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        Matching Qualifications
                      </span>
                      <ul className="list-disc list-inside text-slate-300 space-y-1">
                        {selectedApp.latest_ai_result.matching_qualifications.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-800/40 space-y-1.5">
                      <span className="font-bold text-rose-300 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                        Missing Requirements / Gaps
                      </span>
                      <ul className="list-disc list-inside text-slate-300 space-y-1">
                        {selectedApp.latest_ai_result.missing_requirements.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/40 space-y-1">
                      <span className="font-bold text-indigo-300">Key Strengths</span>
                      <ul className="list-disc list-inside text-slate-300">
                        {selectedApp.latest_ai_result.key_strengths.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 space-y-1">
                      <span className="font-bold text-amber-300">Possible Concerns</span>
                      <ul className="list-disc list-inside text-slate-300">
                        {selectedApp.latest_ai_result.possible_concerns.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center py-4 text-xs text-slate-400">
                  Click <strong>"Re-Run AI Evaluation"</strong> above to compare this candidate with job criteria.
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-indigo-400" />
                  Professional & Contact Summary
                </span>
                <button
                  onClick={() => handleDownloadCv(selectedApp.id)}
                  className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Preview / Download PDF CV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3 bg-slate-900/60 rounded-xl">
                <div><span className="text-slate-500">Current Title:</span> <p className="font-semibold text-slate-200">{selectedApp.current_job_title}</p></div>
                <div><span className="text-slate-500">Total Experience:</span> <p className="font-semibold text-slate-200">{selectedApp.total_experience_years} Years</p></div>
                <div><span className="text-slate-500">Notice Period:</span> <p className="font-semibold text-slate-200">{selectedApp.notice_period}</p></div>
                <div><span className="text-slate-500">Employment Status:</span> <p className="font-semibold text-slate-200">{selectedApp.employment_status}</p></div>
                <div><span className="text-slate-500">Willing On-site:</span> <p className="font-semibold text-slate-200">{selectedApp.willing_onsite}</p></div>
                <div><span className="text-slate-500">Available Date:</span> <p className="font-semibold text-slate-200">{selectedApp.available_joining_date}</p></div>
              </div>

                <div className="space-y-4">
                <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                  <GraduationCap className="w-4 h-4 text-indigo-400" />
                  Submitted Education Records ({selectedApp.education_records.length})
                </span>
                <div className="space-y-2">
                  {selectedApp.education_records.map((edu) => (
                    <div key={edu.id} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                      <div className="font-semibold text-indigo-300">{edu.qualification} in {edu.field_of_study}</div>
                      <div className="text-slate-400">{edu.institution} • Graduated {edu.graduation_year} {edu.cgpa ? `(CGPA: ${edu.cgpa})` : ""}</div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

              <div className="space-y-4 pt-4 border-t border-slate-800">
              <span className="font-bold text-white flex items-center gap-1.5 text-sm">
                <MessageSquare className="w-4 h-4 text-indigo-400" />
                HR Internal Notes ({selectedApp.notes.length})
              </span>

              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {selectedApp.notes.map((note) => (
                  <div key={note.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 font-semibold">
                      <span>{note.author_name}</span>
                      <span>{new Date(note.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-200">{note.content}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Add internal note for HR team..."
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-xs"
                />
                <button
                  type="submit"
                  disabled={addingNote}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Note</span>
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
