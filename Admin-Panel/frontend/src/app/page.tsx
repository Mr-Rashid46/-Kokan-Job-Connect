'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, clearTokens, getAccessToken } from '@/lib/api';
import { CheckCircle, XCircle, LogOut, Briefcase, Users, FileText, AlertTriangle } from 'lucide-react';

interface DashboardStats {
  totalUsers: number;
  totalEmployers: number;
  totalSeekers: number;
  pendingJobs: number;
  activeJobs: number;
  totalApplications: number;
  openReports: number;
}

interface PendingJob {
  id: string;
  title: string;
  taluka: string;
  district: string;
  salaryMin?: number;
  salaryMax?: number;
  createdAt: string;
  employer: { companyName: string };
  category: { nameEn: string };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingJobs, setPendingJobs] = useState<PendingJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [s, jobs] = await Promise.all([
        apiFetch<DashboardStats>('/admin/dashboard'),
        apiFetch<PendingJob[]>('/admin/jobs/pending'),
      ]);
      setStats(s);
      setPendingJobs(jobs);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAccessToken()) {
      router.push('/login');
      return;
    }
    loadData();
  }, [router]);

  const handleModerate = async (jobId: string, action: 'APPROVE' | 'REJECT') => {
    try {
      await apiFetch(`/admin/jobs/${jobId}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({
          action,
          reason: action === 'REJECT' ? 'Did not meet posting guidelines' : undefined,
        }),
      });
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Moderation failed');
    }
  };

  const handleLogout = () => {
    clearTokens();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between shadow">
        <div>
          <h1 className="text-xl font-bold">Kokan Job Connect — Admin</h1>
          <p className="text-xs text-slate-300">Raigad & Konkan Employment Ecosystem</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm bg-navy-800 hover:bg-ocean-700 px-3 py-1.5 rounded-lg"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {loading && !stats ? (
          <p className="text-slate-500">Loading real-time platform statistics...</p>
        ) : stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard icon={<Users className="w-5 h-5 text-ocean-500" />} label="Total Users" value={stats.totalUsers} />
            <StatCard icon={<Briefcase className="w-5 h-5 text-green-600" />} label="Active Jobs" value={stats.activeJobs} />
            <StatCard icon={<AlertTriangle className="w-5 h-5 text-amber-500" />} label="Pending Approval" value={stats.pendingJobs} />
            <StatCard icon={<FileText className="w-5 h-5 text-navy-800" />} label="Total Applications" value={stats.totalApplications} />
          </div>
        ) : null}

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-navy-900 mb-4">
            Pending Job Approvals ({pendingJobs.length})
          </h2>

          {pendingJobs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No pending jobs awaiting moderation.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {pendingJobs.map((job) => (
                <div key={job.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-slate-900">{job.title}</h3>
                    <p className="text-sm text-slate-600">
                      {job.employer.companyName} • {job.category.nameEn} • {job.taluka}, {job.district}
                    </p>
                    {(job.salaryMin || job.salaryMax) && (
                      <p className="text-xs text-slate-500 mt-1">
                        Salary: ₹{job.salaryMin ?? 0} - ₹{job.salaryMax ?? 0}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleModerate(job.id, 'APPROVE')}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg"
                    >
                      <CheckCircle className="w-4 h-4" /> Approve
                    </button>
                    <button
                      onClick={() => handleModerate(job.id, 'REJECT')}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
      <div className="p-3 bg-slate-100 rounded-lg">{icon}</div>
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase">{label}</p>
        <p className="text-2xl font-bold text-navy-900">{value}</p>
      </div>
    </div>
  );
}
