/**
 * DashboardHome.tsx — Main dashboard landing page.
 *
 * Shows:
 *  - Welcome section with user name, enrolled course, progress %, streak
 *  - 6 quick stats cards: Progress, Modules, Tasks, Attendance, Duration, Certs
 *  - Quick-action links to other sections
 */

import { useState, useEffect, type FC } from 'react';

interface Stats {
  trainingProgress: number;
  modulesCompleted: number;
  totalModules: number;
  tasksPending: number;
  attendanceThisMonth: number;
  internshipDaysLeft: number;
  certificatesEarned: number;
}

interface DashboardHomeProps {
  userName: string;
  onNavigate: (section: any) => void;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
  icon: React.ReactNode;
  onClick?: () => void;
}

const StatCard: FC<StatCardProps> = ({ label, value, sub, accent, icon, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`card flex flex-col gap-3 p-5 text-left transition-colors duration-150 hover:border-gray-600 ${
      accent ? 'border-accent/40 bg-accent/5' : ''
    } ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
  >
    <div className="flex items-center justify-between">
      <span className="text-gray-400">{icon}</span>
      {accent && <span className="h-2 w-2 rounded-full bg-accent" />}
    </div>
    <div>
      <p className={`text-2xl font-bold ${accent ? 'text-accent' : 'text-white'}`}>{value}</p>
      <p className="mt-0.5 text-xs font-medium text-gray-300">{label}</p>
      {sub && <p className="mt-0.5 text-[11px] text-gray-500">{sub}</p>}
    </div>
  </button>
);

// ─── Progress Ring ────────────────────────────────────────────────────────────
const ProgressRing: FC<{ pct: number; size?: number }> = ({ pct, size = 80 }) => {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#374151" strokeWidth="6" />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="#f59e0b" strokeWidth="6"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
    </svg>
  );
};

// ─── DashboardHome ────────────────────────────────────────────────────────────
const DashboardHome: FC<DashboardHomeProps> = ({ userName, onNavigate }) => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }

    fetch('http://localhost:5000/dashboard/stats', {
      headers: { Authorization: token },
    })
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const firstName = userName.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const quickActions = [
    { label: 'Mark Attendance', section: 'attendance', icon: '✅' },
    { label: 'View Training', section: 'training', icon: '📚' },
    { label: 'My Assignments', section: 'assignments', icon: '📝' },
    { label: 'My Project', section: 'project', icon: '💻' },
    { label: 'Certificates', section: 'certificates', icon: '🏆' },
    { label: 'My Profile', section: 'profile', icon: '👤' },
  ];

  return (
    <div className="space-y-6 max-w-5xl">

      {/* ── Welcome banner ── */}
      <div className="card p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">{greeting}</p>
            <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">{firstName} 👋</h1>
            <p className="mt-1.5 text-sm text-gray-400">
              Welcome back to your Algomint student portal. Keep up the momentum!
            </p>
          </div>

          {/* Progress ring */}
          {!loading && stats && (
            <div className="flex shrink-0 flex-col items-center gap-1">
              <div className="relative flex items-center justify-center">
                <ProgressRing pct={stats.trainingProgress} size={90} />
                <span className="absolute text-lg font-bold text-accent">
                  {stats.trainingProgress}%
                </span>
              </div>
              <p className="text-[11px] text-gray-500">Overall Progress</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Stats cards ── */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-28 animate-pulse bg-gray-800" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <StatCard
            label="Training Progress"
            value={`${stats.trainingProgress}%`}
            sub="of course complete"
            accent
            onClick={() => onNavigate('progress')}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            }
          />
          <StatCard
            label="Modules Completed"
            value={stats.modulesCompleted}
            sub={`of ${stats.totalModules} total`}
            onClick={() => onNavigate('training')}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            }
          />
          <StatCard
            label="Tasks Pending"
            value={stats.tasksPending}
            sub="assignments due"
            accent={stats.tasksPending > 0}
            onClick={() => onNavigate('assignments')}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            }
          />
          <StatCard
            label="Attendance"
            value={stats.attendanceThisMonth}
            sub="days this month"
            onClick={() => onNavigate('attendance')}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            }
          />
          <StatCard
            label="Days Left"
            value={stats.internshipDaysLeft}
            sub="internship duration"
            onClick={() => onNavigate('project')}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
            }
          />
          <StatCard
            label="Certificates"
            value={stats.certificatesEarned}
            sub="earned"
            onClick={() => onNavigate('certificates')}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
              </svg>
            }
          />
        </div>
      ) : (
        <div className="card p-5 text-sm text-gray-400">
          Could not load stats. Make sure the backend is running.
        </div>
      )}

      {/* ── Quick actions ── */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">Quick Actions</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((a) => (
            <button
              key={a.section}
              type="button"
              onClick={() => onNavigate(a.section as any)}
              className="card flex flex-col items-center gap-2.5 p-4 text-center transition-colors hover:border-gray-600 hover:bg-gray-800"
            >
              <span className="text-2xl">{a.icon}</span>
              <span className="text-xs font-medium text-gray-300">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};

export default DashboardHome;