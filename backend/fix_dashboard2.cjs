const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'algomint-ui', 'src', 'dashboard', 'Dashboard.tsx');
let content = fs.readFileSync(file, 'utf8');

const regex = /const renderContent = \(\) => \{[\s\S]*?default:.*?return <DashboardHome userName=\{userName\} onNavigate=\{navigate\} activeCourse=\{activeCourse\} \/>;\s*\n\s*\}\s*\n\s*\};\s*\n/m;

const correctCode = `  const renderContent = () => {
    if (profileLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }
    switch (activeSection) {
      case 'home':        return <DashboardHome userName={userName} onNavigate={navigate} activeCourse={activeCourse} userCourses={userCourses} onSelectCourse={setActiveCourse} />;
      case 'training':    return <Training activeCourse={activeCourse} />;
      case 'assignments': return <Assignments activeCourse={activeCourse} />;
      case 'attendance':  return <Attendance activeCourse={activeCourse} />;
      case 'project':     return <Project activeCourse={activeCourse} />;
      case 'progress':    return <Progress activeCourse={activeCourse} />;
      case 'assessments': return <Assessments activeCourse={activeCourse} />;
      case 'certificates':return <Certificates activeCourse={activeCourse} />;
      case 'profile':     return <Profile />;
      case 'notifications': return <Notifications activeCourse={activeCourse} />;
      case 'admin':         return <AdminPanel />;
      default:            return <DashboardHome userName={userName} onNavigate={navigate} activeCourse={activeCourse} />;
    }
  };

`;

content = content.replace(regex, correctCode);
fs.writeFileSync(file, content, 'utf8');
console.log('Fixed renderContent logic in Dashboard.tsx');
