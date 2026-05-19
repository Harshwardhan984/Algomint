/**
 * courseCatalog.cjs — Per-course training modules, assignments, assessments,
 * project milestones, and project tasks definitions.
 *
 * Each course slug maps to its full data set. Lesson IDs are unique within
 * each course (scoped by courseSlug in the database).
 */

const COURSE_TITLES = {
  'python': 'Python Programming',
  'full-stack': 'Full Stack Web Development',
  'dsa-cpp': 'DSA with C++',
  'java': 'Full Stack Java Development',
};

const COURSE_ICONS = {
  'python': '🐍',
  'full-stack': '⚡',
  'dsa-cpp': '🧮',
  'java': '☕',
};

const TRAINING_MODULES = {
  'python': [
    { id: 1, title: 'Python Basics', lessons: [
      { id: 1, title: 'Introduction to Python', type: 'video', duration: '20 min' },
      { id: 2, title: 'Variables & Data Types', type: 'video', duration: '18 min' },
      { id: 3, title: 'Control Flow Notes', type: 'pdf' },
      { id: 4, title: 'Practice: Hello Python', type: 'code' },
      { id: 5, title: 'Python Basics Quiz', type: 'quiz' },
    ]},
    { id: 2, title: 'Functions & OOP', lessons: [
      { id: 6, title: 'Functions & Lambda', type: 'video', duration: '25 min' },
      { id: 7, title: 'Classes & Objects', type: 'video', duration: '30 min' },
      { id: 8, title: 'OOP Cheat Sheet', type: 'pdf' },
      { id: 9, title: 'Practice: OOP Project', type: 'code' },
      { id: 10, title: 'OOP Quiz', type: 'quiz' },
    ]},
    { id: 3, title: 'Data Structures', lessons: [
      { id: 11, title: 'Lists, Tuples & Sets', type: 'video', duration: '28 min' },
      { id: 12, title: 'Dictionaries & Comprehensions', type: 'video', duration: '22 min' },
      { id: 13, title: 'Data Structures Notes', type: 'pdf' },
      { id: 14, title: 'Practice: Data Manipulation', type: 'code' },
      { id: 15, title: 'Assignment: Data Pipeline', type: 'assignment' },
      { id: 16, title: 'Data Structures Quiz', type: 'quiz' },
    ]},
    { id: 4, title: 'Web Dev with Flask', lessons: [
      { id: 17, title: 'Flask Introduction', type: 'video', duration: '32 min' },
      { id: 18, title: 'REST APIs with Flask', type: 'video', duration: '35 min' },
      { id: 19, title: 'Flask Deployment Notes', type: 'pdf' },
      { id: 20, title: 'Final Quiz', type: 'quiz' },
    ]},
  ],
  'full-stack': [
    { id: 1, title: 'HTML, CSS & JavaScript', lessons: [
      { id: 1, title: 'HTML5 Fundamentals', type: 'video', duration: '22 min' },
      { id: 2, title: 'CSS3 & Flexbox', type: 'video', duration: '28 min' },
      { id: 3, title: 'JavaScript Basics', type: 'video', duration: '25 min' },
      { id: 4, title: 'Frontend Cheat Sheet', type: 'pdf' },
      { id: 5, title: 'Frontend Quiz', type: 'quiz' },
    ]},
    { id: 2, title: 'React.js', lessons: [
      { id: 6, title: 'React Components & JSX', type: 'video', duration: '30 min' },
      { id: 7, title: 'State & Props', type: 'video', duration: '25 min' },
      { id: 8, title: 'React Hooks Guide', type: 'pdf' },
      { id: 9, title: 'Practice: Todo App', type: 'code' },
      { id: 10, title: 'React Quiz', type: 'quiz' },
    ]},
    { id: 3, title: 'Node.js & Express', lessons: [
      { id: 11, title: 'Node.js Introduction', type: 'video', duration: '20 min' },
      { id: 12, title: 'Express & Middleware', type: 'video', duration: '32 min' },
      { id: 13, title: 'REST API Design Notes', type: 'pdf' },
      { id: 14, title: 'Practice: Build an API', type: 'code' },
      { id: 15, title: 'Assignment: REST API', type: 'assignment' },
      { id: 16, title: 'Backend Quiz', type: 'quiz' },
    ]},
    { id: 4, title: 'Database & Deployment', lessons: [
      { id: 17, title: 'MongoDB Fundamentals', type: 'video', duration: '28 min' },
      { id: 18, title: 'Mongoose & CRUD', type: 'video', duration: '30 min' },
      { id: 19, title: 'Deployment Guide', type: 'pdf' },
      { id: 20, title: 'Final Quiz', type: 'quiz' },
    ]},
  ],
  'dsa-cpp': [
    { id: 1, title: 'C++ Fundamentals', lessons: [
      { id: 1, title: 'C++ Syntax & I/O', type: 'video', duration: '20 min' },
      { id: 2, title: 'Pointers & References', type: 'video', duration: '25 min' },
      { id: 3, title: 'C++ Cheat Sheet', type: 'pdf' },
      { id: 4, title: 'Practice: Basic Programs', type: 'code' },
      { id: 5, title: 'C++ Basics Quiz', type: 'quiz' },
    ]},
    { id: 2, title: 'Arrays & Sorting', lessons: [
      { id: 6, title: 'Arrays & Strings', type: 'video', duration: '28 min' },
      { id: 7, title: 'Sorting Algorithms', type: 'video', duration: '35 min' },
      { id: 8, title: 'Complexity Analysis Notes', type: 'pdf' },
      { id: 9, title: 'Practice: Sorting', type: 'code' },
      { id: 10, title: 'Arrays Quiz', type: 'quiz' },
    ]},
    { id: 3, title: 'Trees & Graphs', lessons: [
      { id: 11, title: 'Binary Trees', type: 'video', duration: '30 min' },
      { id: 12, title: 'Graph Representations', type: 'video', duration: '28 min' },
      { id: 13, title: 'Tree & Graph Notes', type: 'pdf' },
      { id: 14, title: 'Practice: Tree Traversal', type: 'code' },
      { id: 15, title: 'Assignment: Graph Problems', type: 'assignment' },
      { id: 16, title: 'Trees & Graphs Quiz', type: 'quiz' },
    ]},
    { id: 4, title: 'Dynamic Programming', lessons: [
      { id: 17, title: 'DP Foundations', type: 'video', duration: '35 min' },
      { id: 18, title: 'Advanced DP Patterns', type: 'video', duration: '40 min' },
      { id: 19, title: 'DP Problem Set Notes', type: 'pdf' },
      { id: 20, title: 'Final Quiz', type: 'quiz' },
    ]},
  ],
  'java': [
    { id: 1, title: 'Java Basics', lessons: [
      { id: 1, title: 'Introduction to Java', type: 'video', duration: '18 min' },
      { id: 2, title: 'Variables & Data Types', type: 'video', duration: '22 min' },
      { id: 3, title: 'Java Basics Notes', type: 'pdf' },
      { id: 4, title: 'Hello World Practice', type: 'code' },
      { id: 5, title: 'Module 1 Quiz', type: 'quiz' },
    ]},
    { id: 2, title: 'APIs & REST', lessons: [
      { id: 6, title: 'What is an API?', type: 'video', duration: '15 min' },
      { id: 7, title: 'REST Architecture', type: 'video', duration: '28 min' },
      { id: 8, title: 'REST API Cheat Sheet', type: 'pdf' },
      { id: 9, title: 'Build a REST Client', type: 'code' },
      { id: 10, title: 'API Quiz', type: 'quiz' },
    ]},
    { id: 3, title: 'Spring Boot', lessons: [
      { id: 11, title: 'Spring Boot Introduction', type: 'video', duration: '32 min' },
      { id: 12, title: 'Dependency Injection', type: 'video', duration: '25 min' },
      { id: 13, title: 'Spring Boot Notes', type: 'pdf' },
      { id: 14, title: 'Build a CRUD App', type: 'code' },
      { id: 15, title: 'Assignment: REST API', type: 'assignment' },
      { id: 16, title: 'Spring Boot Quiz', type: 'quiz' },
    ]},
    { id: 4, title: 'Databases & JPA', lessons: [
      { id: 17, title: 'SQL Foundations', type: 'video', duration: '20 min' },
      { id: 18, title: 'JPA & Hibernate', type: 'video', duration: '35 min' },
      { id: 19, title: 'Database Design Notes', type: 'pdf' },
      { id: 20, title: 'Module 4 Quiz', type: 'quiz' },
    ]},
  ],
};

