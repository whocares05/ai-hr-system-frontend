"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, MapPin, Briefcase, Clock, Sparkles, ChevronRight, Layers } from "lucide-react";
import api from "@/lib/api";

interface JobOpening {
  id: number;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  experience_required: string;
  short_description: string;
  qualifications: string;
  skills: string;
  created_at: string;
}

export default function CareersPage() {
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("");

  useEffect(() => {
    fetchJobs();
  }, [selectedDept]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (selectedDept) params.department = selectedDept;
      const res = await api.get("/api/jobs", { params });
      setJobs(res.data);
    } catch (err) {
      console.error("Failed to load jobs", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const query = search.toLowerCase();
    return (
      job.title.toLowerCase().includes(query) ||
      job.short_description.toLowerCase().includes(query) ||
      job.skills.toLowerCase().includes(query) ||
      job.department.toLowerCase().includes(query)
    );
  });

  const departments = Array.from(new Set(jobs.map((j) => j.department)));

  return (
    <div className="space-y-10">

      <section className="relative overflow-hidden rounded-3xl glass-panel p-5 sm:p-8 lg:p-12 border border-indigo-500/20 shadow-2xl shadow-indigo-950/50">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Driven Hiring Platform</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Build Your Career with <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-purple-400 bg-clip-text text-transparent">Next-Gen Tech</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Explore open opportunities and join a high-impact team. Submit your application in minutes and get evaluated instantly by our AI matching engine.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search job title, skills, or keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-900/80 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
              />
            </div>

            {departments.length > 0 && (
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full sm:w-auto px-4 py-3 bg-slate-900/80 border border-slate-700/80 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Briefcase className="w-5 sm:w-6 h-5 sm:h-6 text-indigo-400" />
            <span>Available Openings ({filteredJobs.length})</span>
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-2xl glass-card animate-pulse" />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-2xl p-8">
            <Layers className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-slate-300">No job openings found</h3>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your search keywords or department filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:border-indigo-500/40 transition group"
              >
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                        {job.department}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-indigo-300 transition">
                        {job.title}
                      </h3>
                    </div>
                    <span className="self-start px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700 whitespace-nowrap">
                      {job.employment_type}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Exp: {job.experience_required}
                    </span>
                  </div>

                  <p className="text-slate-300 text-sm line-clamp-3 leading-relaxed">
                    {job.short_description}
                  </p>

                  {job.skills && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.skills.split(",").slice(0, 5).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-xs bg-indigo-950/60 text-indigo-200 border border-indigo-800/40"
                        >
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">Active Listing</span>
                  <Link
                    href={`/jobs/${job.id}/apply`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 transition group-hover:translate-x-0.5"
                  >
                    <span>Apply Now</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
