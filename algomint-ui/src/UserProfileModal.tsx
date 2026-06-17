import { apiFetch } from './utils/api';
/**
 * UserProfileModal.tsx — Standalone user profile overlay.
 *
 * Shows the logged-in user's personal information (name, email, phone,
 * college, bio, skills, social links, etc.) as a full-page modal accessible
 * from the navbar "My Profile" dropdown item.  This is intentionally separate
 * from the dashboard's course-scoped Profile tab.
 */

import { useState, useEffect, type FC } from 'react';
import { motion } from 'framer-motion';

interface UserProfileData {
  name: string;
  email: string;
  phone: string;
  college: string;
  github: string;
  linkedin: string;
  bio: string;
  skills: string[];
  dob: string;
  yearOfStudy: string;
  branch: string;
  batch: string;
  courses: string[];
  profilePhotoUrl: string;
}

const EMPTY: UserProfileData = {
  name: '', email: '', phone: '', college: '',
  github: '', linkedin: '', bio: '', skills: [],
  dob: '', yearOfStudy: '', branch: '', batch: '',
  courses: [], profilePhotoUrl: '',
};

interface Props {
  open: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
}

const COURSE_LABELS: Record<string, string> = {
  python: 'Python Programming',
  'dsa-cpp': 'DSA with C++',
  'full-stack': 'Full Stack Web Dev',
  java: 'Java Development',
};

