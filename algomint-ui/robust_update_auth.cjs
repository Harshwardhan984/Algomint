const fs = require('fs');

const appTsx = 'src/App.tsx';
let appContent = fs.readFileSync(appTsx, 'utf8');

// Replace state and handler logic using regex to be robust
const newLogic = `const App: FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [paymentData, setPaymentData] = useState<EnrollData | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);

  // Derive user name from localStorage
  const userName = localStorage.getItem("algomint_user_name") || "";
  const userEmail = localStorage.getItem("algomint_user_email") || "";

  useEffect(() => {
    apiFetch('/auth/status')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(data => {
        if (data.isLoggedIn) {
          setIsLoggedIn(true);
          if (data.name) localStorage.setItem("algomint_user_name", data.name);
          if (data.email) localStorage.setItem("algomint_user_email", data.email);
        }
      })
      .catch(() => setIsLoggedIn(false))
      .finally(() => setAuthChecking(false));
  }, []);

  // Close auth modal automatically on successful login
  const handleLogin = (v: boolean, name?: string, email?: string) => {
    setIsLoggedIn(v);
    if (v) {
      setAuthOpen(false);
      if (name) localStorage.setItem("algomint_user_name", name);
      if (email) localStorage.setItem("algomint_user_email", email);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/logout', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem("algomint_user_name");
    localStorage.removeItem("algomint_user_email");
    setIsLoggedIn(false);
    setShowDashboard(false);
  };

  if (authChecking) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">Loading...</div>;
  }`;

appContent = appContent.replace(
  /const App: FC = \(\) => \{[\s\S]*?(?=\/\/ Dashboard view)/,
  newLogic + '\n\n  '
);

fs.writeFileSync(appTsx, appContent, 'utf8');
console.log('App.tsx updated');

const authTsx = 'src/AuthPage.tsx';
let authContent = fs.readFileSync(authTsx, 'utf8');

authContent = authContent.replace(/localStorage\.setItem\("token"[^;]+;\n/g, '');
authContent = authContent.replace(/const token = localStorage\.getItem\("token"\);\n/g, 'const token = "";\n');
authContent = authContent.replace(/Authorization:\s*token\s*\|\|\s*""/g, '/* Authorization handled by cookies */');

fs.writeFileSync(authTsx, authContent, 'utf8');
console.log('AuthPage.tsx updated');
