import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import logoImage from "../logo.png";

interface AuthPageProps {
  setIsLoggedIn: (value: boolean, name?: string, email?: string) => void;
  onClose: () => void;
}

interface InputFieldProps {
  id: string;
  name: string;
  type: string;
  placeholder: string;
  icon?: React.ReactNode;
  required?: boolean;
}

const InputField = ({ id, name, type, placeholder, icon, required }: InputFieldProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className="relative">
      {icon && (
        <div
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150 ${
            focused ? "text-accent" : "text-gray-500"
          }`}
        >
          {icon}
        </div>
      )}
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`w-full rounded-lg border bg-gray-900 py-3 ${icon ? "pl-10" : "pl-4"} pr-4 text-sm text-white placeholder:text-gray-500 outline-none transition-colors duration-150 ${
          focused ? "border-accent" : "border-gray-700 hover:border-gray-600"
        }`}
      />
    </div>
  );
};

const AuthPage = ({ setIsLoggedIn, onClose }: AuthPageProps) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Stored during signup so we can pass to setIsLoggedIn at the very end
  const [tempAuth, setTempAuth] = useState<{name: string, email: string} | null>(null);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries(form.entries());

    if (isOnboarding) {
      if (selectedCourses.length === 0 || selectedCourses.length > 3) {
        setError("Please select between 1 and 3 courses.");
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("token");
      try {
        const res = await fetch("http://localhost:5000/dashboard/onboard", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token || "" },
          body: JSON.stringify({
            ...data,
            courses: selectedCourses,
            skills: (data.skills as string).split(',').map(s => s.trim()).filter(Boolean),
          }),
        });

        const result = await res.json();
        if (res.ok) {
          setSuccess("Profile setup complete! Redirecting to dashboard...");
          setTimeout(() => setIsLoggedIn(true, tempAuth?.name, tempAuth?.email), 1200);
        } else {
          setError(result.error || "Failed to complete onboarding");
        }
      } catch {
        setError("Could not connect to server.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const url = isLogin ? "http://localhost:5000/login" : "http://localhost:5000/signup";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok && result.token) {
        localStorage.setItem("token", result.token);
        const userName = (data.name as string) || result.name || "";
        const userEmail = (data.email as string) || result.email || "";
        
        if (isLogin) {
          setSuccess("Welcome back! Redirecting…");
          setTimeout(() => setIsLoggedIn(true, userName, userEmail), 800);
        } else {
          // Signup successful - move to onboarding
          setTempAuth({ name: userName, email: userEmail });
          setIsOnboarding(true);
        }
      } else {
        setError(result.message || result.error || "Something went wrong.");
      }
    } catch {
      setError("Could not connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const toggleCourse = (slug: string) => {
    setSelectedCourses(prev => 
      prev.includes(slug) ? prev.filter(c => c !== slug) : 
      prev.length < 3 ? [...prev, slug] : prev
    );
  };

  const EmailIcon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
  );

  const LockIcon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
  );

  const UserIcon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 1 0-16 0" /></svg>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-12 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        className={`w-full ${isOnboarding ? 'max-w-2xl' : 'max-w-md'} my-auto`}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative rounded-xl border border-gray-700 bg-gray-800 p-8 md:p-10">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-700 hover:text-white"
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>

          {!isOnboarding ? (
            <>
              <div className="mb-8 flex flex-col items-center gap-3">
                <img src={logoImage} alt="Algomint Technologies" className="h-12 w-12 rounded-xl border border-gray-700 object-cover" />
                <div className="text-center">
                  <p className="text-sm font-semibold text-white">Algomint Technologies</p>
                  <p className="mt-0.5 text-xs text-gray-400">Coding & Internship Guidance</p>
                </div>
              </div>

              <div className="relative mb-6 flex rounded-lg border border-gray-700 bg-gray-900 p-1">
                <motion.div
                  className="absolute top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-md bg-gray-700"
                  animate={{ x: isLogin ? 4 : "calc(100% + 4px)" }}
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
                <button
                  type="button"
                  onClick={() => { setIsLogin(true); setError(null); setSuccess(null); }}
                  className={`relative z-10 flex-1 rounded-md py-2 text-sm font-semibold transition-colors duration-150 ${isLogin ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setIsLogin(false); setError(null); setSuccess(null); }}
                  className={`relative z-10 flex-1 rounded-md py-2 text-sm font-semibold transition-colors duration-150 ${!isLogin ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
                >
                  Create Account
                </button>
              </div>

              <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
                <AnimatePresence mode="popLayout">
                  {!isLogin && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, overflow: "hidden" }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <InputField id="name" name="name" type="text" placeholder="Full Name" icon={UserIcon} required={!isLogin} />
                    </motion.div>
                  )}
                </AnimatePresence>
                <InputField id="email" name="email" type="email" placeholder="Email Address" icon={EmailIcon} required />
                <InputField id="password" name="password" type="password" placeholder="Password" icon={LockIcon} required />

                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-lg border border-red-500/20 bg-red-500/10 p-3">
                      <p className="text-center text-xs font-medium text-red-400">{error}</p>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-lg border border-green-500/20 bg-green-500/10 p-3">
                      <p className="text-center text-xs font-medium text-green-400">{success}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center rounded-lg bg-accent py-3 text-sm font-bold text-gray-900 transition-transform active:scale-[0.98] disabled:opacity-70"
                >
                  {loading ? (
                    <svg className="h-5 w-5 animate-spin text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : isLogin ? "Sign In" : "Continue to Setup"}
                </button>
              </form>
            </>
          ) : (
            <>
              {/* ONBOARDING FLOW */}
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold text-white">Complete Your Profile</h2>
                <p className="text-gray-400 text-sm mt-1">Let's set up your dynamic dashboard</p>
              </div>

              <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Phone Number</label>
                    <InputField id="phone" name="phone" type="tel" placeholder="+91 xxxxx xxxxx" required />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">College / University</label>
                    <InputField id="college" name="college" type="text" placeholder="e.g. PICT, Pune" required />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">GitHub Profile (Optional)</label>
                    <InputField id="github" name="github" type="text" placeholder="github.com/username" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">LinkedIn Profile (Optional)</label>
                    <InputField id="linkedin" name="linkedin" type="text" placeholder="linkedin.com/in/username" />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Bio / About you</label>
                  <textarea
                    name="bio"
                    placeholder="Tell us a little bit about your goals..."
                    className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-white placeholder:text-gray-500 outline-none transition-colors focus:border-accent"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Skills (comma separated)</label>
                  <InputField id="skills" name="skills" type="text" placeholder="HTML, CSS, React, Python" />
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-2 block">Enroll in Courses (Select 1 to 3)</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {[
                      { id: 'full-stack', label: 'Full Stack Web Dev', icon: '⚡' },
                      { id: 'python', label: 'Python Programming', icon: '🐍' },
                      { id: 'dsa-cpp', label: 'DSA with C++', icon: '🧮' },
                      { id: 'java', label: 'Java Development', icon: '☕' },
                    ].map(c => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCourse(c.id)}
                        className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                          selectedCourses.includes(c.id) 
                            ? 'border-accent bg-accent/10 text-white' 
                            : 'border-gray-700 bg-gray-900 text-gray-400 hover:border-gray-500'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded flex items-center justify-center border ${
                          selectedCourses.includes(c.id) ? 'bg-accent border-accent text-gray-900' : 'border-gray-600'
                        }`}>
                          {selectedCourses.includes(c.id) && '✓'}
                        </div>
                        <span className="text-xl">{c.icon}</span>
                        <span className="text-sm font-medium">{c.label}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">* Your dashboard will automatically generate modules, projects, and assessments for these selections.</p>
                </div>

                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-lg border border-red-500/20 bg-red-500/10 p-3">
                      <p className="text-center text-xs font-medium text-red-400">{error}</p>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-lg border border-green-500/20 bg-green-500/10 p-3">
                      <p className="text-center text-xs font-medium text-green-400">{success}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={loading || selectedCourses.length === 0}
                  className="mt-2 flex w-full items-center justify-center rounded-lg bg-accent py-3 text-sm font-bold text-gray-900 transition-transform active:scale-[0.98] disabled:opacity-70"
                >
                  {loading ? (
                    <svg className="h-5 w-5 animate-spin text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : "Complete Profile Setup"}
                </button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;