const ASSIGNMENTS = {
  'python': [
    { assignmentId: 1, title: 'Build a Calculator App', module: 'Python Basics', due: '2025-07-20', description: 'Create a command-line calculator supporting basic arithmetic operations with error handling.' },
    { assignmentId: 2, title: 'OOP Mini-Project', module: 'Functions & OOP', due: '2025-07-25', description: 'Build a library management system demonstrating classes, inheritance, and polymorphism.' },
    { assignmentId: 3, title: 'Data Pipeline Script', module: 'Data Structures', due: '2025-07-30', description: 'Write a script that reads CSV data, processes it using list comprehensions, and generates a summary report.' },
    { assignmentId: 4, title: 'Flask REST API', module: 'Web Dev with Flask', due: '2025-08-05', description: 'Create a RESTful API with Flask supporting full CRUD operations and proper error responses.' },
    { assignmentId: 5, title: 'Final Python Project', module: 'Web Dev with Flask', due: '2025-08-10', description: 'Build a complete web application with Flask backend and database integration.' },
  ],
  'full-stack': [
    { assignmentId: 1, title: 'Responsive Landing Page', module: 'HTML, CSS & JavaScript', due: '2025-07-20', description: 'Build a pixel-perfect responsive landing page with CSS Grid and Flexbox.' },
    { assignmentId: 2, title: 'React Dashboard Component', module: 'React.js', due: '2025-07-25', description: 'Create a reusable dashboard widget component with props, state, and hooks.' },
    { assignmentId: 3, title: 'Express REST API', module: 'Node.js & Express', due: '2025-07-30', description: 'Build a REST API with Express.js including authentication middleware and validation.' },
    { assignmentId: 4, title: 'Database Schema Design', module: 'Database & Deployment', due: '2025-08-05', description: 'Design and implement a normalized MongoDB schema for an e-commerce platform.' },
    { assignmentId: 5, title: 'Full Stack App', module: 'Database & Deployment', due: '2025-08-10', description: 'Build and deploy a complete MERN stack application with CI/CD pipeline.' },
  ],
  'dsa-cpp': [
    { assignmentId: 1, title: 'Array Manipulation', module: 'C++ Fundamentals', due: '2025-07-20', description: 'Solve 5 array manipulation problems including rotation, searching, and merging.' },
    { assignmentId: 2, title: 'Sorting Algorithms', module: 'Arrays & Sorting', due: '2025-07-25', description: 'Implement merge sort, quick sort, and heap sort with complexity analysis.' },
    { assignmentId: 3, title: 'Binary Tree Implementation', module: 'Trees & Graphs', due: '2025-07-30', description: 'Implement BST with insert, delete, search, and all traversal methods.' },
    { assignmentId: 4, title: 'Graph Traversal', module: 'Trees & Graphs', due: '2025-08-05', description: 'Implement BFS and DFS with cycle detection and shortest path algorithms.' },
    { assignmentId: 5, title: 'DP Problem Set', module: 'Dynamic Programming', due: '2025-08-10', description: 'Solve 5 classic DP problems: knapsack, LCS, LIS, coin change, and matrix chain.' },
  ],
  'java': [
    { assignmentId: 1, title: 'Build a REST API with Spring Boot', module: 'Spring Boot', due: '2025-07-20', description: 'Create a full CRUD REST API with proper error handling and Swagger documentation.' },
    { assignmentId: 2, title: 'Java OOP Mini-Project', module: 'Java Basics', due: '2025-07-25', description: 'Demonstrate inheritance, polymorphism, and encapsulation through a library management system.' },
    { assignmentId: 3, title: 'REST Client using HttpClient', module: 'APIs & REST', due: '2025-07-30', description: 'Consume a public API and display formatted JSON results in the console.' },
    { assignmentId: 4, title: 'Spring Security Implementation', module: 'Spring Boot', due: '2025-08-05', description: 'Add JWT-based authentication to your existing Spring Boot project.' },
    { assignmentId: 5, title: 'Database Schema Design', module: 'Databases & JPA', due: '2025-08-10', description: 'Design normalized schema for an e-commerce platform with ER diagram.' },
  ],
};