const UserProfileModal: FC<Props> = ({ open, onClose, userName, userEmail }) => {
  const [profile, setProfile] = useState<UserProfileData>(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const token = "cookie";
    if (!token) { setLoading(false); return; }

    apiFetch('/dashboard/profile', {
      headers: { Authorization: token },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data) {
          setProfile({
            name: data.name || userName || '',
            email: data.email || userEmail || '',
            phone: data.phone || '',
            college: data.college || '',
            github: data.github || '',
            linkedin: data.linkedin || '',
            bio: data.bio || '',
            skills: data.skills || [],
            dob: data.dob || '',
            yearOfStudy: data.yearOfStudy || '',
            branch: data.branch || '',
            batch: data.batch || '',
            courses: data.courses || [],
            profilePhotoUrl: data.profilePhotoUrl || '',
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [open, userName, userEmail]);

  if (!open) return null;

  const initials = (profile.name || userName || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const InfoRow: FC<{ label: string; value: string; isLink?: boolean }> = ({ label, value, isLink }) => (
    <div className="flex flex-col gap-0.5">
      <span style={{
        fontSize: '10px', fontWeight: 600, textTransform: 'uppercase',
        letterSpacing: '0.08em', color: '#94a3b8',
      }}>
        {label}
      </span>
      {isLink && value ? (
        <a
          href={value.startsWith('http') ? value : `https://${value}`}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: '14px', color: '#818cf8', textDecoration: 'none' }}
          onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
          onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
        >
          {value}
        </a>
      ) : (
        <span style={{ fontSize: '14px', color: value ? '#e2e8f0' : '#475569' }}>
          {value || '—'}
        </span>
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.72)', padding: '16px',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: '520px',
          background: '#111827', border: '1px solid #374151',
          borderRadius: '16px', overflow: 'hidden',
          maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        }}
      >
        {/* ── Header with gradient ── */}
        <div style={{
          background: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 50%, #111827 100%)',
          padding: '28px 24px 20px', position: 'relative',
        }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              position: 'absolute', top: '12px', right: '12px',
              background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '8px', padding: '6px 12px',
              color: '#94a3b8', fontSize: '12px', cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
            }}
          >
            ✕ Close
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {profile.profilePhotoUrl ? (
              <img
                src={profile.profilePhotoUrl}
                alt="Profile"
                style={{
                  width: '72px', height: '72px', borderRadius: '50%',
                  objectFit: 'cover', border: '3px solid rgba(129,140,248,0.4)',
                }}
              />
            ) : (
              <div style={{
                width: '72px', height: '72px', borderRadius: '50%',
                background: 'rgba(99,102,241,0.25)',
                border: '3px solid rgba(129,140,248,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '26px', fontWeight: 700, color: '#a5b4fc',
              }}>
                {initials}
              </div>
            )}
            <div>
              <h2 style={{
                margin: 0, fontSize: '22px', fontWeight: 700, color: '#fff',
              }}>
                {profile.name || userName}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>
                {profile.email || userEmail}
              </p>
              {profile.college && (
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                  🎓 {profile.college}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Scrollable body ── */}
        <div style={{ overflowY: 'auto', padding: '20px 24px 24px', flex: 1 }}>
          {loading ? (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: '120px',
            }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                border: '3px solid #6366f1', borderTopColor: 'transparent',
                animation: 'spin 0.7s linear infinite',
              }} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Enrolled courses */}
              {profile.courses.length > 0 && (
                <div>
                  <p style={{
                    fontSize: '10px', fontWeight: 600, textTransform: 'uppercase',
                    letterSpacing: '0.08em', color: '#94a3b8', marginBottom: '8px',
                  }}>
                    Enrolled Courses
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {profile.courses.map((c) => (
                      <span
                        key={c}
                        style={{
                          background: 'rgba(99,102,241,0.15)',
                          border: '1px solid rgba(99,102,241,0.3)',
                          color: '#a5b4fc', fontSize: '12px', fontWeight: 500,
                          padding: '4px 10px', borderRadius: '20px',
                        }}
                      >
                        {COURSE_LABELS[c] || c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Personal information */}
              <div style={{
                background: 'rgba(30,41,59,0.5)', border: '1px solid #374151',
                borderRadius: '12px', padding: '16px',
              }}>
                <p style={{
                  fontSize: '13px', fontWeight: 600, color: '#fff',
                  marginBottom: '14px',
                }}>
                  Personal Information
                </p>
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                }}>
                  <InfoRow label="Full Name" value={profile.name} />
                  <InfoRow label="Email" value={profile.email} />
                  <InfoRow label="Phone" value={profile.phone} />
                  <InfoRow label="College" value={profile.college} />
                  {profile.branch && <InfoRow label="Branch" value={profile.branch} />}
                  {profile.yearOfStudy && <InfoRow label="Year of Study" value={profile.yearOfStudy} />}
                  {profile.dob && <InfoRow label="Date of Birth" value={profile.dob} />}
                  {profile.batch && <InfoRow label="Batch" value={profile.batch} />}
                </div>
              </div>

              {/* Bio */}
              {profile.bio && (
                <div style={{
                  background: 'rgba(30,41,59,0.5)', border: '1px solid #374151',
                  borderRadius: '12px', padding: '16px',
                }}>
                  <p style={{
                    fontSize: '13px', fontWeight: 600, color: '#fff',
                    marginBottom: '8px',
                  }}>
                    Bio
                  </p>
                  <p style={{
                    fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6,
                    margin: 0,
                  }}>
                    {profile.bio}
                  </p>
                </div>
              )}

              {/* Skills */}
              {profile.skills.length > 0 && (
                <div style={{
                  background: 'rgba(30,41,59,0.5)', border: '1px solid #374151',
                  borderRadius: '12px', padding: '16px',
                }}>
                  <p style={{
                    fontSize: '13px', fontWeight: 600, color: '#fff',
                    marginBottom: '10px',
                  }}>
                    Skills
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {profile.skills.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          background: 'rgba(99,102,241,0.15)',
                          border: '1px solid rgba(99,102,241,0.3)',
                          color: '#a5b4fc', fontSize: '12px',
                          padding: '4px 12px', borderRadius: '20px',
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Social links */}
              {(profile.github || profile.linkedin) && (
                <div style={{
                  background: 'rgba(30,41,59,0.5)', border: '1px solid #374151',
                  borderRadius: '12px', padding: '16px',
                }}>
                  <p style={{
                    fontSize: '13px', fontWeight: 600, color: '#fff',
                    marginBottom: '14px',
                  }}>
                    Social Links
                  </p>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
                  }}>
                    {profile.github && (
                      <InfoRow label="GitHub" value={profile.github} isLink />
                    )}
                    {profile.linkedin && (
                      <InfoRow label="LinkedIn" value={profile.linkedin} isLink />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default UserProfileModal;
