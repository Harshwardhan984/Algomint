const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'algomint-ui', 'src', 'dashboard', 'Dashboard.tsx');
let content = fs.readFileSync(file, 'utf8');

// 1. Add AdminPanel import
if (!content.includes("import AdminPanel from './AdminPanel';")) {
  content = content.replace("import ProfileCompletionModal from './ProfileCompletionModal';", "import ProfileCompletionModal from './ProfileCompletionModal';\nimport AdminPanel from './AdminPanel';");
}

// 2. Add isAdmin to DashboardProps
if (!content.includes('isAdmin?: boolean;')) {
  content = content.replace("userEmail: string;", "userEmail: string;\n  isAdmin?: boolean;");
}

// 3. Add 'admin' to Section type
if (!content.includes("| 'admin'")) {
  content = content.replace("| 'notifications';", "| 'notifications'\n  | 'admin';");
}

// 4. Update Dashboard component signature
content = content.replace(
  "const Dashboard: FC<DashboardProps> = ({ userName, userEmail, onLogout, onBackToHome }) => {",
  "const Dashboard: FC<DashboardProps> = ({ userName, userEmail, isAdmin, onLogout, onBackToHome }) => {"
);

// 5. Add AdminPanel to renderContent switch
if (!content.includes("case 'admin':")) {
  content = content.replace(
    "case 'notifications': return <Notifications activeCourse={activeCourse} />;",
    "case 'notifications': return <Notifications activeCourse={activeCourse} />;\n      case 'admin':         return <AdminPanel />;"
  );
}

// 6. Inject Admin sidebar item inside the nav items map block
const adminNavItem = `
        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={\`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-100 \${
                activeSection === 'admin'
                  ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/30'
                  : 'text-amber-500/70 hover:bg-gray-800 hover:text-amber-400'
              }\`}
            >
              <span className={activeSection === 'admin' ? 'text-amber-400' : ''}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </span>
              Admin Panel
            </button>
          )}
          {navItems.map((item) => (`;

content = content.replace(
  `        {/* Nav items */}\n        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">\n          {navItems.map((item) => (`,
  adminNavItem
);

fs.writeFileSync(file, content, 'utf8');
console.log('Dashboard.tsx updated with admin hooks.');