const ASSESSMENTS = {
  'python': [
    { assessmentId: 1, title: 'Python Basics Quiz', type: 'mcq', module: 'Python Basics', duration: '20 min', questions: 20 },
    { assessmentId: 2, title: 'OOP Concepts Test', type: 'mcq', module: 'Functions & OOP', duration: '15 min', questions: 15 },
    { assessmentId: 3, title: 'Data Structures Challenge', type: 'coding', module: 'Data Structures', duration: '45 min', questions: 3 },
    { assessmentId: 4, title: 'Flask MCQ', type: 'mcq', module: 'Web Dev with Flask', duration: '25 min', questions: 25 },
    { assessmentId: 5, title: 'Python Coding Challenge', type: 'coding', module: 'Web Dev with Flask', duration: '60 min', questions: 2 },
    { assessmentId: 6, title: 'Final Assessment', type: 'mcq', module: 'All Modules', duration: '30 min', questions: 30 },
  ],
  'full-stack': [
    { assessmentId: 1, title: 'HTML/CSS Quiz', type: 'mcq', module: 'HTML, CSS & JS', duration: '20 min', questions: 20 },
    { assessmentId: 2, title: 'JavaScript Test', type: 'mcq', module: 'HTML, CSS & JS', duration: '15 min', questions: 15 },
    { assessmentId: 3, title: 'React Coding Challenge', type: 'coding', module: 'React.js', duration: '45 min', questions: 3 },
    { assessmentId: 4, title: 'Node.js MCQ', type: 'mcq', module: 'Node.js & Express', duration: '25 min', questions: 25 },
    { assessmentId: 5, title: 'Express API Challenge', type: 'coding', module: 'Node.js & Express', duration: '60 min', questions: 2 },
    { assessmentId: 6, title: 'Final Assessment', type: 'mcq', module: 'All Modules', duration: '30 min', questions: 30 },
  ],
  'dsa-cpp': [
    { assessmentId: 1, title: 'C++ Basics Quiz', type: 'mcq', module: 'C++ Fundamentals', duration: '20 min', questions: 20 },
    { assessmentId: 2, title: 'Arrays & Strings Test', type: 'mcq', module: 'Arrays & Sorting', duration: '15 min', questions: 15 },
    { assessmentId: 3, title: 'Sorting Challenge', type: 'coding', module: 'Arrays & Sorting', duration: '45 min', questions: 3 },
    { assessmentId: 4, title: 'Trees MCQ', type: 'mcq', module: 'Trees & Graphs', duration: '25 min', questions: 25 },
    { assessmentId: 5, title: 'Graphs Coding', type: 'coding', module: 'Trees & Graphs', duration: '60 min', questions: 2 },
    { assessmentId: 6, title: 'Final Assessment', type: 'mcq', module: 'All Modules', duration: '30 min', questions: 30 },
  ],
  'java': [
    { assessmentId: 1, title: 'Java Fundamentals Quiz', type: 'mcq', module: 'Java Basics', duration: '20 min', questions: 20 },
    { assessmentId: 2, title: 'OOP Concepts Test', type: 'mcq', module: 'Java Basics', duration: '15 min', questions: 15 },
    { assessmentId: 3, title: 'REST API Challenge', type: 'coding', module: 'APIs & REST', duration: '45 min', questions: 3 },
    { assessmentId: 4, title: 'Spring Boot MCQ', type: 'mcq', module: 'Spring Boot', duration: '25 min', questions: 25 },
    { assessmentId: 5, title: 'Build a REST Controller', type: 'coding', module: 'Spring Boot', duration: '60 min', questions: 2 },
    { assessmentId: 6, title: 'Database & JPA Quiz', type: 'mcq', module: 'Databases', duration: '20 min', questions: 20 },
  ],
};

