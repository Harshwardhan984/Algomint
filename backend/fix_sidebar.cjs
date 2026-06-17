const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'algomint-ui', 'src', 'dashboard', 'Dashboard.tsx');
let content = fs.readFileSync(file, 'utf8');

const regex = /<div>\s*<p className="text-xs font-semibold text-white">Algomint<\/p>\s*<p className="text-\[10px\] text-gray-500">Student Portal<\/p>\s*<\/div>\s*<\/button>[\s\S]*?<\/aside>/;

const correctSidebar = `<div>
              <p className="text-xs font-semibold text-white">Algomint</p>
              <p className="text-[10px] text-gray-500">Student Portal</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-gray-500 hover:text-white transition-colors md:hidden"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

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
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={\`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-100 \${
                activeSection === item.id
                  ? 'bg-accent/15 text-accent font-semibold'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }\`}
            >
              <span className={activeSection === item.id ? 'text-accent' : ''}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Sidebar footer — user info + logout */}
        <div className="border-t border-gray-700 p-3 space-y-2">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-gray-900">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{userName}</p>
              <p className="truncate text-[10px] text-gray-500">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-400 transition-colors hover:bg-gray-800 hover:text-red-300"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </aside>`;

content = content.replace(regex, correctSidebar);
fs.writeFileSync(file, content, 'utf8');
console.log('Sidebar repaired successfully.');
