"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, Plus, Trash2, Upload, CheckCircle2, AlertCircle, 
  User, GraduationCap, Briefcase, Code, HelpCircle, FileText, Sparkles 
} from "lucide-react";
import api from "@/lib/api";

interface EducationInput {
  qualification: string;
  institution: string;
  field_of_study: string;
  graduation_year: number;
  cgpa: string;
}

export default function CandidateApplicationPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params?.id;

  const [job, setJob] = useState<any>(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [personal, setPersonal] = useState({
    full_name: "",
    email: "",
    phone: "",
    current_location: "",
    linkedin_url: "",
    portfolio_url: "",
  });

  const [educationRecords, setEducationRecords] = useState<EducationInput[]>([
    { qualification: "Bachelor's", institution: "", field_of_study: "", graduation_year: 2023, cgpa: "" }
  ]);

  const [professional, setProfessional] = useState({
    current_job_title: "",
    total_experience_years: 1,
    current_company: "",
    expected_salary: "",
    notice_period: "Immediate",
    employment_status: "Employed",
  });

  const [skills, setSkills] = useState({
    skills_technical: "",
    skills_software: "",
    skills_programming: "",
    skills_ai: "",
    skills_other: "",
  });

  const [questions, setQuestions] = useState({
    why_interested: "",
    why_consider: "",
    willing_onsite: "Yes",
    available_joining_date: "Immediate",
  });

  const [cvFile, setCvFile] = useState<File | null>(null);

  useEffect(() => {
    if (jobId) {
      api.get(`/api/jobs/${jobId}`)
        .then((res) => setJob(res.data))
        .catch(() => setErrorMsg("Could not load job details"))
        .finally(() => setLoadingJob(false));
    }
  }, [jobId]);

  const handleAddEducation = () => {
    setEducationRecords([
      ...educationRecords,
      { qualification: "Bachelor's", institution: "", field_of_study: "", graduation_year: 2024, cgpa: "" }
    ]);
  };

  const handleRemoveEducation = (index: number) => {
    if (educationRecords.length > 1) {
      setEducationRecords(educationRecords.filter((_, i) => i !== index));
    }
  };

  const handleEduChange = (index: number, field: keyof EducationInput, value: any) => {
    const updated = [...educationRecords];
    updated[index] = { ...updated[index], [field]: value };
    setEducationRecords(updated);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        setErrorMsg("Only PDF files are accepted.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg("File size cannot exceed 5MB.");
        return;
      }
      setErrorMsg("");
      setCvFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvFile) {
      setErrorMsg("Please upload your PDF CV before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");

      const formData = new FormData();
      formData.append("job_id", String(jobId));
      formData.append("full_name", personal.full_name);
      formData.append("email", personal.email);
      formData.append("phone", personal.phone);
      formData.append("current_location", personal.current_location);
      if (personal.linkedin_url) formData.append("linkedin_url", personal.linkedin_url);
      if (personal.portfolio_url) formData.append("portfolio_url", personal.portfolio_url);

      formData.append("current_job_title", professional.current_job_title);
      formData.append("total_experience_years", String(professional.total_experience_years));
      if (professional.current_company) formData.append("current_company", professional.current_company);
      if (professional.expected_salary) formData.append("expected_salary", professional.expected_salary);
      formData.append("notice_period", professional.notice_period);
      formData.append("employment_status", professional.employment_status);

      formData.append("skills_technical", skills.skills_technical);
      formData.append("skills_software", skills.skills_software);
      formData.append("skills_programming", skills.skills_programming);
      formData.append("skills_ai", skills.skills_ai);
      formData.append("skills_other", skills.skills_other);

      formData.append("why_interested", questions.why_interested);
      formData.append("why_consider", questions.why_consider);
      formData.append("willing_onsite", questions.willing_onsite);
      formData.append("available_joining_date", questions.available_joining_date);

      formData.append("education_json", JSON.stringify(educationRecords));
      formData.append("cv_file", cvFile);

      await api.post("/api/applications", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || "Failed to submit application. Please check form fields.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingJob) {
    return <div className="p-12 text-center text-slate-400">Loading job details...</div>;
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-6 glass-panel rounded-3xl p-8 sm:p-12 border border-indigo-500/30">
        <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">Application Received!</h2>
        <p className="text-slate-300">
          Thank you for applying for the <span className="text-indigo-400 font-semibold">{job?.title}</span> position. Your CV and application profile have been securely saved. Our recruitment team and AI evaluation engine will review your profile shortly.
        </p>
        <div className="pt-4 flex justify-center gap-4">
          <Link href="/" className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/20">
            Back to Openings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
      
      <div className="space-y-2">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Jobs</span>
        </Link>
        <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs uppercase font-semibold text-indigo-400 tracking-wider">{job?.department}</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Apply for {job?.title}</h1>
          <p className="text-slate-400 text-xs sm:text-sm">{job?.location} • {job?.employment_type} • Min Experience: {job?.experience_required}</p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">

        <div className="glass-panel p-5 sm:p-6 lg:p-8 rounded-2xl border border-slate-800 space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <User className="w-5 h-5 text-indigo-400" />
            <span>1. Personal Information</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
              <input
                required
                type="text"
                placeholder="Jane Doe"
                value={personal.full_name}
                onChange={(e) => setPersonal({ ...personal, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
              <input
                required
                type="email"
                placeholder="jane.doe@example.com"
                value={personal.email}
                onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number *</label>
              <input
                required
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={personal.phone}
                onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current Location *</label>
              <input
                required
                type="text"
                placeholder="San Francisco, CA"
                value={personal.current_location}
                onChange={(e) => setPersonal({ ...personal, current_location: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">LinkedIn Profile (Optional)</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={personal.linkedin_url}
                onChange={(e) => setPersonal({ ...personal, linkedin_url: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Portfolio or GitHub (Optional)</label>
              <input
                type="url"
                placeholder="https://github.com/username"
                value={personal.portfolio_url}
                onChange={(e) => setPersonal({ ...personal, portfolio_url: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 sm:p-6 lg:p-8 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              <span>2. Education History</span>
            </h2>
            <button
              type="button"
              onClick={handleAddEducation}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education</span>
            </button>
          </div>

          {educationRecords.map((edu, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4 relative">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-indigo-400">Record #{idx + 1}</span>
                {educationRecords.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveEducation(idx)}
                    className="text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Qualification *</label>
                  <select
                    value={edu.qualification}
                    onChange={(e) => handleEduChange(idx, "qualification", e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-sm"
                  >
                    <option value="Bachelor's">Bachelor's Degree</option>
                    <option value="Master's">Master's Degree</option>
                    <option value="PhD">Doctorate / PhD</option>
                    <option value="Associate">Associate Degree / Diploma</option>
                    <option value="High School">High School</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">University / Institution *</label>
                  <input
                    required
                    type="text"
                    placeholder="University of California"
                    value={edu.institution}
                    onChange={(e) => handleEduChange(idx, "institution", e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Field of Study *</label>
                  <input
                    required
                    type="text"
                    placeholder="Computer Science / Software Engineering"
                    value={edu.field_of_study}
                    onChange={(e) => handleEduChange(idx, "field_of_study", e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Graduation Year *</label>
                    <input
                      required
                      type="number"
                      value={edu.graduation_year}
                      onChange={(e) => handleEduChange(idx, "graduation_year", parseInt(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">CGPA (Optional)</label>
                    <input
                      type="text"
                      placeholder="3.8 / 4.0"
                      value={edu.cgpa}
                      onChange={(e) => handleEduChange(idx, "cgpa", e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-panel p-5 sm:p-6 lg:p-8 rounded-2xl border border-slate-800 space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Briefcase className="w-5 h-5 text-indigo-400" />
            <span>3. Professional Experience</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current / Latest Job Title *</label>
              <input
                required
                type="text"
                placeholder="Software Engineer"
                value={professional.current_job_title}
                onChange={(e) => setProfessional({ ...professional, current_job_title: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Total Experience (Years) *</label>
              <input
                required
                type="number"
                step="0.5"
                min="0"
                value={professional.total_experience_years}
                onChange={(e) => setProfessional({ ...professional, total_experience_years: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current Company (Optional)</label>
              <input
                type="text"
                placeholder="Acme Corp"
                value={professional.current_company}
                onChange={(e) => setProfessional({ ...professional, current_company: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Expected Salary (Optional)</label>
              <input
                type="text"
                placeholder="$120,000 / year"
                value={professional.expected_salary}
                onChange={(e) => setProfessional({ ...professional, expected_salary: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Notice Period *</label>
              <select
                value={professional.notice_period}
                onChange={(e) => setProfessional({ ...professional, notice_period: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              >
                <option value="Immediate">Immediate</option>
                <option value="15 days">15 days</option>
                <option value="30 days">30 days</option>
                <option value="60 days">60 days</option>
                <option value="90 days">90 days</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current Employment Status *</label>
              <select
                value={professional.employment_status}
                onChange={(e) => setProfessional({ ...professional, employment_status: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              >
                <option value="Employed">Employed</option>
                <option value="Unemployed">Unemployed</option>
                <option value="Freelancer">Freelance / Contractor</option>
                <option value="Student">Student</option>
              </select>
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 sm:p-6 lg:p-8 rounded-2xl border border-slate-800 space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Code className="w-5 h-5 text-indigo-400" />
            <span>4. Skills & Expertise</span>
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Technical Skills</label>
              <input
                type="text"
                placeholder="e.g. REST APIs, SQL, System Architecture, Microservices"
                value={skills.skills_technical}
                onChange={(e) => setSkills({ ...skills, skills_technical: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Programming Languages</label>
              <input
                type="text"
                placeholder="e.g. Python, TypeScript, JavaScript, SQL"
                value={skills.skills_programming}
                onChange={(e) => setSkills({ ...skills, skills_programming: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Software & Platforms Used</label>
              <input
                type="text"
                placeholder="e.g. Next.js, FastAPI, Docker, PostgreSQL, Vercel"
                value={skills.skills_software}
                onChange={(e) => setSkills({ ...skills, skills_software: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">AI & ML Skills</label>
              <input
                type="text"
                placeholder="e.g. LLMs, Gemini API, RAG, AI Agents, PyTorch"
                value={skills.skills_ai}
                onChange={(e) => setSkills({ ...skills, skills_ai: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 sm:p-6 lg:p-8 rounded-2xl border border-slate-800 space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>5. Additional Questions</span>
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Why are you interested in this position? *</label>
              <textarea
                required
                rows={3}
                placeholder="Share what excites you about this role..."
                value={questions.why_interested}
                onChange={(e) => setQuestions({ ...questions, why_interested: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Why should we consider you? *</label>
              <textarea
                required
                rows={3}
                placeholder="Highlight your key achievements and fit..."
                value={questions.why_consider}
                onChange={(e) => setQuestions({ ...questions, why_consider: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Willing to work on-site? *</label>
                <select
                  value={questions.willing_onsite}
                  onChange={(e) => setQuestions({ ...questions, willing_onsite: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
                >
                  <option value="Yes">Yes (On-site)</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote Only">Remote Only</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Available Joining Date *</label>
                <input
                  required
                  type="text"
                  placeholder="Immediate or specific date"
                  value={questions.available_joining_date}
                  onChange={(e) => setQuestions({ ...questions, available_joining_date: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 sm:p-6 lg:p-8 rounded-2xl border border-slate-800 space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <FileText className="w-5 h-5 text-indigo-400" />
            <span>6. CV / Resume Upload (PDF Only) *</span>
          </h2>
          <div className="border-2 border-dashed border-slate-700 rounded-2xl p-4 sm:p-6 text-center space-y-3 bg-slate-900/40 hover:border-indigo-500/50 transition">
            <Upload className="w-8 sm:w-10 h-8 sm:h-10 text-indigo-400 mx-auto" />
            <div>
              <label htmlFor="cv-upload" className="cursor-pointer text-indigo-400 hover:text-indigo-300 font-semibold text-sm">
                Click to choose PDF file
              </label>
              <input
                id="cv-upload"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <p className="text-xs text-slate-400 mt-1">Accepted format: PDF (Max size: 5MB)</p>
            </div>
            {cvFile && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs max-w-full truncate">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="truncate">Selected: {cvFile.name} ({(cvFile.size / 1024 / 1024).toFixed(2)} MB)</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 disabled:opacity-50 transition flex items-center justify-center gap-2"
          >
            {submitting ? (
              <span>Submitting Application...</span>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Submit Application</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
