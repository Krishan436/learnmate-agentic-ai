'use strict';

/**
 * Curated course catalog for LearnMate.
 * Each domain has 3 phases: beginner, intermediate, advanced.
 */
const COURSES = {
  frontend: {
    id: 'frontend',
    label: 'Frontend Development',
    icon: '💻',
    description: 'Build beautiful, interactive web applications with HTML, CSS, JavaScript, and modern frameworks.',
    phases: {
      beginner: [
        { id: 'fe-b1', title: 'HTML & CSS Fundamentals', provider: 'freeCodeCamp', duration: '20h', url: 'https://www.freecodecamp.org/learn/responsive-web-design/', skills: ['HTML5', 'CSS3', 'Flexbox', 'Grid'] },
        { id: 'fe-b2', title: 'JavaScript Basics', provider: 'Codecademy', duration: '15h', url: 'https://www.codecademy.com/learn/introduction-to-javascript', skills: ['ES6', 'DOM', 'Events', 'Fetch API'] },
        { id: 'fe-b3', title: 'Responsive Web Design', provider: 'freeCodeCamp', duration: '10h', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', skills: ['Media Queries', 'Mobile-first', 'Accessibility'] },
      ],
      intermediate: [
        { id: 'fe-i1', title: 'React – The Complete Guide', provider: 'Udemy', duration: '48h', url: 'https://www.udemy.com/course/react-the-complete-guide-incl-redux/', skills: ['React', 'Hooks', 'Context API', 'Redux'] },
        { id: 'fe-i2', title: 'TypeScript for Beginners', provider: 'Scrimba', duration: '12h', url: 'https://scrimba.com/learn/typescript', skills: ['TypeScript', 'Interfaces', 'Generics'] },
        { id: 'fe-i3', title: 'CSS Animations & Transitions', provider: 'CSS-Tricks', duration: '8h', url: 'https://css-tricks.com/almanac/properties/a/animation/', skills: ['Keyframes', 'Transitions', 'SVG Animation'] },
      ],
      advanced: [
        { id: 'fe-a1', title: 'Next.js 14 Full Stack', provider: 'Vercel / Next.js', duration: '30h', url: 'https://nextjs.org/learn', skills: ['Next.js', 'SSR', 'App Router', 'Deployment'] },
        { id: 'fe-a2', title: 'Web Performance Optimization', provider: 'web.dev', duration: '10h', url: 'https://web.dev/learn/performance/', skills: ['Lighthouse', 'Core Web Vitals', 'Lazy Loading'] },
        { id: 'fe-a3', title: 'Testing with Jest & Cypress', provider: 'Testing Library', duration: '15h', url: 'https://testing-library.com/docs/', skills: ['Unit Testing', 'E2E Testing', 'Mocking'] },
      ],
    },
  },

  cybersecurity: {
    id: 'cybersecurity',
    label: 'Cybersecurity',
    icon: '🔒',
    description: 'Defend systems, hunt threats, and master ethical hacking across networks and applications.',
    phases: {
      beginner: [
        { id: 'cs-b1', title: 'Introduction to Cybersecurity', provider: 'Cisco NetAcad', duration: '15h', url: 'https://skillsforall.com/course/introduction-to-cybersecurity', skills: ['Security Basics', 'CIA Triad', 'Threat Landscape'] },
        { id: 'cs-b2', title: 'Linux Command Line Basics', provider: 'OverTheWire', duration: '10h', url: 'https://overthewire.org/wargames/bandit/', skills: ['Linux', 'Bash', 'File Permissions', 'Networking Commands'] },
        { id: 'cs-b3', title: 'Networking Fundamentals', provider: 'Professor Messer', duration: '20h', url: 'https://www.professormesser.com/network-plus/n10-008/', skills: ['TCP/IP', 'DNS', 'OSI Model', 'Subnetting'] },
      ],
      intermediate: [
        { id: 'cs-i1', title: 'Ethical Hacking & Pen Testing', provider: 'TryHackMe', duration: '40h', url: 'https://tryhackme.com/path/outline/jrpenetrationtester', skills: ['Reconnaissance', 'Exploitation', 'Metasploit', 'OWASP Top 10'] },
        { id: 'cs-i2', title: 'SOC Analyst Path', provider: 'TryHackMe', duration: '35h', url: 'https://tryhackme.com/path/outline/soclevel1', skills: ['SIEM', 'Log Analysis', 'Incident Response', 'Splunk'] },
        { id: 'cs-i3', title: 'Web Application Security', provider: 'PortSwigger Web Academy', duration: '25h', url: 'https://portswigger.net/web-security', skills: ['SQL Injection', 'XSS', 'CSRF', 'Burp Suite'] },
      ],
      advanced: [
        { id: 'cs-a1', title: 'Malware Analysis & Reverse Engineering', provider: 'ANY.RUN / SANS', duration: '30h', url: 'https://www.sans.org/cyber-security-courses/malware-analysis-reverse-engineering/', skills: ['IDA Pro', 'Static Analysis', 'Dynamic Analysis', 'Ghidra'] },
        { id: 'cs-a2', title: 'Cloud Security (AWS/Azure)', provider: 'CloudAcademy', duration: '25h', url: 'https://cloudacademy.com/learning-paths/cloud-security/', skills: ['IAM', 'Zero Trust', 'Cloud SIEM', 'Container Security'] },
        { id: 'cs-a3', title: 'Bug Bounty Hunting', provider: 'HackerOne', duration: '20h', url: 'https://www.hackerone.com/hackers/hacker101', skills: ['Recon', 'Vulnerability Disclosure', 'CVSS Scoring'] },
      ],
    },
  },

  uiux: {
    id: 'uiux',
    label: 'UI/UX Design',
    icon: '🎨',
    description: 'Create intuitive, beautiful user experiences through research, prototyping, and design systems.',
    phases: {
      beginner: [
        { id: 'ux-b1', title: 'Foundations of UX Design', provider: 'Google / Coursera', duration: '15h', url: 'https://www.coursera.org/learn/foundations-user-experience-design', skills: ['User Research', 'Personas', 'Empathy Maps'] },
        { id: 'ux-b2', title: 'Figma Essentials', provider: 'Figma Academy', duration: '10h', url: 'https://help.figma.com/hc/en-us/categories/360002051613', skills: ['Figma', 'Frames', 'Components', 'Auto Layout'] },
        { id: 'ux-b3', title: 'Design Thinking', provider: 'IDEO U', duration: '8h', url: 'https://www.ideou.com/pages/design-thinking', skills: ['Empathize', 'Define', 'Ideate', 'Prototype', 'Test'] },
      ],
      intermediate: [
        { id: 'ux-i1', title: 'UI Design Patterns & Systems', provider: 'Refactoring UI', duration: '12h', url: 'https://www.refactoringui.com/', skills: ['Design Systems', 'Typography', 'Color Theory', 'Spacing'] },
        { id: 'ux-i2', title: 'Prototyping & Usability Testing', provider: 'Nielsen Norman Group', duration: '15h', url: 'https://www.nngroup.com/courses/', skills: ['Wireframing', 'Prototyping', 'A/B Testing', 'Think-Aloud'] },
        { id: 'ux-i3', title: 'Interaction Design', provider: 'Interaction Design Foundation', duration: '20h', url: 'https://www.interaction-design.org/courses/interaction-design-advanced-topics', skills: ['Microinteractions', 'Animation', 'Gestalt Principles'] },
      ],
      advanced: [
        { id: 'ux-a1', title: 'Design Systems at Scale', provider: 'Figma / Storybook', duration: '18h', url: 'https://www.figma.com/resources/learn-design/', skills: ['Token System', 'Component Libraries', 'Documentation'] },
        { id: 'ux-a2', title: 'Accessibility & Inclusive Design', provider: 'Deque University', duration: '12h', url: 'https://dequeuniversity.com/', skills: ['WCAG 2.2', 'ARIA', 'Screen Readers', 'Colour Contrast'] },
        { id: 'ux-a3', title: 'UX Strategy & Leadership', provider: 'LinkedIn Learning', duration: '10h', url: 'https://www.linkedin.com/learning/ux-foundations-strategy', skills: ['Stakeholder Management', 'Metrics', 'OKRs', 'Portfolio'] },
      ],
    },
  },

  datascience: {
    id: 'datascience',
    label: 'Data Science',
    icon: '📊',
    description: 'Analyse data, build machine learning models, and extract insights that drive decisions.',
    phases: {
      beginner: [
        { id: 'ds-b1', title: 'Python for Data Science', provider: 'IBM / Coursera', duration: '20h', url: 'https://www.coursera.org/learn/python-for-applied-data-science-ai', skills: ['Python', 'NumPy', 'Pandas', 'Matplotlib'] },
        { id: 'ds-b2', title: 'Statistics & Probability', provider: 'Khan Academy', duration: '15h', url: 'https://www.khanacademy.org/math/statistics-probability', skills: ['Descriptive Stats', 'Distributions', 'Hypothesis Testing'] },
        { id: 'ds-b3', title: 'SQL for Data Analysis', provider: 'Mode Analytics', duration: '10h', url: 'https://mode.com/sql-tutorial/', skills: ['SQL', 'JOINs', 'Aggregations', 'Window Functions'] },
      ],
      intermediate: [
        { id: 'ds-i1', title: 'Machine Learning A-Z', provider: 'Udemy', duration: '44h', url: 'https://www.udemy.com/course/machinelearning/', skills: ['Regression', 'Classification', 'Clustering', 'Scikit-Learn'] },
        { id: 'ds-i2', title: 'Data Visualization with Tableau', provider: 'Tableau', duration: '12h', url: 'https://www.tableau.com/learn/training', skills: ['Dashboards', 'Charts', 'Storytelling', 'Calculated Fields'] },
        { id: 'ds-i3', title: 'Feature Engineering & EDA', provider: 'Kaggle', duration: '8h', url: 'https://www.kaggle.com/learn/feature-engineering', skills: ['EDA', 'Feature Selection', 'Encoding', 'Imputation'] },
      ],
      advanced: [
        { id: 'ds-a1', title: 'Deep Learning Specialization', provider: 'deeplearning.ai / Coursera', duration: '80h', url: 'https://www.coursera.org/specializations/deep-learning', skills: ['Neural Networks', 'CNNs', 'RNNs', 'TensorFlow'] },
        { id: 'ds-a2', title: 'Natural Language Processing', provider: 'Hugging Face', duration: '25h', url: 'https://huggingface.co/learn/nlp-course', skills: ['Transformers', 'BERT', 'Fine-Tuning', 'Tokenization'] },
        { id: 'ds-a3', title: 'MLOps: Deploying ML Models', provider: 'MLflow / AWS', duration: '20h', url: 'https://mlflow.org/', skills: ['Model Registry', 'CI/CD for ML', 'Monitoring', 'Docker'] },
      ],
    },
  },

  cloud: {
    id: 'cloud',
    label: 'Cloud Computing',
    icon: '☁️',
    description: 'Design, deploy, and manage scalable cloud infrastructure on IBM Cloud, AWS, and beyond.',
    phases: {
      beginner: [
        { id: 'cl-b1', title: 'Cloud Computing Fundamentals', provider: 'IBM SkillsBuild', duration: '10h', url: 'https://skillsbuild.org/college-students/digital-credentials/cloud-computing', skills: ['IaaS', 'PaaS', 'SaaS', 'Virtualization'] },
        { id: 'cl-b2', title: 'IBM Cloud Essentials', provider: 'IBM Training', duration: '15h', url: 'https://www.ibm.com/training/learning-journeys/cloud-practitioner', skills: ['IBM Cloud', 'Regions', 'IAM', 'Object Storage'] },
        { id: 'cl-b3', title: 'Linux for Cloud Engineers', provider: 'Linux Foundation', duration: '12h', url: 'https://training.linuxfoundation.org/training/introduction-to-linux/', skills: ['Shell Scripting', 'Cron Jobs', 'SystemD', 'Networking'] },
      ],
      intermediate: [
        { id: 'cl-i1', title: 'Docker & Containers Deep Dive', provider: 'Docker / KodeKloud', duration: '20h', url: 'https://kodekloud.com/courses/docker-for-the-absolute-beginner/', skills: ['Docker', 'Images', 'Networking', 'Compose'] },
        { id: 'cl-i2', title: 'Kubernetes for Developers', provider: 'CNCF / KodeKloud', duration: '30h', url: 'https://kubernetes.io/training/', skills: ['Pods', 'Deployments', 'Services', 'Helm'] },
        { id: 'cl-i3', title: 'Terraform & Infrastructure as Code', provider: 'HashiCorp', duration: '15h', url: 'https://developer.hashicorp.com/terraform/tutorials', skills: ['HCL', 'Providers', 'State Management', 'Modules'] },
      ],
      advanced: [
        { id: 'cl-a1', title: 'IBM watsonx.ai & Granite Models', provider: 'IBM', duration: '20h', url: 'https://www.ibm.com/watsonx', skills: ['Granite LLMs', 'Prompt Engineering', 'RAG', 'Model Tuning'] },
        { id: 'cl-a2', title: 'Cloud Security Architecture', provider: 'CISA / Cloud Security Alliance', duration: '18h', url: 'https://cloudsecurityalliance.org/education/', skills: ['Zero Trust', 'CSPM', 'CWPP', 'Secrets Management'] },
        { id: 'cl-a3', title: 'Site Reliability Engineering (SRE)', provider: 'Google SRE Book', duration: '25h', url: 'https://sre.google/books/', skills: ['SLOs', 'Error Budgets', 'On-Call', 'Post-Mortems'] },
      ],
    },
  },
};

/**
 * Returns a flat array of courses for a given domain and phase (or all phases).
 * @param {string} domainId
 * @param {'beginner'|'intermediate'|'advanced'|undefined} phase
 */
function getCoursesForDomain(domainId, phase) {
  const domain = COURSES[domainId];
  if (!domain) return [];
  if (phase) return domain.phases[phase] || [];
  return [
    ...domain.phases.beginner,
    ...domain.phases.intermediate,
    ...domain.phases.advanced,
  ];
}

function getDomain(domainId) {
  return COURSES[domainId] || null;
}

function getAllDomains() {
  return Object.values(COURSES).map(({ id, label, icon, description }) => ({ id, label, icon, description }));
}

module.exports = { COURSES, getCoursesForDomain, getDomain, getAllDomains };