const PROJECT_MILESTONES = {
  'python': [
    { milestoneId: 1, label: 'Requirements & Planning', date: 'June 30' },
    { milestoneId: 2, label: 'Core Python Mastery', date: 'July 7' },
    { milestoneId: 3, label: 'OOP Implementation', date: 'July 18' },
    { milestoneId: 4, label: 'Data Structures', date: 'July 25' },
    { milestoneId: 5, label: 'Flask Integration', date: 'Aug 1' },
    { milestoneId: 6, label: 'Final Delivery', date: 'Aug 10' },
  ],
  'full-stack': [
    { milestoneId: 1, label: 'Requirements & Planning', date: 'June 30' },
    { milestoneId: 2, label: 'Frontend Foundation', date: 'July 7' },
    { milestoneId: 3, label: 'React Components', date: 'July 18' },
    { milestoneId: 4, label: 'Backend API', date: 'July 25' },
    { milestoneId: 5, label: 'Database Integration', date: 'Aug 1' },
    { milestoneId: 6, label: 'Final Delivery', date: 'Aug 10' },
  ],
  'dsa-cpp': [
    { milestoneId: 1, label: 'Requirements & Planning', date: 'June 30' },
    { milestoneId: 2, label: 'C++ Mastery', date: 'July 7' },
    { milestoneId: 3, label: 'Array Problems', date: 'July 18' },
    { milestoneId: 4, label: 'Tree Algorithms', date: 'July 25' },
    { milestoneId: 5, label: 'Graph Algorithms', date: 'Aug 1' },
    { milestoneId: 6, label: 'Final Delivery', date: 'Aug 10' },
  ],
  'java': [
    { milestoneId: 1, label: 'Requirements & Planning', date: 'June 30' },
    { milestoneId: 2, label: 'UI/UX Design', date: 'July 7' },
    { milestoneId: 3, label: 'Backend API Development', date: 'July 18' },
    { milestoneId: 4, label: 'Frontend Integration', date: 'July 25' },
    { milestoneId: 5, label: 'Testing & QA', date: 'Aug 1' },
    { milestoneId: 6, label: 'Final Delivery', date: 'Aug 10' },
  ],
};

