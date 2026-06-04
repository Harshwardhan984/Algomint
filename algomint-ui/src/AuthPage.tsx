import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import logoImage from "../logo.png";

interface AuthPageProps {
  setIsLoggedIn: (value: boolean, name?: string, email?: string) => void;
  onClose: () => void;
}

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

const InputField = ({ id, name, type, placeholder, icon, required, disabled, value, onChange, maxLength }: InputFieldProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className="relative">
      {icon && (
        <div
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150 ${
            disabled ? "text-gray-600" : focused ? "text-accent" : "text-gray-500"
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
        disabled={disabled}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`w-full rounded-lg border py-3 ${icon ? "pl-10" : "pl-4"} pr-4 text-sm outline-none transition-colors duration-150 ${
          disabled 
            ? "bg-gray-800/50 border-gray-700/50 text-gray-500 cursor-not-allowed" 
            : `bg-gray-900 text-white placeholder:text-gray-500 ${focused ? "border-accent" : "border-gray-700 hover:border-gray-600"}`
        }`}
      />
    </div>
  );
};

const AuthPage = ({ setIsLoggedIn, onClose }: AuthPageProps) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [tempAuth, setTempAuth] = useState<{name: string, email: string} | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [showOtpInput, setShowOtpInput] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  
  const [emailValue, setEmailValue] = useState("");
  const [passwordValue, setPasswordValue] = useState("");
  const [otpValue, setOtpValue] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const sendOtpRequest = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const endpoint = isForgotPassword ? "/send-reset-otp" : "/send-signup-otp";
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailValue }),
      });
      const result = await res.json();
      if (res.ok) {
        setShowOtpInput(true);
        setTimeLeft(300); // 5 minutes
        setResendCooldown(30);
        setSuccess("OTP sent to your email!");
      } else {
        setError(result.error || "Failed to send OTP");
      }
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!emailValue) {
      setError("Please enter your email first.");
      return;
    }
    if (!passwordValue) {
      setError(isForgotPassword ? "Please enter your new password." : "Please choose a password.");
      return;
    }
    await sendOtpRequest();
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "");
    setOtpValue(val);
    if (val.length === 6) {
      setTimeout(() => {
        if (formRef.current) formRef.current.requestSubmit();
      }, 50);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries(form.entries());

    if (isOnboarding) {
      if (!data.name || !data.phone || !data.college) {
        setError("Please fill all fields.");
        setLoading(false);
        return;
      }
      const token = localStorage.getItem("token");
      try {
        const res = await fetch("http://localhost:5000/dashboard/onboard", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token || "" },
          body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) {
          setSuccess("Profile setup complete! Redirecting to dashboard...");
          setTimeout(() => setIsLoggedIn(true, data.name as string, tempAuth?.email), 1200);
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

    if (isForgotPassword) {
      if (!showOtpInput) {
        e.preventDefault();
        await sendOtpRequest();
        return;
      }
      try {
        const res = await fetch("http://localhost:5000/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailValue, otp: otpValue, newPassword: passwordValue }),
        });
        const result = await res.json();
        if (res.ok) {
          setSuccess("Password reset successfully! Redirecting to login...");
          setTimeout(() => {
            setIsForgotPassword(false);
            setIsLogin(true);
            setShowOtpInput(false);
            setOtpValue("");
            setPasswordValue("");
            setSuccess(null);
          }, 2000);
        } else {
          setError(result.error || "Failed to reset password.");
        }
      } catch {
        setError("Could not connect to server.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (isLogin) {
      try {
        const res = await fetch("http://localhost:5000/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailValue, password: passwordValue }),
        });
        const result = await res.json();
        if (res.ok && result.token) {
          localStorage.setItem("token", result.token);
          setSuccess("Welcome back! Redirecting...");
          setTimeout(() => setIsLoggedIn(true, result.name, result.email), 800);
        } else {
          setError(result.error || "Invalid credentials.");
        }
      } catch {
        setError("Could not connect to server.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // SIGNUP FLOW
    if (!showOtpInput) {
      e.preventDefault();
      await sendOtpRequest();
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "", email: emailValue, password: passwordValue, otp: otpValue }),
      });
      const result = await res.json();
      if (res.ok && result.token) {
        localStorage.setItem("token", result.token);
        setTempAuth({ name: result.name, email: result.email });
        setIsOnboarding(true);
      } else {
        setError(result.error || "Signup failed.");
      }
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setError(null);
    setSuccess(null);
    setShowOtpInput(false);
    setTimeLeft(0);
    setOtpValue("");
    setPasswordValue("");
  };

  const EmailIcon = ( <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg> );
  const LockIcon = ( <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg> );
  const UserIcon = ( <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 1 0-16 0" /></svg> );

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

              {!isForgotPassword && (
                <div className="relative mb-6 flex rounded-lg border border-gray-700 bg-gray-900 p-1">
                  <motion.div
                    className="absolute top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-md bg-gray-700"
                    animate={{ x: isLogin ? 4 : "calc(100% + 4px)" }}
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                  <button
                    type="button"
                    onClick={() => { setIsLogin(true); resetState(); }}
                    className={`relative z-10 flex-1 rounded-md py-2 text-sm font-semibold transition-colors duration-150 ${isLogin ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsLogin(false); resetState(); }}
                    className={`relative z-10 flex-1 rounded-md py-2 text-sm font-semibold transition-colors duration-150 ${!isLogin ? "text-white" : "text-gray-500 hover:text-gray-300"}`}
                  >
                    Create Account
                  </button>
                </div>
              )}

              {isForgotPassword && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white text-center">Reset Password</h3>
                  <p className="text-xs text-gray-400 text-center mt-1">Enter your email and new password to reset.</p>
                </div>
              )}

              <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="relative">
                  <InputField 
                    id="email" name="email" type="email" placeholder="Email Address" icon={EmailIcon} required 
                    disabled={showOtpInput}
                    value={emailValue}
                    onChange={(e) => setEmailValue(e.target.value)}
                  />
                  {showOtpInput && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setShowOtpInput(false);
                        setOtpValue("");
                        setTimeLeft(0);
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-accent hover:text-white"
                    >
                      Edit
                    </button>
                  )}
                </div>

                {(!showOtpInput || isForgotPassword || !isLogin) && (
                  <InputField 
                    id="password" name="password" type="password" 
                    placeholder={isForgotPassword ? "New Password" : "Password"} 
                    icon={LockIcon} required 
                    disabled={showOtpInput && !isForgotPassword && isLogin} 
                    value={passwordValue}
                    onChange={(e) => setPasswordValue(e.target.value)}
                  />
                )}
                
                <AnimatePresence mode="popLayout">
                  {showOtpInput && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, overflow: "hidden" }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <InputField 
                        id="otp" name="otp" type="text" placeholder="6-digit OTP" icon={LockIcon} required 
                        maxLength={6}
                        value={otpValue}
                        onChange={handleOtpChange}
                      />
                      <div className="mt-2 flex justify-between items-center text-xs">
                        <button 
                          type="button"
                          onClick={() => sendOtpRequest()}
                          disabled={resendCooldown > 0 || loading}
                          className={`font-semibold transition-colors ${resendCooldown > 0 || loading ? "text-gray-600 cursor-not-allowed" : "text-accent hover:text-white"}`}
                        >
                          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
                        </button>
                        <span className="text-gray-400">
                          {timeLeft > 0 ? `Valid for ${formatTime(timeLeft)}` : "OTP Expired"}
                        </span>
                      </div>
                      <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-2.5 text-center text-xs text-red-400 leading-relaxed">
                        Note: OTP might take a few seconds to minutes to arrive. If not in your inbox, please check your <span className="font-semibold text-red-300">junk or spam folder</span>.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {isLogin && !isForgotPassword && (
                  <div className="flex justify-end">
                    <button 
                      type="button" 
                      onClick={() => { setIsForgotPassword(true); resetState(); }} 
                      className="text-xs text-accent hover:text-white font-semibold transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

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

                {(!isLogin || isForgotPassword) && !showOtpInput ? (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="mt-2 flex w-full items-center justify-center rounded-lg bg-accent py-3 text-sm font-bold text-gray-900 transition-transform active:scale-[0.98] disabled:opacity-70"
                  >
                    {loading ? (
                      <svg className="h-5 w-5 animate-spin text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (isForgotPassword ? "Send Reset OTP" : "Send Verification OTP")}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading || (showOtpInput && timeLeft === 0)}
                    className="mt-2 flex w-full items-center justify-center rounded-lg bg-accent py-3 text-sm font-bold text-gray-900 transition-transform active:scale-[0.98] disabled:opacity-70"
                  >
                    {loading ? (
                      <svg className="h-5 w-5 animate-spin text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : isForgotPassword ? "Reset Password" : isLogin ? "Sign In" : "Create Account"}
                  </button>
                )}

                {isForgotPassword && (
                  <button
                    type="button"
                    onClick={() => { setIsForgotPassword(false); setIsLogin(true); resetState(); }}
                    className="mt-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
                  >
                    Back to Sign In
                  </button>
                )}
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
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Full Name</label>
                    <InputField id="name" name="name" type="text" placeholder="e.g. Rajvardhan Mane" icon={UserIcon} required />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Phone Number</label>
                    <InputField id="phone" name="phone" type="tel" placeholder="+91 xxxxx xxxxx" required />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">College / University</label>
                    <InputField id="college" name="college" type="text" placeholder="e.g. PICT, Pune" required />
                  </div>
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
                  disabled={loading}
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