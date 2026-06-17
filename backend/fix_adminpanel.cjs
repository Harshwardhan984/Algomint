const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'algomint-ui', 'src', 'dashboard', 'AdminPanel.tsx');
let content = fs.readFileSync(file, 'utf8');

// 1. Replace the activeTab useState
content = content.replace(
  /const \[activeTab, setActiveTab\] = useState<'enrollments' \| 'materials'>\('enrollments'\);/,
  `const [activeTab, setActiveTab] = useState<'enrollments' | 'materials' | 'attendance'>('enrollments');`
);

// 2. Insert Attendance Form State
const uploadStateRegex = /const \[uploading, setUploading\] = useState\(false\);/;
const attState = `const [uploading, setUploading] = useState(false);

  // Attendance Form State
  const [attUserId, setAttUserId] = useState('');
  const [attCourseSlug, setAttCourseSlug] = useState('python');
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [attLogin, setAttLogin] = useState('09:00 AM');
  const [attLogout, setAttLogout] = useState('05:00 PM');
  const [attHours, setAttHours] = useState('8');
  const [attStatus, setAttStatus] = useState('present');
  const [uploadingAtt, setUploadingAtt] = useState(false);
`;
content = content.replace(uploadStateRegex, attState);

// 3. Insert handleAddAttendance
const addMaterialRegex = /const handleAddMaterial = async \(e: React.FormEvent\) => \{[\s\S]*?finally \{\s*setUploading\(false\);\s*\}\s*\};/;
const attHandler = `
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
`;
// We match the handleAddMaterial function and append handleAddAttendance right after it
content = content.replace(addMaterialRegex, match => match + attHandler);

// 4. Insert the Tab Button
const tabsRegex = /Course Materials\s*<\/button>\s*<\/div>/;
const attTabBtn = `Course Materials
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={\`px-4 py-2 font-medium text-sm transition-colors rounded-t-lg \${
            activeTab === 'attendance' ? 'bg-gray-800 text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'
          }\`}
        >
          Attendance Tracking
        </button>
      </div>`;
content = content.replace(tabsRegex, attTabBtn);

// 5. Insert the Tab Content at the end
const endRegex = /    <\/div>\s*\)\;\s*\}/;
const attTabContent = `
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
`;
content = content.replace(endRegex, attTabContent);

fs.writeFileSync(file, content, 'utf8');
console.log('AdminPanel updated with Attendance tab');
