const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'algomint-ui', 'src', 'dashboard', 'Attendance.tsx');
let content = fs.readFileSync(file, 'utf8');

// I will just read the file, and do a replace using regex to completely rebuild from "● Present" down to "Login History".
// Because the fuzzy matcher destroyed it, let's see what is currently there.
// We know it currently has:
//             <span className="text-xs text-green-400">● Present: {present}</span>
//         <div className="overflow-x-auto">
//           <table className="w-full text-sm">

const regex = /<span className="text-xs text-green-400">● Present: \{present\}<\/span>[\s\S]*?<div className="overflow-x-auto">/;

const replacement = `<span className="text-xs text-green-400">● Present: {present}</span>
            <span className="text-xs text-yellow-400">● Late: {late}</span>
            <span className="text-xs text-red-400">● Absent: {absent}</span>
          </div>
        </div>
      </div>

      {/* Login history table */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700">
          <h2 className="text-white font-semibold text-sm">Login History</h2>
        </div>
        <div className="overflow-x-auto">`;

content = content.replace(regex, replacement);
fs.writeFileSync(file, content, 'utf8');
console.log('Fixed Attendance.tsx');