const PROJECT_TASKS = {
  'python': [
    { taskId: 1, title: 'Set up Python environment', assignee: 'You' },
    { taskId: 2, title: 'Write utility functions', assignee: 'You' },
    { taskId: 3, title: 'Design class hierarchy', assignee: 'Team' },
    { taskId: 4, title: 'Build data pipeline', assignee: 'You' },
    { taskId: 5, title: 'Create Flask app', assignee: 'Team' },
    { taskId: 6, title: 'Write unit tests', assignee: 'You' },
    { taskId: 7, title: 'Deployment & docs', assignee: 'Guide' },
  ],
  'full-stack': [
    { taskId: 1, title: 'Set up project structure', assignee: 'You' },
    { taskId: 2, title: 'Build landing page', assignee: 'You' },
    { taskId: 3, title: 'Create React components', assignee: 'Team' },
    { taskId: 4, title: 'Build Express API', assignee: 'You' },
    { taskId: 5, title: 'Design database', assignee: 'Team' },
    { taskId: 6, title: 'Write tests', assignee: 'You' },
    { taskId: 7, title: 'Deploy application', assignee: 'Guide' },
  ],
  'dsa-cpp': [
    { taskId: 1, title: 'Set up C++ IDE', assignee: 'You' },
    { taskId: 2, title: 'Implement basic programs', assignee: 'You' },
    { taskId: 3, title: 'Solve array problems', assignee: 'You' },
    { taskId: 4, title: 'Build tree library', assignee: 'Team' },
    { taskId: 5, title: 'Implement graph algorithms', assignee: 'You' },
    { taskId: 6, title: 'Practice DP problems', assignee: 'You' },
    { taskId: 7, title: 'Competition prep', assignee: 'Guide' },
  ],
  'java': [
    { taskId: 1, title: 'Set up Spring Boot project', assignee: 'You' },
    { taskId: 2, title: 'Design ER diagram', assignee: 'Team' },
    { taskId: 3, title: 'Build User auth API', assignee: 'You' },
    { taskId: 4, title: 'Dashboard UI components', assignee: 'Team' },
    { taskId: 5, title: 'Write unit tests', assignee: 'You' },
    { taskId: 6, title: 'Integrate payment gateway', assignee: 'Team' },
    { taskId: 7, title: 'Deployment & CI/CD', assignee: 'Guide' },
  ],
};

module.exports = {
  COURSE_TITLES,
  COURSE_ICONS,
  TRAINING_MODULES,
  ASSIGNMENTS,
  ASSESSMENTS,
  PROJECT_MILESTONES,
  PROJECT_TASKS,
};
