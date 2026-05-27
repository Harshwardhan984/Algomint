import { useState, useEffect, type FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProfileCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDismissible: boolean;
  onComplete: () => void;
  initialData: any;
}

const ProfileCompletionModal: FC<ProfileCompletionModalProps> = ({
  isOpen,
  onClose,
  isDismissible,
  onComplete,
  initialData
}) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [name, setName] = useState(initialData?.name || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [dob, setDob] = useState(initialData?.dob || '');
  const [college, setCollege] = useState(initialData?.college || '');
  const [yearOfStudy, setYearOfStudy] = useState(initialData?.yearOfStudy || '');
  const [branch, setBranch] = useState(initialData?.branch || '');
  const [bio, setBio] = useState(initialData?.bio || '');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(initialData?.profilePhotoUrl || '');
  
  // Skills state
  const [skills, setSkills] = useState<string[]>(initialData?.skills || []);
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setPhone(initialData.phone || '');
      setDob(initialData.dob || '');
      setCollege(initialData.college || '');
      setYearOfStudy(initialData.yearOfStudy || '');
      setBranch(initialData.branch || '');
      setBio(initialData.bio || '');
      setProfilePhotoUrl(initialData.profilePhotoUrl || '');
      setSkills(initialData.skills || []);
    }
  }, [initialData]);

  if (!isOpen) return null;

  const handleSaveStep = async (stepData: any, nextStep: number | 'finish') => {
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token || ''
        },
        body: JSON.stringify(stepData)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      
      setSuccessMsg('Saved successfully!');
      setTimeout(() => setSuccessMsg(''), 2000);
      
      if (nextStep === 'finish') {
        onComplete();
      } else {
        setStep(nextStep);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:5000/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: token || '' },
        body: JSON.stringify({ skip: true })
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      if (!skills.includes(skillInput.trim())) {
        setSkills([...skills, skillInput.trim()]);
      }
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (indexToRemove: number) => {
    setSkills(skills.filter((_, i) => i !== indexToRemove));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-gray-900 rounded-xl border border-gray-700 shadow-2xl overflow-hidden"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Complete Your Profile</h2>
            {isDismissible && (
              <button onClick={onClose} className="text-gray-400 hover:text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-400 mb-2">
              <span>Step {step} of 4</span>
              <span>{Math.round((step / 4) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div 
                className="bg-accent h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>

          {error && <div className="mb-4 p-3 bg-red-900/30 text-red-400 border border-red-800 rounded-lg text-sm">{error}</div>}
          {successMsg && <div className="mb-4 p-3 bg-green-900/30 text-green-400 border border-green-800 rounded-lg text-sm">{successMsg}</div>}

          <div className="min-h-[250px]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="text-lg font-semibold text-white mb-4">Basic Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                      <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Phone Number</label>
                      <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Date of Birth</label>
                      <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white" />
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end gap-3">
                    {!isDismissible && <button onClick={handleSkip} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Skip for now</button>}
                    <button 
                      onClick={() => handleSaveStep({ name, phone, dob }, 2)}
                      disabled={loading || !name || !phone || !dob}
                      className="px-6 py-2 bg-accent text-gray-900 font-semibold rounded-lg hover:bg-accent/90 disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Next'}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="text-lg font-semibold text-white mb-4">Academic Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">College / Institution Name</label>
                      <input type="text" value={college} onChange={e => setCollege(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Current Year of Study</label>
                      <select value={yearOfStudy} onChange={e => setYearOfStudy(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white">
                        <option value="">Select Year</option>
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                        <option value="Graduated">Graduated</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Branch / Degree</label>
                      <input type="text" value={branch} onChange={e => setBranch(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white" placeholder="e.g. B.Tech Computer Science" />
                    </div>
                  </div>
                  <div className="mt-6 flex justify-between">
                    <button onClick={() => setStep(1)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Back</button>
                    <button 
                      onClick={() => handleSaveStep({ college, yearOfStudy, branch }, 3)}
                      disabled={loading || !college || !yearOfStudy || !branch}
                      className="px-6 py-2 bg-accent text-gray-900 font-semibold rounded-lg hover:bg-accent/90 disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Next'}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="text-lg font-semibold text-white mb-4">Profile Photo & Bio</h3>
                  <div className="space-y-4">
                    <div>
                      {/* OPTIONAL FIELD: Label marked with (optional) bracket */}
                      <label className="block text-sm text-gray-400 mb-1">Profile Photo (optional)</label>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gray-800 border border-gray-700 overflow-hidden flex items-center justify-center">
                          {profilePhotoUrl ? (
                            <img src={profilePhotoUrl} alt="Profile" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-2xl text-gray-500">👤</span>
                          )}
                        </div>
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-800 file:text-white hover:file:bg-gray-700" />
                      </div>
                    </div>
                    <div>
                      {/* OPTIONAL FIELD: Bio section labeled as optional but retains min 30 chars warning if typed */}
                      <label className="block text-sm text-gray-400 mb-1">About Yourself (min 30 chars) (optional)</label>
                      <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white" placeholder="Tell us a bit about yourself..." />
                      <p className={`text-xs mt-1 ${bio.length === 0 ? 'text-gray-500' : bio.length >= 30 ? 'text-green-400' : 'text-red-400'}`}>
                        {bio.length > 0 ? `${bio.length}/30 characters minimum` : 'Leave blank if you wish to skip'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex justify-between">
                    <button onClick={() => setStep(2)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Back</button>
                    <button 
                      onClick={() => handleSaveStep({ profilePhotoUrl, bio }, 4)}
                      /* NEXT TOGGLE LOGIC: Proceed if fields are left empty. If bio is typed, check for min 30 chars. */
                      disabled={loading || (bio.length > 0 && bio.length < 30)}
                      className="px-6 py-2 bg-accent text-gray-900 font-semibold rounded-lg hover:bg-accent/90 disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Next'}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div key="step4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="text-lg font-semibold text-white mb-4">Your Skills</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Add Skills (Press Enter)</label>
                      <input 
                        type="text" 
                        value={skillInput} 
                        onChange={e => setSkillInput(e.target.value)} 
                        onKeyDown={handleAddSkill}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2.5 text-white" 
                        placeholder="e.g. React, Python, Data Analysis..." 
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, index) => (
                        <span key={index} className="inline-flex items-center gap-1 bg-gray-800 border border-gray-700 text-gray-300 px-3 py-1 rounded-full text-sm">
                          {skill}
                          <button onClick={() => handleRemoveSkill(index)} className="text-gray-500 hover:text-red-400">&times;</button>
                        </span>
                      ))}
                      {skills.length === 0 && <p className="text-sm text-gray-500">No skills added yet.</p>}
                    </div>
                  </div>
                  <div className="mt-6 flex justify-between">
                    <button onClick={() => setStep(3)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">Back</button>
                    <button 
                      onClick={() => handleSaveStep({ skills }, 'finish')}
                      disabled={loading || skills.length === 0}
                      className="px-6 py-2 bg-accent text-gray-900 font-semibold rounded-lg hover:bg-accent/90 disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Complete Profile'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProfileCompletionModal;
