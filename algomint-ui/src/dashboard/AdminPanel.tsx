import { useState, useEffect } from 'react';
import { apiFetch, uploadFile } from '../utils/api';

interface Enrollment {
  _id: string;
  name: string;
  email: string;
  phone: string;
  course: string[];
  paymentStatus: string;
  createdAt: string;
}

interface Material {
  _id: string;
  courseSlug: string;
  title: string;
  url: string;
  type: string;
  createdAt: string;
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'enrollments' | 'materials' | 'attendance'>('enrollments');
  
  // Enrollments State
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);

  // Materials State
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loadingMaterials, setLoadingMaterials] = useState(true);
  
  // Material Form State
  const [courseSlug, setCourseSlug] = useState('python');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('link');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Attendance Form State
  const [attUserId, setAttUserId] = useState('');
  const [attCourseSlug, setAttCourseSlug] = useState('python');
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [attLogin, setAttLogin] = useState('09:00 AM');
  const [attLogout, setAttLogout] = useState('05:00 PM');
  const [attHours, setAttHours] = useState('8');
  const [attStatus, setAttStatus] = useState('present');
  const [uploadingAtt, setUploadingAtt] = useState(false);


  useEffect(() => {
    fetchEnrollments();
    fetchMaterials();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const res = await apiFetch('/api/admin/enrollments');
      if (res.ok) {
        const data = await res.json();
        setEnrollments(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const fetchMaterials = async () => {
    try {
      const res = await apiFetch('/api/admin/materials');
      if (res.ok) {
        const data = await res.json();
        setMaterials(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMaterials(false);
    }
  };

  const verifyPayment = async (id: string) => {
    try {
      const res = await apiFetch(`/api/admin/enrollments/${id}/verify`, { method: 'PUT' });
      if (res.ok) {
        setEnrollments(prev => prev.map(e => e._id === id ? { ...e, paymentStatus: 'verified' } : e));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteMaterial = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this material?")) return;
    try {
      const res = await apiFetch(`/api/admin/materials/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMaterials(prev => prev.filter(m => m._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let finalUrl = url;
      
      // If user selected a file, upload it to Cloudinary first
      if (file) {
        finalUrl = await uploadFile(file);
      }

      if (!finalUrl) {
        alert("Please provide a URL or upload a file.");
        setUploading(false);
        return;
      }

      const res = await apiFetch('/api/admin/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseSlug, title, type, url: finalUrl })
      });

      if (res.ok) {
        const data = await res.json();
        setMaterials([data.material, ...materials]);
        setTitle('');
        setUrl('');
        setFile(null);
        alert("Material added successfully!");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to add material.");
    } finally {
      setUploading(false);
    }
  };
  const handleAddAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attUserId) return alert("Please select a student!");
    setUploadingAtt(true);
    try {
      const res = await apiFetch('/api/admin/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: attUserId, 
          courseSlug: attCourseSlug, 
          date: attDate, 
          login: attLogin, 
          logout: attLogout, 
          hours: attHours, 
          status: attStatus 
        })
      });
      if (res.ok) {
        alert("Attendance logged successfully!");
      } else {
        alert("Failed to log attendance.");
      }
    } catch (err) {
      console.error(err);
      alert("Error logging attendance.");
    } finally {
      setUploadingAtt(false);
    }
  };


  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-4 border-b border-gray-700 pb-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Admin Portal
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-gray-700 mb-6">
        <button
          onClick={() => setActiveTab('enrollments')}
          className={`px-4 py-2 font-medium text-sm transition-colors rounded-t-lg \${
            activeTab === 'enrollments' ? 'bg-gray-800 text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          Enrollments Verification
        </button>
        <button
          onClick={() => setActiveTab('materials')}
          className={`px-4 py-2 font-medium text-sm transition-colors rounded-t-lg \${
            activeTab === 'materials' ? 'bg-gray-800 text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          Course Materials
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2 font-medium text-sm transition-colors rounded-t-lg ${
            activeTab === 'attendance' ? 'bg-gray-800 text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          Attendance Tracking
        </button>
      </div>

      {/* Enrollments Tab */}
      {activeTab === 'enrollments' && (
        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
          {loadingEnrollments ? (
            <div className="p-8 text-center text-gray-400">Loading enrollments...</div>
          ) : enrollments.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No enrollments found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-gray-900/50 text-xs text-gray-400 uppercase">
                  <tr>
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">Course</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {enrollments.map(e => (
                    <tr key={e._id} className="hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{e.name}</div>
                        <div className="text-xs text-gray-400">{e.email}</div>
                        <div className="text-xs text-gray-500">{e.phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {e.course.map(c => (
                            <span key={c} className="px-2 py-0.5 bg-gray-700 rounded text-xs">{c}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs">
                        {new Date(e.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        {e.paymentStatus === 'verified' ? (
                          <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium border border-emerald-500/20">
                            Verified
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs font-medium border border-amber-500/20">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {e.paymentStatus !== 'verified' && (
                          <button
                            onClick={() => verifyPayment(e._id)}
                            className="px-3 py-1.5 bg-accent text-gray-900 rounded-md text-xs font-semibold hover:opacity-90 transition-opacity"
                          >
                            Verify Payment
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Materials Tab */}
      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Add Material Form */}
          <div className="col-span-1 bg-gray-800 p-6 rounded-xl border border-gray-700 h-fit">
            <h2 className="text-lg font-bold text-white mb-4">Add Material</h2>
            <form onSubmit={handleAddMaterial} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Course</label>
                <select 
                  value={courseSlug} onChange={e => setCourseSlug(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                >
                  <option value="python">Python Programming</option>
                  <option value="full-stack">Full Stack Web Dev</option>
                  <option value="dsa-cpp">DSA with C++</option>
                  <option value="java">Java Development</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Title</label>
                <input 
                  type="text" required value={title} onChange={e => setTitle(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                  placeholder="e.g. React Fundamentals PDF"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Type</label>
                <select 
                  value={type} onChange={e => setType(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                >
                  <option value="link">External Link / Video</option>
                  <option value="pdf">PDF Document</option>
                  <option value="image">Image / Graphic</option>
                  <option value="other">Other File</option>
                </select>
              </div>

              {type === 'link' ? (
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">URL / Link</label>
                  <input 
                    type="url" required value={url} onChange={e => setUrl(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                    placeholder="https://..."
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Upload File</label>
                  <input 
                    type="file" required onChange={e => setFile(e.target.files?.[0] || null)}
                    className="w-full text-sm text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-gray-700 file:text-white hover:file:bg-gray-600"
                  />
                </div>
              )}

              <button 
                type="submit" disabled={uploading}
                className="w-full py-2.5 bg-accent text-gray-900 font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 text-sm"
              >
                {uploading ? 'Uploading...' : 'Add Material'}
              </button>
            </form>
          </div>

          {/* List of Materials */}
          <div className="col-span-1 md:col-span-2 space-y-4">
            {loadingMaterials ? (
              <div className="p-8 text-center text-gray-400 bg-gray-800 rounded-xl border border-gray-700">Loading materials...</div>
            ) : materials.length === 0 ? (
              <div className="p-8 text-center text-gray-400 bg-gray-800 rounded-xl border border-gray-700">No materials have been added yet.</div>
            ) : (
              materials.map(m => (
                <div key={m._id} className="flex items-center justify-between p-4 bg-gray-800 border border-gray-700 rounded-xl hover:border-gray-600 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 flex items-center justify-center bg-gray-900 rounded-lg text-lg">
                      {m.type === 'pdf' ? '📄' : m.type === 'image' ? '🖼️' : '🔗'}
                    </div>
                    <div>
                      <h3 className="text-white font-medium text-sm">{m.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] uppercase font-bold text-accent bg-accent/10 px-1.5 py-0.5 rounded">
                          {m.courseSlug}
                        </span>
                        <span className="text-xs text-gray-500">{new Date(m.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a 
                      href={m.url} target="_blank" rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-gray-700 text-white rounded text-xs hover:bg-gray-600 transition-colors"
                    >
                      View
                    </a>
                    <button 
                      onClick={() => deleteMaterial(m._id)}
                      className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded text-xs hover:bg-red-500/20 border border-transparent hover:border-red-500/30 transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {activeTab === 'attendance' && (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full max-w-2xl mx-auto">
          <h2 className="text-lg font-bold text-white mb-4">Log Student Attendance</h2>
          <form onSubmit={handleAddAttendance} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Select Student</label>
              <select 
                value={attUserId} onChange={e => setAttUserId(e.target.value)} required
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
              >
                <option value="">-- Choose a student --</option>
                {enrollments.map(e => (
                  <option key={e._id} value={e._id}>{e.name} ({e.email})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Course</label>
                <select 
                  value={attCourseSlug} onChange={e => setAttCourseSlug(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                >
                  <option value="python">Python Programming</option>
                  <option value="full-stack">Full Stack Web Dev</option>
                  <option value="dsa-cpp">DSA with C++</option>
                  <option value="java">Java Development</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Date</label>
                <input 
                  type="date" required value={attDate} onChange={e => setAttDate(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Login Time</label>
                <input 
                  type="text" value={attLogin} onChange={e => setAttLogin(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                  placeholder="09:00 AM"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Logout Time</label>
                <input 
                  type="text" value={attLogout} onChange={e => setAttLogout(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                  placeholder="05:00 PM"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Hours</label>
                <input 
                  type="number" value={attHours} onChange={e => setAttHours(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Status</label>
              <select 
                value={attStatus} onChange={e => setAttStatus(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent"
              >
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="absent">Absent</option>
              </select>
            </div>
            <button 
              type="submit" disabled={uploadingAtt}
              className="w-full py-2.5 bg-accent text-gray-900 font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 text-sm mt-4"
            >
              {uploadingAtt ? 'Logging...' : 'Log Attendance'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

