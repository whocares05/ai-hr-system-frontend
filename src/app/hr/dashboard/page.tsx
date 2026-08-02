"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Users, UserPlus, Sparkles, Eye, Calendar, UserX, UserCheck, 
  Briefcase, ChevronRight, BarChart3, PlusCircle, ArrowUpRight
} from "lucide-react";
import api from "@/lib/api";

interface Stats {
  total_applications: number;
  new_applications: number;
  ai_shortlisted: number;
  under_review: number;
  interview_scheduled: number;
  rejected_candidates: number;
  hired_candidates: number;
  applications_by_job: { job_id: number; job_title: string; count: number }[];
}

export default function HRDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/applications/stats");
      setStats(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/hr/login");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-400">Loading HR dashboard analytics...</div>;
  }

  const cards = [
    { title: "Total Applications", value: stats?.total_applications || 0, icon: Users, color: "from-blue-600 to-cyan-600", text: "text-blue-400" },
    { title: "New Applications", value: stats?.new_applications || 0, icon: UserPlus, color: "from-indigo-600 to-violet-600", text: "text-indigo-400" },
    { title: "AI Shortlisted", value: stats?.ai_shortlisted || 0, icon: Sparkles, color: "from-purple-600 to-pink-600", text: "text-purple-400" },
    { title: "Under Review", value: stats?.under_review || 0, icon: Eye, color: "from-amber-600 to-yellow-600", text: "text-amber-400" },
    { title: "Interview Scheduled", value: stats?.interview_scheduled || 0, icon: Calendar, color: "from-teal-600 to-emerald-600", text: "text-teal-400" },
    { title: "Rejected", value: stats?.rejected_candidates || 0, icon: UserX, color: "from-rose-600 to-red-600", text: "text-rose-400" },
    { title: "Hired Candidates", value: stats?.hired_candidates || 0, icon: UserCheck, color: "from-emerald-600 to-green-600", text: "text-emerald-400" },
  ];

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5 sm:p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <span>HR Recruitment Overview</span>
            <Sparkles className="w-5 sm:w-6 h-5 sm:h-6 text-indigo-400 animate-pulse" />
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">Real-time candidate metrics, job openings, and AI evaluation pipeline.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <Link
            href="/hr/jobs"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700 transition"
          >
            <PlusCircle className="w-4 h-4 text-indigo-400" />
            <span>Manage Jobs</span>
          </Link>
          <Link
            href="/hr/applications"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition"
          >
            <Users className="w-4 h-4" />
            <span>View All Candidates</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="glass-card rounded-2xl p-5 border border-slate-800 relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{c.title}</span>
                <div className={`w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center ${c.text} border border-slate-800 flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-black text-white">{c.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass-panel p-5 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <span>Applications by Job Opening</span>
          </h2>
          <Link href="/hr/applications" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold">
            <span>Filter</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats?.applications_by_job.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">No active applications recorded yet.</p>
        ) : (
          <div className="space-y-4">
            {stats?.applications_by_job.map((item) => {
              const percentage = stats.total_applications > 0 
                ? Math.round((item.count / stats.total_applications) * 100) 
                : 0;
              return (
                <div key={item.job_id} className="space-y-2 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs sm:text-sm gap-1">
                    <span className="font-semibold text-slate-200 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                      {item.job_title}
                    </span>
                    <span className="font-bold text-indigo-300 self-end sm:self-auto">{item.count} applications ({percentage}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(5, percentage)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
