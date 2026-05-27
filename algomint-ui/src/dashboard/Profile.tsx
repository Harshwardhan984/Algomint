import { useState, useEffect } from "react";
import ProfileCompletionModal from "./ProfileCompletionModal";

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  courses: string[];
  batch: string;
  college: string;
  github: string;
  linkedin: string;
  bio: string;
  skills: string[];
  dob: string;
  yearOfStudy: string;
  branch: string;
  profilePhotoUrl: string;
}

const initial: ProfileData = {
  name: "Rahul Sharma",
  email: "rahul.sharma@algomint.in",
  phone: "+91 98765 43210",
  courses: [],
  batch: "Batch 2025 — July",
  college: "Pune Institute of Computer Technology",
  github: "github.com/rahulsharma",
  linkedin: "linkedin.com/in/rahulsharma",
  bio: "Passionate Java developer working on building scalable REST APIs and microservices. Currently interning at AlgoMint Technologies.",
  skills: ["Java", "Spring Boot", "REST APIs", "SQL", "Git", "React"],
  dob: "",
  yearOfStudy: "",
  branch: "",
  profilePhotoUrl: "",
};

interface SavedResume {
  name: string;
  base64: string;
}

export default function Profile() {
  const [profile, setProfile] = useState<ProfileData>(initial);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileData>(initial);
  const [newSkill, setNewSkill] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [savedResume, setSavedResume] = useState<SavedResume | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Profile Completion logic
  const [showModal, setShowModal] = useState(false);
  const [completionPercentage, setCompletionPercentage] = useState(100);

  const fetchProfileAndStatus = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    Promise.all([
      fetch("http://localhost:5000/dashboard/profile", { headers: { Authorization: token } }),
      fetch("http://localhost:5000/api/user/profile/completion-status", { headers: { Authorization: token } })
    ])
      .then(async ([profileRes, statusRes]) => {
        const profileData = await profileRes.json();
        const statusData = await statusRes.json();

        if (profileData) {
          const profileInfo = {
            name: profileData.name || "",
            email: profileData.email || "",
            phone: profileData.phone || "",
            courses: profileData.courses || [],
            batch: profileData.batch || "",
            college: profileData.college || "",
            github: profileData.github || "",
            linkedin: profileData.linkedin || "",
            bio: profileData.bio || "",
            skills: profileData.skills || [],
            dob: profileData.dob || "",
            yearOfStudy: profileData.yearOfStudy || "",
            branch: profileData.branch || "",
            profilePhotoUrl: profileData.profilePhotoUrl || "",
          };
          setProfile(profileInfo);
          setDraft(profileInfo);
          if (profileData.resumeBase64 && profileData.resumeName) {
            setSavedResume({ name: profileData.resumeName, base64: profileData.resumeBase64 });
          }
        }

        if (statusData) {
          // Changed totalFields from 9 to 7 because profilePhotoUrl and bio are now optional
          const totalFields = 7;
          const missingCount = statusData.missingFields ? statusData.missingFields.length : 0;
          const percentage = Math.round(((totalFields - missingCount) / totalFields) * 100);
          setCompletionPercentage(percentage);

          if (!statusData.isComplete) {
            setShowModal(true);
          }
        }

        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading profile:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProfileAndStatus();
  }, []);

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const save = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let resumeBase64 = savedResume?.base64 || "";
    let resumeName = savedResume?.name || "";

    if (resumeFile) {
      try {
        resumeBase64 = await toBase64(resumeFile);
        resumeName = resumeFile.name;
      } catch (err) {
        console.error("Base64 conversion error:", err);
      }
    }

    const payload = {
      ...draft,
      resumeBase64,
      resumeName,
    };

    fetch("http://localhost:5000/dashboard/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          const updatedProfile = {
            name: data.name || "",
            email: data.email || "",
            phone: data.phone || "",
            courses: data.courses || [],
            batch: data.batch || "",
            college: data.college || "",
            github: data.github || "",
            linkedin: data.linkedin || "",
            bio: data.bio || "",
            skills: data.skills || [],
            dob: data.dob || "",
            yearOfStudy: data.yearOfStudy || "",
            branch: data.branch || "",
            profilePhotoUrl: data.profilePhotoUrl || "",
          };
          setProfile(updatedProfile);
          setDraft(updatedProfile);
          if (data.resumeBase64 && data.resumeName) {
            setSavedResume({ name: data.resumeName, base64: data.resumeBase64 });
            setResumeFile(null);
          } else {
            setSavedResume(null);
          }
        }
        setEditing(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      })
      .catch((err) => console.error("Error saving profile:", err));
  };

  const removeResume = () => {
    setSavedResume(null);
    setResumeFile(null);
    // Persist this removal in the draft
  };

  const downloadResume = () => {
    if (!savedResume) return;
    const link = document.createElement("a");
    link.href = savedResume.base64;
    link.download = savedResume.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !draft.skills.includes(s)) {
      setDraft((p) => ({ ...p, skills: [...p.skills, s] }));
    }
    setNewSkill("");
  };

  const removeSkill = (skill: string) => {
    setDraft((p) => ({ ...p, skills: p.skills.filter((s) => s !== skill) }));
  };

  const field = (label: string, key: keyof ProfileData, placeholder?: string) => (
    <div>
      <label className="text-slate-400 text-xs uppercase tracking-wider block mb-1">{label}</label>
      {editing ? (
        <input
          value={draft[key] as string}
          onChange={(e) => setDraft((p) => ({ ...p, [key]: e.target.value }))}
          placeholder={placeholder}
          className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-lg px-3 py-2 text-slate-200 text-sm outline-none transition-colors"
        />
      ) : (
        <p className="text-slate-200 text-sm">{profile[key] as string || "—"}</p>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const initials = profile.name
    ? profile.name.split(" ").map((n) => n[0]).join("").slice(0, 2)
    : "ST";

  return (
    <div className="space-y-6">
      
      {/* Profile Completion Bar */}
      {completionPercentage < 100 && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white font-medium">Profile Completion</span>
            <span className="text-accent">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-2">
            <div 
              className="bg-accent h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="mt-3 text-xs text-accent hover:underline"
          >
            Complete your profile now to get full access
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Profile</h1>
          <p className="text-slate-400 mt-1 text-sm">Manage your personal information</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-green-400 text-sm flex items-center gap-1">
              ✓ Saved
            </span>
          )}
          {editing ? (
            <>
              <button
                onClick={() => { setEditing(false); setDraft(profile); }}
                className="text-sm text-slate-400 hover:text-slate-300 px-4 py-2 rounded-xl border border-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={save}
                className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl transition-colors"
              >
                Save Changes
              </button>
            </>
          ) : (
            <button
              onClick={() => { setEditing(true); setDraft(profile); }}
              className="text-sm bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-xl transition-colors"
            >
              ✏️ Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Avatar + basic */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center gap-5 flex-wrap">
          <div className="relative">
            {profile.profilePhotoUrl ? (
              <img src={profile.profilePhotoUrl} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500/40" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-indigo-600/30 border-2 border-indigo-500/40 flex items-center justify-center text-3xl font-bold text-indigo-300">
                {initials}
              </div>
            )}
          </div>
          <div>
            <p className="text-white font-bold text-xl">{profile.name}</p>
            <p className="text-slate-400 text-sm">{profile.college}</p>
            {profile.courses && profile.courses.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.courses.map((c) => (
                  <span key={c} className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded text-xs font-medium">
                    {c}
                  </span>
                ))}
              </div>
            )}
            <p className="text-slate-500 text-xs mt-1.5">{profile.batch}</p>
          </div>
        </div>
      </div>

      {/* Personal info */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {field("Full Name", "name")}
          {field("Email", "email")}
          {field("Phone", "phone")}
          {field("College", "college")}
          {field("GitHub", "github", "github.com/username")}
          {field("LinkedIn", "linkedin", "linkedin.com/in/username")}
        </div>
        <div className="mt-5">
          <label className="text-slate-400 text-xs uppercase tracking-wider block mb-1">Bio</label>
          {editing ? (
            <textarea
              value={draft.bio}
              onChange={(e) => setDraft((p) => ({ ...p, bio: e.target.value }))}
              rows={3}
              className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-lg px-3 py-2 text-slate-200 text-sm outline-none resize-none transition-colors"
            />
          ) : (
            <p className="text-slate-300 text-sm leading-relaxed">{profile.bio}</p>
          )}
        </div>
      </div>

      {/* Skills */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-4">Skills</h2>
        <div className="flex flex-wrap gap-2">
          {(editing ? draft.skills : profile.skills).map((skill) => (
            <span
              key={skill}
              className="flex items-center gap-1.5 text-sm bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full"
            >
              {skill}
              {editing && (
                <button
                  onClick={() => removeSkill(skill)}
                  className="text-indigo-400 hover:text-red-400 transition-colors text-xs leading-none"
                >
                  ×
                </button>
              )}
            </span>
          ))}
          {editing && (
            <div className="flex items-center gap-2">
              <input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addSkill()}
                placeholder="Add skill..."
                className="bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-full px-3 py-1 text-slate-200 text-sm outline-none transition-colors w-32"
              />
              <button
                onClick={addSkill}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-1 rounded-full transition-colors"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Resume */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold text-sm mb-4">Resume</h2>
        {savedResume || resumeFile ? (
          <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📄</span>
              <div>
                <p className="text-slate-200 text-sm">
                  {resumeFile ? resumeFile.name : savedResume?.name}
                </p>
                <p className="text-slate-500 text-xs">
                  {resumeFile ? `${(resumeFile.size / 1024).toFixed(0)} KB` : "Uploaded Resume"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {savedResume && (
                <button
                  onClick={downloadResume}
                  className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors"
                >
                  Download
                </button>
              )}
              <button
                onClick={removeResume}
                className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-lg transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-600 hover:border-indigo-500 rounded-xl p-8 cursor-pointer transition-colors">
            <span className="text-4xl mb-3">📁</span>
            <p className="text-slate-300 text-sm font-medium">Upload your resume</p>
            <p className="text-slate-500 text-xs mt-1">PDF up to 5MB</p>
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </label>
        )}
      </div>

      <ProfileCompletionModal
        isOpen={showModal}
        isDismissible={true} // In Situation B, it is dismissible
        initialData={profile}
        onClose={() => setShowModal(false)}
        onComplete={() => {
          setShowModal(false);
          fetchProfileAndStatus();
        }}
      />
    </div>
  );
}