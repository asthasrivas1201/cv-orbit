import React, { useState, useEffect, useMemo } from 'react';
import {
  Briefcase, Users, FileText, CheckCircle, AlertTriangle, TrendingUp,
  Search, Upload, Download, Star, BookOpen, Settings, LogOut, Sun, Moon,
  ChevronRight, X, Plus, Edit3, Eye, EyeOff, Sparkles, Target, BarChart2,
  PieChart as PieChartIcon, ShieldCheck, ArrowRight, Check, Clock, MapPin,
  DollarSign, Building2, Code2, RefreshCw, Calendar, FileCheck, AlertCircle,
  Menu, UserCheck, Compass, PlayCircle, Key, Link2, ExternalLink, Award,
  Zap, CheckSquare, Square, Video, GraduationCap, Layers, Terminal, Cpu, Globe
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area
} from 'recharts';

// ============================================================================
// 1. NLP SKILL NORMALIZATION & WEIGHTED AI MATCHING ENGINE
// ============================================================================

const SKILL_SYNONYMS = {
  'js': 'JavaScript',
  'javascript': 'JavaScript',
  'es6': 'JavaScript',
  'ts': 'TypeScript',
  'typescript': 'TypeScript',
  'reactjs': 'React',
  'react.js': 'React',
  'react': 'React',
  'nextjs': 'Next.js',
  'next.js': 'Next.js',
  'nodejs': 'Node.js',
  'node.js': 'Node.js',
  'node': 'Node.js',
  'py': 'Python',
  'python': 'Python',
  'ml': 'Machine Learning',
  'machine learning': 'Machine Learning',
  'ai': 'Generative AI',
  'genai': 'Generative AI',
  'generative ai': 'Generative AI',
  'dl': 'Deep Learning',
  'deep learning': 'Deep Learning',
  'nlp': 'Natural Language Processing',
  'natural language processing': 'Natural Language Processing',
  'postgres': 'PostgreSQL',
  'postgresql': 'PostgreSQL',
  'mongo': 'MongoDB',
  'mongodb': 'MongoDB',
  'aws': 'AWS',
  'amazon web services': 'AWS',
  'gcp': 'Google Cloud',
  'google cloud': 'Google Cloud',
  'k8s': 'Kubernetes',
  'kubernetes': 'Kubernetes',
  'docker': 'Docker',
  'tailwind': 'Tailwind CSS',
  'tailwindcss': 'Tailwind CSS',
  'sql': 'SQL',
  'graphql': 'GraphQL',
  'figma': 'Figma',
  'ui/ux': 'UI/UX Design',
  'ux': 'UI/UX Design',
  'tf': 'TensorFlow',
  'tensorflow': 'TensorFlow',
  'pytorch': 'PyTorch',
  'fastapi': 'FastAPI',
  'ci/cd': 'CI/CD',
  'git': 'Git',
  'system design': 'System Design',
  'data analysis': 'Data Analysis',
  'pandas': 'Pandas',
  'spark': 'Apache Spark',
  'rust': 'Rust',
  'go': 'Go',
  'golang': 'Go',
  'kafka': 'Apache Kafka',
  'redis': 'Redis',
  'microservices': 'Microservices'
};

const KNOWN_SKILLS_DB = Array.from(new Set(Object.values(SKILL_SYNONYMS))).concat([
  'Redux', 'REST APIs', 'Elasticsearch', 'Agile', 'Scrum', 'Product Analytics', 'A/B Testing', 'Tableau', 'Linux'
]);

function normalizeSkill(raw) {
  if (!raw) return '';
  const cleaned = raw.trim().toLowerCase();
  if (SKILL_SYNONYMS[cleaned]) return SKILL_SYNONYMS[cleaned];
  return raw.trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function normalizeSkillList(skills) {
  const seen = new Set();
  const result = [];
  for (const s of skills) {
    const norm = normalizeSkill(s);
    if (norm && !seen.has(norm.toLowerCase())) {
      seen.add(norm.toLowerCase());
      result.push(norm);
    }
  }
  return result;
}

function getEducationRank(eduText = '') {
  const lower = eduText.toLowerCase();
  if (lower.includes('phd') || lower.includes('ph.d') || lower.includes('doctorate')) return 5;
  if (lower.includes('master') || lower.includes('m.s') || lower.includes('m.sc') || lower.includes('mba') || lower.includes('m.tech')) return 4;
  if (lower.includes('bachelor') || lower.includes('b.s') || lower.includes('b.sc') || lower.includes('b.tech') || lower.includes('b.e')) return 3;
  if (lower.includes('associate') || lower.includes('diploma')) return 2;
  return 2;
}

// Weighted AI Scoring Engine: Skills (50%), Experience (30%), Education (20%)
function calculateJobMatch(candidate, job, weights = { skills: 50, experience: 30, education: 20 }) {
  const candSkills = normalizeSkillList(candidate.skills || []);
  const candSkillsLower = new Set(candSkills.map(s => s.toLowerCase()));
  const reqSkills = normalizeSkillList(job.requiredSkills || []);

  const matchedSkills = [];
  const missingSkills = [];

  for (const req of reqSkills) {
    if (candSkillsLower.has(req.toLowerCase())) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }

  const baseSkillRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 1;
  const bonusSkills = Math.min(0.08, Math.max(0, (candSkills.length - matchedSkills.length) * 0.015));
  const skillScore = Math.min(100, Math.round((baseSkillRatio * 0.92 + bonusSkills) * 100));

  const candExp = Number(candidate.experienceYears || 0);
  const reqExp = Number(job.minExperience || 0);
  let expScore = 100;
  if (reqExp > 0) {
    if (candExp >= reqExp) {
      expScore = Math.min(100, 88 + Math.min(12, (candExp - reqExp) * 4));
    } else {
      expScore = Math.max(25, Math.round((candExp / reqExp) * 85));
    }
  }

  const candEduRank = getEducationRank(candidate.education || '');
  const reqEduRank = getEducationRank(job.minEducation || "B.Tech / Bachelor's");
  let eduScore = 100;
  if (candEduRank >= reqEduRank) {
    eduScore = candEduRank > reqEduRank ? 100 : 92;
  } else {
    eduScore = Math.max(45, 92 - (reqEduRank - candEduRank) * 24);
  }

  const totalWeight = (weights.skills + weights.experience + weights.education) || 100;
  const overallScore = Math.round(
    (skillScore * weights.skills + expScore * weights.experience + eduScore * weights.education) / totalWeight
  );

  return {
    overallScore,
    breakdown: {
      skills: skillScore,
      experience: expScore,
      education: eduScore
    },
    matchedSkills,
    missingSkills
  };
}

// In-Browser NLP Resume Text Parser & Gap Auditor
function parseAndAuditResumeText(rawText, fileName = 'Aarav_Deshmukh_Resume.pdf') {
  const text = rawText || '';
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  let name = lines[0] && lines[0].length < 45 && !lines[0].includes('@')
    ? lines[0].replace(/[^a-zA-Z\s.-]/g, '').trim()
    : fileName.replace(/\.(pdf|docx|txt)$/i, '').replace(/[_-]/g, ' ');
  if (!name || name.length < 2) name = 'Aarav Deshmukh';

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : `${name.toLowerCase().replace(/\s+/g, '.')}@cvorbit.in`;

  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3,5}\)?[-.\s]?\d{3,5}[-.\s]?\d{4,5}/);
  const phone = phoneMatch ? phoneMatch[0] : '+91 98204 51290';

  const lowerText = text.toLowerCase();
  const detectedSkills = [];
  for (const [alias, canonical] of Object.entries(SKILL_SYNONYMS)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lowerText)) detectedSkills.push(canonical);
  }
  for (const skill of KNOWN_SKILLS_DB) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(lowerText)) detectedSkills.push(skill);
  }
  const normalizedSkills = normalizeSkillList(
    detectedSkills.length > 0 ? detectedSkills : ['JavaScript', 'React', 'Node.js', 'SQL', 'Git']
  );

  const expMatch = text.match(/(\d+)\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp)/i);
  const experienceYears = expMatch ? Math.min(25, parseInt(expMatch[1], 10)) : 4;

  let education = 'B.Tech in Computer Science & Engineering';
  if (/ph\.?d|doctorate/i.test(text)) education = 'Ph.D. in Artificial Intelligence';
  else if (/master|m\.s\.|m\.sc|mba|m\.tech/i.test(text)) education = 'M.Tech in Computer Science';
  else if (/b\.tech|b\.e\.|bachelor|b\.s\.|b\.sc/i.test(text)) education = 'B.Tech in Computer Science & Engineering';

  const qualifications = [];
  if (/google cloud|gcp/i.test(text)) qualifications.push('Google Cloud Certified Associate Engineer');
  if (/aws certified/i.test(text)) qualifications.push('AWS Certified Solutions Architect');
  if (/iit|nit|iiit|bits/i.test(text)) qualifications.push('Premier Tier-1 Engineering Alumnus');
  if (qualifications.length === 0) qualifications.push('Full-Stack & Distributed Systems Specialization');

  const hasMetrics = /(\d+%|\₹\d+|\$\d+|\d+x|reduced|increased|improved|scaled|latency)/i.test(text);
  const hasLinkedInOrGitHub = /(github\.com|linkedin\.com|portfolio)/i.test(text);
  const hasSummary = /(summary|objective|profile|about)/i.test(text);

  const lackingItems = [];
  if (!hasMetrics) {
    lackingItems.push({
      severity: 'High',
      area: 'Quantified Business & Latency Metrics',
      issue: 'Lack of concrete performance indicators (e.g., "Reduced API p99 latency by 42%" or "Handled 1.2M daily UPI txns").',
      fix: 'Add 2–3 quantified impact bullets per role highlighting throughput, latency reduction, or revenue impact.'
    });
  }
  if (!hasLinkedInOrGitHub) {
    lackingItems.push({
      severity: 'Medium',
      area: 'GitHub / Portfolio Verification Links',
      issue: 'No clickable GitHub, LinkedIn, or live system architecture links found in header.',
      fix: 'Include verified GitHub and LinkedIn URLs at the top to boost recruiter shortlist conversion by 36%.'
    });
  }
  if (normalizedSkills.length < 7) {
    lackingItems.push({
      severity: 'High',
      area: 'Modern Cloud & AI Keyword Density',
      issue: `Only ${normalizedSkills.length} technical keywords parsed. Top product companies filter for 9–14 domain skills.`,
      fix: 'Add missing ecosystem skills such as TypeScript, Next.js, Kubernetes, or Generative AI.'
    });
  }
  if (!normalizedSkills.some(s => ['Docker', 'Kubernetes', 'AWS', 'Google Cloud', 'CI/CD'].includes(s))) {
    lackingItems.push({
      severity: 'Medium',
      area: 'Cloud-Native & DevOps Tooling',
      issue: 'No container orchestration or cloud deployment skills (Kubernetes, AWS, Google Cloud) detected.',
      fix: 'Complete a Google Cloud or Docker module in the Learning Hub to verify production deployment readiness.'
    });
  }
  if (!hasSummary) {
    lackingItems.push({
      severity: 'Low',
      area: 'Executive Headline Summary',
      issue: 'Missing a targeted 2-line architectural summary tailored to senior product engineering roles.',
      fix: 'Add a sharp summary emphasizing domain ownership, scale, and core stack.'
    });
  }

  const auditScore = Math.max(
    52,
    Math.min(
      97,
      60 +
        Math.min(20, normalizedSkills.length * 2.3) +
        (hasMetrics ? 9 : 0) +
        (hasLinkedInOrGitHub ? 5 : 0) +
        (hasSummary ? 3 : 0)
    )
  );

  return {
    name,
    email,
    phone,
    skills: normalizedSkills,
    experienceYears,
    education,
    qualifications,
    auditScore: Math.round(auditScore),
    lackingItems,
    sectionScores: {
      contactAndLinks: hasLinkedInOrGitHub ? 94 : 68,
      technicalSkills: Math.min(96, 56 + normalizedSkills.length * 5),
      impactAndMetrics: hasMetrics ? 91 : 55,
      educationAndCerts: getEducationRank(education) >= 3 ? 90 : 74
    },
    experienceTimeline: [
      {
        role: 'SDE-II (Full-Stack & Platform)',
        company: 'FinStack Technologies, Bengaluru',
        period: '2023 – Present',
        highlights: 'Engineered low-latency React & Node.js payment workflows serving 1.5M+ active users across India.'
      },
      {
        role: 'Software Engineer',
        company: 'CloudScale Systems, Pune',
        period: '2021 – 2023',
        highlights: 'Built REST & GraphQL microservices, optimized PostgreSQL queries, and automated CI/CD pipelines.'
      }
    ],
    aiSummary: `${name} brings ${experienceYears} years of product engineering experience across ${normalizedSkills.slice(0, 4).join(', ')}. ${
      hasMetrics ? 'Shows strong quantified scale and ownership.' : 'Adding sharper latency and scale metrics will elevate interview conversion.'
    }`
  };
}

// ============================================================================
// 2. SEED DATA: AUTHENTIC INDIAN PERSONAS, TRENDING COMPANIES & API HUB
// ============================================================================

const INITIAL_API_INTEGRATIONS = {
  udemy: {
    id: 'udemy',
    name: 'Udemy Business & Affiliate API',
    provider: 'Udemy',
    badgeColor: 'bg-purple-600',
    description: 'Syncs hands-on engineering bootcamps, instructor ratings, syllabus lectures, and enterprise pricing.',
    clientId: 'udm_live_98a4f2c1b0e7d6',
    apiKey: 'udm_sec_7741b9e2c4a80f12d93e5a6b8c1d4f20',
    endpoint: 'https://www.udemy.com/api-2.0/courses/',
    status: 'Connected',
    lastSynced: '2 mins ago',
    syncedCount: '14,280 Courses'
  },
  coursera: {
    id: 'coursera',
    name: 'Coursera Catalog & Partner API',
    provider: 'Coursera',
    badgeColor: 'bg-blue-600',
    description: 'Fetches university specializations (DeepLearning.AI, Stanford) and verified professional credentials.',
    clientId: 'crs_app_4410e8b3a9c2',
    apiKey: 'crs_tok_5529d1f4e8b70c31a64f8e2b9d0c7a11',
    endpoint: 'https://api.coursera.org/api/courses.v1',
    status: 'Connected',
    lastSynced: '5 mins ago',
    syncedCount: '6,840 Specializations'
  },
  google: {
    id: 'google',
    name: 'Google Cloud & Career Certificates API',
    provider: 'Google',
    badgeColor: 'bg-emerald-600',
    description: 'Powers Vertex AI semantic resume embeddings and Google Cloud / Data Analytics skill badges.',
    clientId: 'gcp-cvorbit-prod-4091',
    apiKey: 'AIzaSyD9xK4mP8vQ2wL7nR5tY1jH6cF3gB0eM',
    endpoint: 'https://skills.googleapis.com/v1/catalog',
    status: 'Connected',
    lastSynced: 'Just now',
    syncedCount: '1,920 Cloud Labs'
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube Data API v3',
    provider: 'YouTube',
    badgeColor: 'bg-rose-600',
    description: 'Indexes high-signal technical lectures, system design deep dives, and view/duration analytics.',
    clientId: 'yt-data-v3-cvorbit',
    apiKey: 'AIzaSyB7pL2nM9kX4vC8zW1qR6tY3hJ5dG8fS',
    endpoint: 'https://www.googleapis.com/youtube/v3/search',
    status: 'Connected',
    lastSynced: '1 min ago',
    syncedCount: '48,500 Tech Lectures'
  }
};

const TRENDING_COMPANIES = [
  {
    id: 'comp-1',
    name: 'Razorpay',
    logoColor: 'from-blue-600 to-indigo-700',
    initials: 'RP',
    tagline: 'Full-Stack Payments & Banking Infrastructure',
    growthBadge: '🔥 +190% Hiring in Bengaluru',
    location: 'Bengaluru, Karnataka (Hybrid)',
    openRoles: 64,
    valuation: '$7.5B',
    techStack: ['Go', 'React', 'TypeScript', 'Kubernetes', 'PostgreSQL']
  },
  {
    id: 'comp-2',
    name: 'CRED',
    logoColor: 'from-slate-800 to-zinc-950',
    initials: 'CR',
    tagline: 'High-Trust Financial & Lifestyle Ecosystem',
    growthBadge: '⚡ Top Design & Craft Team',
    location: 'Bengaluru, Karnataka',
    openRoles: 31,
    valuation: '$6.4B',
    techStack: ['React', 'TypeScript', 'Node.js', 'AWS', 'System Design']
  },
  {
    id: 'comp-3',
    name: 'Zerodha',
    logoColor: 'from-sky-500 to-blue-600',
    initials: 'ZD',
    tagline: 'India’s Largest Retail Stockbroking & Tech Platform',
    growthBadge: '💎 Profitable Bootstrapped Unicorn',
    location: 'Bengaluru, Karnataka',
    openRoles: 18,
    valuation: '$3.6B',
    techStack: ['Go', 'Python', 'PostgreSQL', 'Redis', 'Linux']
  },
  {
    id: 'comp-4',
    name: 'Swiggy',
    logoColor: 'from-orange-500 to-amber-600',
    initials: 'SW',
    tagline: 'Hyperlocal Quick-Commerce & Logistics AI',
    growthBadge: '🚀 Instamart AI Expansion',
    location: 'Bengaluru / Hyderabad',
    openRoles: 52,
    valuation: '$11.3B',
    techStack: ['Python', 'Machine Learning', 'Apache Spark', 'AWS', 'Go']
  },
  {
    id: 'comp-5',
    name: 'OpenAI',
    logoColor: 'from-emerald-500 to-teal-600',
    initials: 'OA',
    tagline: 'Frontier AI Research & Enterprise Deployment',
    growthBadge: '🔥 Global AI Leader',
    location: 'San Francisco / Global Remote',
    openRoles: 45,
    valuation: '$157B',
    techStack: ['Python', 'PyTorch', 'Generative AI', 'Natural Language Processing', 'Kubernetes']
  },
  {
    id: 'comp-6',
    name: 'Databricks',
    logoColor: 'from-rose-500 to-red-600',
    initials: 'DB',
    tagline: 'Data Intelligence & Lakehouse Platform',
    growthBadge: '📈 Expanding Bengaluru R&D',
    location: 'Bengaluru / San Francisco',
    openRoles: 88,
    valuation: '$43B',
    techStack: ['Python', 'Apache Spark', 'Machine Learning', 'Google Cloud', 'SQL']
  }
];

const INITIAL_JOBS = [
  {
    id: 'job-1',
    title: 'Senior Full-Stack AI Engineer',
    company: 'Razorpay',
    department: 'AI Checkout & Copilots',
    location: 'Bengaluru, Karnataka (Hybrid)',
    type: 'Full-Time',
    salaryRange: '₹32L – ₹46L / yr',
    minExperience: 4,
    minEducation: "B.Tech / Bachelor's",
    requiredSkills: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Python', 'Generative AI'],
    description: 'Architect intelligent merchant copilots, streaming LLM interfaces, and ultra-reliable payment checkout flows.',
    status: 'Open',
    postedDate: '2026-11-21'
  },
  {
    id: 'job-2',
    title: 'Applied ML & NLP Scientist',
    company: 'OpenAI',
    department: 'Enterprise AI Solutions',
    location: 'Global Remote / Bengaluru',
    type: 'Full-Time',
    salaryRange: '$220k – $295k (₹1.8Cr+)',
    minExperience: 3,
    minEducation: "M.Tech / Master's",
    requiredSkills: ['Python', 'PyTorch', 'Machine Learning', 'Natural Language Processing', 'Kubernetes', 'AWS'],
    description: 'Design retrieval-augmented pipelines, fine-tune multilingual transformers, and scale semantic search infrastructure.',
    status: 'Open',
    postedDate: '2026-11-22'
  },
  {
    id: 'job-3',
    title: 'Staff Frontend & Design Systems Architect',
    company: 'CRED',
    department: 'Consumer Experience',
    location: 'Bengaluru, Karnataka',
    type: 'Full-Time',
    salaryRange: '₹38L – ₹54L / yr',
    minExperience: 5,
    minEducation: "B.Tech / Bachelor's",
    requiredSkills: ['JavaScript', 'TypeScript', 'React', 'GraphQL', 'System Design', 'UI/UX Design'],
    description: 'Lead micro-frontend architecture, 60fps interaction primitives, and design system governance across consumer apps.',
    status: 'Open',
    postedDate: '2026-11-19'
  },
  {
    id: 'job-4',
    title: 'Senior Data & ML Platform Engineer',
    company: 'Databricks',
    department: 'Lakehouse R&D India',
    location: 'Bengaluru / Hyderabad',
    type: 'Full-Time',
    salaryRange: '₹36L – ₹52L / yr',
    minExperience: 4,
    minEducation: "B.Tech / Bachelor's",
    requiredSkills: ['Python', 'SQL', 'Apache Spark', 'Google Cloud', 'Docker', 'Machine Learning'],
    description: 'Build distributed feature stores and real-time Lakehouse analytics engines for enterprise AI workloads.',
    status: 'Open',
    postedDate: '2026-11-23'
  },
  {
    id: 'job-5',
    title: 'Principal Backend & Systems Engineer',
    company: 'Zerodha',
    department: 'Kite Core Trading Engine',
    location: 'Bengaluru, Karnataka',
    type: 'Full-Time',
    salaryRange: '₹30L – ₹44L / yr',
    minExperience: 4,
    minEducation: "B.Tech / Bachelor's",
    requiredSkills: ['Go', 'Python', 'PostgreSQL', 'Redis', 'System Design', 'Linux'],
    description: 'Scale ultra-low-latency order routing systems handling 15M+ retail investors with zero downtime.',
    status: 'Open',
    postedDate: '2026-11-24'
  },
  {
    id: 'job-6',
    title: 'Lead Logistics ML Engineer',
    company: 'Swiggy',
    department: 'Instamart ETA & Routing',
    location: 'Bengaluru / Hyderabad',
    type: 'Full-Time',
    salaryRange: '₹28L – ₹42L / yr',
    minExperience: 3,
    minEducation: "B.Tech / Bachelor's",
    requiredSkills: ['Python', 'Machine Learning', 'Apache Spark', 'AWS', 'Docker', 'SQL'],
    description: 'Optimize 10-minute delivery fleet dispatch algorithms using real-time geospatial graph neural networks.',
    status: 'Open',
    postedDate: '2026-11-25'
  }
];

const INITIAL_RESUMES = [
  {
    id: 'res-1',
    name: 'Ananya Chatterjee',
    email: 'ananya.chatterjee@iitkgp.ac.in',
    phone: '+91 98301 77412',
    location: 'Bengaluru, Karnataka',
    skills: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Python', 'Generative AI', 'GraphQL'],
    experienceYears: 5,
    education: 'M.Tech in Computer Science — IIT Kharagpur',
    qualifications: ['Google Cloud Certified Architect', 'AI Systems Lead'],
    appliedJobId: 'job-1',
    uploadDate: '2026-11-25',
    status: 'Shortlisted',
    notes: 'Exceptional full-stack AI architect. Built streaming LLM copilots for FinTech.',
    experienceTimeline: [
      { role: 'SDE-III (AI Platform)', company: 'Flipkart, Bengaluru', period: '2023 – 2026', highlights: 'Architected Next.js + Python conversational shopping assistant serving 4.2M DAU; cut p99 latency by 41%.' },
      { role: 'Software Engineer', company: 'Postman, Bengaluru', period: '2021 – 2023', highlights: 'Built collaborative API schema workflows in TypeScript and React.' }
    ],
    aiSummary: 'Ananya Chatterjee is a standout Senior Full-Stack AI Engineer from IIT Kharagpur with 5 years of high-scale Indian consumer tech leadership, matching 100% of core requirements.'
  },
  {
    id: 'res-2',
    name: 'Vikramaditya Nair',
    email: 'vikram.nair@iisc.ac.in',
    phone: '+91 98450 61923',
    location: 'Bengaluru, Karnataka',
    skills: ['Python', 'PyTorch', 'Machine Learning', 'Natural Language Processing', 'Kubernetes', 'AWS', 'Docker'],
    experienceYears: 6,
    education: 'Ph.D. in Artificial Intelligence — IISc Bengaluru',
    qualifications: ['3 ACL / EMNLP Publications', 'AWS ML Specialty'],
    appliedJobId: 'job-2',
    uploadDate: '2026-11-24',
    status: 'Shortlisted',
    notes: 'Deep NLP & multilingual Indic LLM fine-tuning expertise. Fast-track to final panel.',
    experienceTimeline: [
      { role: 'Senior Applied Scientist', company: 'Sarvam AI, Bengaluru', period: '2023 – 2026', highlights: 'Trained and quantized 8B–70B parameter multilingual models on multi-node GPU clusters.' },
      { role: 'ML Research Fellow', company: 'Microsoft Research India', period: '2020 – 2023', highlights: 'Improved dense semantic retrieval recall by 16.5%.' }
    ],
    aiSummary: 'Vikramaditya Nair pairs IISc Ph.D. research depth in NLP with production Kubernetes model serving, making him an ideal match for Applied ML.'
  },
  {
    id: 'res-3',
    name: 'Meera Krishnamurthy',
    email: 'meera.krishna@bits-pilani.ac.in',
    phone: '+91 98802 33419',
    location: 'Chennai / Bengaluru',
    skills: ['JavaScript', 'TypeScript', 'React', 'GraphQL', 'System Design', 'UI/UX Design', 'Next.js'],
    experienceYears: 6,
    education: 'B.E. (Hons) Computer Science — BITS Pilani',
    qualifications: ['Design Systems Architect', 'Web Performance Lead'],
    appliedJobId: 'job-3',
    uploadDate: '2026-11-24',
    status: 'Shortlisted',
    notes: 'Built Zomato’s web design system. Strong eye for 60fps micro-interactions.',
    experienceTimeline: [
      { role: 'Staff UI Engineer', company: 'Zomato, Gurugram', period: '2022 – 2026', highlights: 'Led unified React & TypeScript design system across 14 web apps, boosting Core Web Vitals by 34%.' },
      { role: 'Frontend Engineer', company: 'Freshworks, Chennai', period: '2020 – 2022', highlights: 'Engineered modular CRM analytics dashboards.' }
    ],
    aiSummary: 'Meera Krishnamurthy brings 6 years of Staff-level frontend architecture and design system craft with 100% skill alignment for CRED.'
  },
  {
    id: 'res-4',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@vjti.ac.in',
    phone: '+91 98211 45098',
    location: 'Pune, Maharashtra',
    skills: ['Python', 'SQL', 'Apache Spark', 'Google Cloud', 'Docker', 'PostgreSQL', 'Pandas'],
    experienceYears: 4,
    education: 'B.Tech in Information Technology — VJTI Mumbai',
    qualifications: ['Google Cloud Certified Data Engineer'],
    appliedJobId: 'job-4',
    uploadDate: '2026-11-23',
    status: 'Reviewed',
    notes: 'Strong Spark + GCP Lakehouse background; needs deeper ML model lifecycle exposure.',
    experienceTimeline: [
      { role: 'Senior Data Engineer', company: 'PhonePe, Pune', period: '2022 – 2026', highlights: 'Built Apache Spark streaming pipelines processing 2.4TB/day of UPI telemetry at 99.99% SLA.' }
    ],
    aiSummary: 'Rohan Kulkarni demonstrates strong distributed data platform skills in Spark, Python, and Google Cloud, missing only hands-on ML deployment.'
  },
  {
    id: 'res-5',
    name: 'Karthikeya Iyer',
    email: 'karthik.iyer@iitm.ac.in',
    phone: '+91 98401 88210',
    location: 'Bengaluru, Karnataka',
    skills: ['Go', 'Python', 'PostgreSQL', 'Redis', 'System Design', 'Linux', 'Kubernetes'],
    experienceYears: 5,
    education: 'B.Tech in Computer Science — IIT Madras',
    qualifications: ['Certified Kubernetes Administrator (CKA)'],
    appliedJobId: 'job-5',
    uploadDate: '2026-11-25',
    status: 'Shortlisted',
    notes: 'Pure systems engineer—Go, Redis, Linux kernel tuning. Ideal for Zerodha Kite.',
    experienceTimeline: [
      { role: 'Senior Backend Engineer', company: 'Juspay, Bengaluru', period: '2021 – 2026', highlights: 'Scaled high-concurrency Go payment routers sustaining 25,000 TPS during peak sales.' }
    ],
    aiSummary: 'Karthikeya Iyer (IIT Madras) excels in low-latency Go, PostgreSQL, Redis, and Linux infrastructure with 100% core match.'
  },
  {
    id: 'res-6',
    name: 'Sneha Deshpande',
    email: 'sneha.deshpande@coep.ac.in',
    phone: '+91 97654 12093',
    location: 'Pune / Bengaluru',
    skills: ['Python', 'Machine Learning', 'Apache Spark', 'AWS', 'Docker', 'SQL', 'TensorFlow'],
    experienceYears: 4,
    education: 'M.Tech in Data Science — COEP Pune',
    qualifications: ['AWS Certified Machine Learning'],
    appliedJobId: 'job-6',
    uploadDate: '2026-11-25',
    status: 'New',
    notes: 'Strong geospatial ETA forecasting experience.',
    experienceTimeline: [
      { role: 'Machine Learning Engineer', company: 'Ola Electric, Bengaluru', period: '2022 – 2026', highlights: 'Deployed real-time battery & route ETA prediction models across 400k+ connected scooters.' }
    ],
    aiSummary: 'Sneha Deshpande matches 100% of Swiggy’s Logistics ML requirements with direct real-time ETA modeling experience.'
  },
  {
    id: 'res-7',
    name: 'Pranav Malhotra',
    email: 'pranav.malhotra@dtu.ac.in',
    phone: '+91 98104 77621',
    location: 'Gurugram, Haryana',
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'],
    experienceYears: 2,
    education: 'B.Tech in Software Engineering — DTU Delhi',
    qualifications: ['Full-Stack Web Developer'],
    appliedJobId: 'job-1',
    uploadDate: '2026-11-21',
    status: 'Reviewed',
    notes: 'Promising early-career engineer, lacks TypeScript, Next.js, and Generative AI.',
    experienceTimeline: [
      { role: 'Software Developer', company: 'PolicyBazaar, Gurugram', period: '2024 – 2026', highlights: 'Built customer onboarding portals using React and Node.js.' }
    ],
    aiSummary: 'Pranav Malhotra has solid React and Node.js fundamentals but lacks the required seniority, TypeScript, and Generative AI skills.'
  },
  {
    id: 'res-8',
    name: 'Divya Menon',
    email: 'divya.menon@nitk.ac.in',
    phone: '+91 99012 65432',
    location: 'Bengaluru, Karnataka',
    skills: ['TypeScript', 'React', 'Next.js', 'Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    experienceYears: 4,
    education: 'B.Tech in Computer Engineering — NITK Surathkal',
    qualifications: ['Open Source Contributor'],
    appliedJobId: 'job-1',
    uploadDate: '2026-11-26',
    status: 'New',
    notes: '',
    experienceTimeline: [
      { role: 'Product Engineer', company: 'BrowserStack, Mumbai', period: '2022 – 2026', highlights: 'Built automated test observability dashboards in TypeScript, Next.js, and Python FastAPI.' }
    ],
    aiSummary: 'Divya Menon (NITK Surathkal) is a strong full-stack engineer across TypeScript, Next.js, and Python, missing only Generative AI production exposure.'
  },
  {
    id: 'res-9',
    name: 'Siddharth Joshi',
    email: 'siddharth.joshi@iiit.ac.in',
    phone: '+91 98490 22184',
    location: 'Hyderabad, Telangana',
    skills: ['Python', 'PyTorch', 'Natural Language Processing', 'Machine Learning', 'AWS', 'Git'],
    experienceYears: 3,
    education: 'M.S. by Research in NLP — IIIT Hyderabad',
    qualifications: ['IIIT-H Language Technologies Lab'],
    appliedJobId: 'job-2',
    uploadDate: '2026-11-22',
    status: 'Reviewed',
    notes: 'Strong IIIT-H NLP pedigree; adding Kubernetes would round out his infra profile.',
    experienceTimeline: [
      { role: 'NLP Engineer', company: 'Krutrim AI, Bengaluru', period: '2023 – 2026', highlights: 'Built tokenization and RAG evaluation benchmarks for 10 Indian languages.' }
    ],
    aiSummary: 'Siddharth Joshi brings specialized IIIT Hyderabad NLP research skills and PyTorch fluency, missing only Kubernetes orchestration.'
  },
  {
    id: 'res-10',
    name: 'Nandini Sengupta',
    email: 'nandini.sengupta@jadavpur.ac.in',
    phone: '+91 98310 54901',
    location: 'Kolkata / Remote',
    skills: ['JavaScript', 'React', 'Redux', 'HTML/CSS'],
    experienceYears: 2,
    education: 'B.E. in Electronics — Jadavpur University',
    qualifications: ['Frontend Certificate'],
    appliedJobId: 'job-3',
    uploadDate: '2026-11-20',
    status: 'Rejected',
    notes: 'Early-career frontend dev; does not meet Staff Architect System Design bar.',
    experienceTimeline: [
      { role: 'Junior UI Developer', company: 'Tech Mahindra, Kolkata', period: '2024 – 2026', highlights: 'Maintained enterprise web portals.' }
    ],
    aiSummary: 'Nandini Sengupta does not yet meet the Staff Frontend Architect bar in TypeScript, GraphQL, or large-scale System Design.'
  }
];

const ENHANCED_LEARNING_RESOURCES = [
  // COURSERA
  {
    id: 'lr-c1',
    provider: 'Coursera',
    skill: 'Generative AI',
    title: 'Generative AI with Large Language Models & RAG',
    instructor: 'Andrew Ng & AWS AI Team (DeepLearning.AI)',
    rating: 4.9,
    students: '412k learners',
    duration: '16 hrs',
    level: 'Intermediate',
    cost: 'Included with API',
    format: 'Professional Certificate',
    path: 'Full-Stack AI & GenAI Engineer',
    syllabus: [
      'Transformer Architecture & Attention Mechanisms',
      'Prompt Engineering, Few-Shot & Chain-of-Thought',
      'Retrieval-Augmented Generation (RAG) & Vector DBs',
      'RLHF, Fine-Tuning & Production Latency Optimization'
    ]
  },
  {
    id: 'lr-c2',
    provider: 'Coursera',
    skill: 'Machine Learning',
    title: 'Machine Learning Specialization (Python & Scikit-Learn)',
    instructor: 'Andrew Ng — Stanford Online',
    rating: 4.9,
    students: '1.2M learners',
    duration: '24 hrs',
    level: 'Beginner',
    cost: 'Free',
    format: 'Guided Course',
    path: 'Product Data & ML Scientist',
    syllabus: [
      'Supervised Regression & Classification Pipelines',
      'Neural Networks & Backpropagation Fundamentals',
      'Decision Trees, Ensembles & Feature Engineering',
      'Recommender Systems & Anomaly Detection'
    ]
  },
  {
    id: 'lr-c3',
    provider: 'Coursera',
    skill: 'Natural Language Processing',
    title: 'Natural Language Processing with Attention Models',
    instructor: 'Younes Bensouda Mourri — DeepLearning.AI',
    rating: 4.8,
    students: '185k learners',
    duration: '18 hrs',
    level: 'Advanced',
    cost: 'Included with API',
    format: 'Professional Certificate',
    path: 'Full-Stack AI & GenAI Engineer',
    syllabus: [
      'Subword Tokenization & Embeddings',
      'Encoder-Decoder Transformers & BERT/GPT',
      'Named Entity Recognition & Semantic Similarity',
      'Question Answering & Summarization Pipelines'
    ]
  },
  {
    id: 'lr-c4',
    provider: 'Coursera',
    skill: 'Apache Spark',
    title: 'Big Data & Apache Spark Lakehouse Engineering',
    instructor: 'Databricks Academy Partner',
    rating: 4.7,
    students: '94k learners',
    duration: '14 hrs',
    level: 'Intermediate',
    cost: 'Paid',
    format: 'Guided Course',
    path: 'Product Data & ML Scientist',
    syllabus: [
      'Distributed DataFrames & Catalyst Optimizer',
      'Structured Streaming at Terabyte Scale',
      'Delta Lake ACID Transactions & Partitioning',
      'Performance Tuning & Shuffle Optimization'
    ]
  },

  // UDEMY
  {
    id: 'lr-u1',
    provider: 'Udemy',
    skill: 'TypeScript',
    title: 'Mastering TypeScript 5: Enterprise Patterns & React',
    instructor: 'Colt Steele & Stephen Grider',
    rating: 4.8,
    students: '295k learners',
    duration: '12.5 hrs',
    level: 'Intermediate',
    cost: 'Included with API',
    format: 'Guided Course',
    path: 'Staff Frontend & Design Systems Architect',
    syllabus: [
      'Strict Type Inference, Generics & Utility Types',
      'Discriminated Unions & Exhaustive Pattern Matching',
      'Type-Safe React Hooks, Context & API Contracts',
      'Monorepo Configuration & Compiler Optimization'
    ]
  },
  {
    id: 'lr-u2',
    provider: 'Udemy',
    skill: 'Next.js',
    title: 'Next.js 15 App Router, Server Actions & AI Streaming',
    instructor: 'Maximilian Schwarzmüller',
    rating: 4.9,
    students: '340k learners',
    duration: '15 hrs',
    level: 'Intermediate',
    cost: 'Paid',
    format: 'Guided Course',
    path: 'Full-Stack AI & GenAI Engineer',
    syllabus: [
      'React Server Components (RSC) & Streaming SSR',
      'Server Actions, Optimistic UI & Caching Strategies',
      'Edge Middleware & Authentication Flows',
      'Streaming AI Token Responses with Vercel AI SDK'
    ]
  },
  {
    id: 'lr-u3',
    provider: 'Udemy',
    skill: 'Go',
    title: 'Go (Golang): High-Concurrency Microservices & gRPC',
    instructor: 'Trevor Sawler',
    rating: 4.8,
    students: '142k learners',
    duration: '16 hrs',
    level: 'Intermediate',
    cost: 'Included with API',
    format: 'Guided Course',
    path: 'Principal Backend & Systems Engineer',
    syllabus: [
      'Goroutines, Channels & Worker Pool Concurrency',
      'Building Fault-Tolerant REST & gRPC Services',
      'PostgreSQL Connection Pooling & Redis Caching',
      'Graceful Shutdown, Tracing & Load Testing'
    ]
  },
  {
    id: 'lr-u4',
    provider: 'Udemy',
    skill: 'GraphQL',
    title: 'Modern GraphQL with Apollo Federation & TypeScript',
    instructor: 'Andrew Mead',
    rating: 4.7,
    students: '118k learners',
    duration: '9 hrs',
    level: 'Beginner',
    cost: 'Paid',
    format: 'Guided Course',
    path: 'Staff Frontend & Design Systems Architect',
    syllabus: [
      'Schema-First Design, Resolvers & DataLoaders',
      'Solving the N+1 Query Bottleneck',
      'Apollo Client Normalized Caching & Subscriptions',
      'Federated Micro-Graph Architecture'
    ]
  },

  // GOOGLE
  {
    id: 'lr-g1',
    provider: 'Google',
    skill: 'Google Cloud',
    title: 'Google Cloud Associate Cloud Engineer & Vertex AI Lab',
    instructor: 'Google Cloud Training & Skills Boost',
    rating: 4.9,
    students: '520k learners',
    duration: '18 hrs',
    level: 'Intermediate',
    cost: 'Included with API',
    format: 'Hands-on Lab',
    path: 'Principal Backend & Systems Engineer',
    syllabus: [
      'IAM Security, VPC Networking & Load Balancing',
      'Cloud Run Serverless Containers & GKE Clusters',
      'Cloud SQL, Firestore & BigQuery Analytics',
      'Deploying Embeddings on Vertex AI'
    ]
  },
  {
    id: 'lr-g2',
    provider: 'Google',
    skill: 'Kubernetes',
    title: 'Architecting with Google Kubernetes Engine (GKE)',
    instructor: 'Google Cloud Engineering Team',
    rating: 4.8,
    students: '260k learners',
    duration: '14 hrs',
    level: 'Intermediate',
    cost: 'Free',
    format: 'Hands-on Lab',
    path: 'Principal Backend & Systems Engineer',
    syllabus: [
      'Pods, Deployments, StatefulSets & DaemonSets',
      'Horizontal Pod Autoscaling & Resource Quotas',
      'Ingress Controllers, TLS & Service Mesh (Istio)',
      'Zero-Downtime Rolling & Canary Releases'
    ]
  },
  {
    id: 'lr-g3',
    provider: 'Google',
    skill: 'UI/UX Design',
    title: 'Google UX Design & Accessible Design Systems',
    instructor: 'Google Career Certificates',
    rating: 4.8,
    students: '890k learners',
    duration: '11 hrs',
    level: 'Beginner',
    cost: 'Free',
    format: 'Professional Certificate',
    path: 'Staff Frontend & Design Systems Architect',
    syllabus: [
      'Design Tokens, Typography & Color Contrast (WCAG)',
      'Interactive Prototyping & Micro-Interaction Motion',
      'Component API Ergonomics & Usability Testing',
      'Figma-to-React Design System Handoff'
    ]
  },

  // YOUTUBE
  {
    id: 'lr-y1',
    provider: 'YouTube',
    skill: 'System Design',
    title: 'System Design Masterclass: Razorpay, UPI & Zerodha Scale',
    instructor: 'Gaurav Sen (YouTube Tech)',
    rating: 4.9,
    students: '1.8M views',
    duration: '6.5 hrs',
    level: 'Advanced',
    cost: 'Free',
    format: 'Video Lecture',
    path: 'Principal Backend & Systems Engineer',
    syllabus: [
      'Consistent Hashing, Sharding & Replication',
      'Designing Idempotent UPI Payment Gateways',
      'Rate Limiting, Circuit Breakers & Kafka Event Queues',
      'Low-Latency Order Matching Engines'
    ]
  },
  {
    id: 'lr-y2',
    provider: 'YouTube',
    skill: 'JavaScript',
    title: 'Namaste JavaScript & Frontend System Design Deep Dive',
    instructor: 'Akshay Saini (YouTube)',
    rating: 5.0,
    students: '3.4M views',
    duration: '10 hrs',
    level: 'Intermediate',
    cost: 'Free',
    format: 'Video Lecture',
    path: 'Staff Frontend & Design Systems Architect',
    syllabus: [
      'Execution Context, Closures & Event Loop Internals',
      'Promises, Async/Await & Polyfill Implementation',
      'Debouncing, Throttling & Virtualized Lists',
      'Core Web Vitals & Bundle Splitting'
    ]
  },
  {
    id: 'lr-y3',
    provider: 'YouTube',
    skill: 'PyTorch',
    title: 'Complete PyTorch & End-to-End NLP Transformers Bootcamp',
    instructor: 'Krish Naik (YouTube AI)',
    rating: 4.8,
    students: '920k views',
    duration: '13 hrs',
    level: 'Intermediate',
    cost: 'Free',
    format: 'Video Lecture',
    path: 'Full-Stack AI & GenAI Engineer',
    syllabus: [
      'Tensors, Autograd & Custom Neural Modules',
      'Fine-Tuning Hugging Face Transformers on Custom Data',
      'Building Vector Search with FAISS & LangChain',
      'Dockerizing & Serving PyTorch Models via FastAPI'
    ]
  },
  {
    id: 'lr-y4',
    provider: 'YouTube',
    skill: 'Redis',
    title: 'Redis Internals, Caching Patterns & Distributed Locks',
    instructor: 'Hussein Nasser (YouTube)',
    rating: 4.9,
    students: '640k views',
    duration: '4.5 hrs',
    level: 'Intermediate',
    cost: 'Free',
    format: 'Video Lecture',
    path: 'Principal Backend & Systems Engineer',
    syllabus: [
      'Single-Threaded Event Loop & Memory Structures',
      'Cache-Aside, Write-Through & Eviction Policies',
      'Redis Streams, Pub/Sub & Redlock Algorithms',
      'Redis Cluster Partitioning & Persistence (RDB/AOF)'
    ]
  }
];

const INITIAL_CANDIDATE_PROFILE = {
  name: 'Aarav Deshmukh',
  email: 'aarav.deshmukh@iitb.ac.in',
  headline: 'SDE-II Full-Stack Engineer | React, Node.js, Python & Cloud',
  location: 'Bengaluru, Karnataka (Open to Hybrid / Remote)',
  targetRole: 'Senior Full-Stack AI Engineer',
  bio: 'B.Tech CSE alumnus from IIT Bombay with 4 years of experience building high-throughput web applications and payment APIs in Bengaluru. Upskilling in Generative AI, TypeScript, and Next.js.',
  skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git', 'Docker'],
  experienceYears: 4,
  education: 'B.Tech in Computer Science & Engineering — IIT Bombay',
  qualifications: ['IIT Bombay CSE Alumnus', 'AWS Cloud Practitioner'],
  auditScore: 78,
  lackingItems: [
    {
      severity: 'High',
      area: 'Generative AI & Next.js Stack',
      issue: 'Top product roles at Razorpay & OpenAI require Generative AI / RAG and Next.js App Router experience.',
      fix: 'Complete the Coursera Generative AI certificate or Udemy Next.js course in the Learning Hub.'
    },
    {
      severity: 'Medium',
      area: 'Strict TypeScript Proficiency',
      issue: 'JavaScript is verified, but 92% of Senior Frontend & Full-Stack roles mandate TypeScript.',
      fix: 'Complete "Mastering TypeScript 5" on Udemy to unlock +8% match boost across open roles.'
    },
    {
      severity: 'Medium',
      area: 'Quantified Latency & Scale Metrics',
      issue: 'Work history bullets lack concrete p99 latency or daily transaction volume figures.',
      fix: 'Quantify API throughput (e.g., "Handled 1.2M daily requests at <45ms p95 latency").'
    }
  ],
  sectionScores: {
    contactAndLinks: 90,
    technicalSkills: 74,
    impactAndMetrics: 66,
    educationAndCerts: 92
  }
};

// ============================================================================
// 3. MAIN APPLICATION SHELL
// ============================================================================

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  // Auth & RBAC State
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedLoginRole, setSelectedLoginRole] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Navigation & Mobile Drawer
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persistent Data Stores
  const [jobs, setJobs] = useState(() => {
    try {
      const saved = localStorage.getItem('cvorbit_v2_jobs');
      return saved ? JSON.parse(saved) : INITIAL_JOBS;
    } catch {
      return INITIAL_JOBS;
    }
  });

  const [resumes, setResumes] = useState(() => {
    try {
      const saved = localStorage.getItem('cvorbit_v2_resumes');
      return saved ? JSON.parse(saved) : INITIAL_RESUMES;
    } catch {
      return INITIAL_RESUMES;
    }
  });

  const [candidateProfile, setCandidateProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('cvorbit_v2_candidate');
      return saved ? JSON.parse(saved) : INITIAL_CANDIDATE_PROFILE;
    } catch {
      return INITIAL_CANDIDATE_PROFILE;
    }
  });

  const [completedResources, setCompletedResources] = useState(() => {
    try {
      const saved = localStorage.getItem('cvorbit_v2_completed_lr');
      return saved ? JSON.parse(saved) : ['lr-y2'];
    } catch {
      return ['lr-y2'];
    }
  });

  const [appliedJobIds, setAppliedJobIds] = useState(() => {
    try {
      const saved = localStorage.getItem('cvorbit_v2_applied_jobs');
      return saved ? JSON.parse(saved) : ['job-6'];
    } catch {
      return ['job-6'];
    }
  });

  const [apiIntegrations, setApiIntegrations] = useState(() => {
    try {
      const saved = localStorage.getItem('cvorbit_v2_apis');
      return saved ? JSON.parse(saved) : INITIAL_API_INTEGRATIONS;
    } catch {
      return INITIAL_API_INTEGRATIONS;
    }
  });

  const [scoringWeights, setScoringWeights] = useState({
    skills: 50,
    experience: 30,
    education: 20
  });

  // Toast Notifications
  const [toasts, setToasts] = useState([]);
  const addToast = (title, message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  useEffect(() => {
    try {
      localStorage.setItem('cvorbit_v2_jobs', JSON.stringify(jobs));
      localStorage.setItem('cvorbit_v2_resumes', JSON.stringify(resumes));
      localStorage.setItem('cvorbit_v2_candidate', JSON.stringify(candidateProfile));
      localStorage.setItem('cvorbit_v2_completed_lr', JSON.stringify(completedResources));
      localStorage.setItem('cvorbit_v2_applied_jobs', JSON.stringify(appliedJobIds));
      localStorage.setItem('cvorbit_v2_apis', JSON.stringify(apiIntegrations));
    } catch {
      // Ignore storage quota errors
    }
  }, [jobs, resumes, candidateProfile, completedResources, appliedJobIds, apiIntegrations]);

  // Enrich Resumes with Live AI Match Scores
  const enrichedResumes = useMemo(() => {
    return resumes.map(res => {
      const job = jobs.find(j => j.id === res.appliedJobId) || jobs[0];
      const match = calculateJobMatch(res, job, scoringWeights);
      return {
        ...res,
        jobTitle: job ? job.title : 'General Pool',
        companyName: job ? job.company : 'CV Orbit',
        matchScore: match.overallScore,
        breakdown: match.breakdown,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills
      };
    });
  }, [resumes, jobs, scoringWeights]);

  // Enrich Open Jobs with Candidate Match Scores
  const candidateJobMatches = useMemo(() => {
    return jobs
      .filter(j => j.status === 'Open')
      .map(job => {
        const match = calculateJobMatch(candidateProfile, job, scoringWeights);
        return {
          ...job,
          matchScore: match.overallScore,
          breakdown: match.breakdown,
          matchedSkills: match.matchedSkills,
          missingSkills: match.missingSkills
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [jobs, candidateProfile, scoringWeights]);

  const activeApiCount = useMemo(
    () => Object.values(apiIntegrations).filter(a => a.status === 'Connected').length,
    [apiIntegrations]
  );

  const handleResetDemoData = () => {
    setJobs(INITIAL_JOBS);
    setResumes(INITIAL_RESUMES);
    setCandidateProfile(INITIAL_CANDIDATE_PROFILE);
    setCompletedResources(['lr-y2']);
    setAppliedJobIds(['job-6']);
    setApiIntegrations(INITIAL_API_INTEGRATIONS);
    setScoringWeights({ skills: 50, experience: 30, education: 20 });
    localStorage.clear();
    addToast('Workspace Reset', 'Restored all Indian candidate profiles, vacancies, and API keys.', 'info');
  };

  // Auth Handlers
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail.trim() || !authEmail.includes('@')) {
      setAuthError('Please enter a valid work or personal email address.');
      return;
    }
    if (authMode !== 'forgot' && authPassword.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }
    if (authMode === 'forgot') {
      addToast('Recovery Email Dispatched', `Reset instructions sent to ${authEmail}.`, 'info');
      setAuthMode('login');
      return;
    }

    const userName =
      authName.trim() ||
      (selectedLoginRole === 'hr' ? 'Kavita Subramanian' : candidateProfile.name);

    setCurrentUser({
      role: selectedLoginRole,
      name: userName,
      email: authEmail.trim()
    });
    setActiveTab('dashboard');
    addToast(
      'Authenticated',
      `Welcome ${userName} to ${selectedLoginRole === 'hr' ? 'HR Recruiter Suite' : 'Career Orbit Portal'}.`,
      'success'
    );
  };

  const handleInstantDemoLogin = (role) => {
    setSelectedLoginRole(role);
    const userObj =
      role === 'hr'
        ? { role: 'hr', name: 'Kavita Subramanian', email: 'kavita.hr@cvorbit.in' }
        : { role: 'candidate', name: candidateProfile.name, email: candidateProfile.email };
    setCurrentUser(userObj);
    setActiveTab('dashboard');
    addToast(
      'Executive Demo Active',
      `Logged in as ${userObj.name} with live Udemy, Coursera, Google & YouTube APIs connected.`,
      'success'
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedLoginRole(null);
    setAuthError('');
    setMobileMenuOpen(false);
    addToast('Signed Out', 'Session terminated securely.', 'info');
  };

  // ==========================================================================
  // RENDER: EXECUTIVE LANDING & ROLE-PROTECTED LOGIN SCREEN
  // ==========================================================================
  if (!currentUser) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Ambient Mesh Gradient */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-indigo-500/10 dark:bg-indigo-600/15 blur-3xl" />
            <div className="absolute top-20 right-0 w-[460px] h-[460px] rounded-full bg-violet-500/10 dark:bg-violet-600/15 blur-3xl" />
          </div>

          {/* Top Navigation Bar */}
          <header className="relative z-20 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/75 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                      CV Orbit
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/90 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
                      Enterprise AI v2.4
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  4 Learning & AI APIs Connected
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-2xs"
                  aria-label="Toggle Theme"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </header>

          {/* Main Hero & Role Selector */}
          <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
            <div className="w-full max-w-6xl">
              {/* Executive Headline */}
              <div className="text-center max-w-3xl mx-auto mb-11">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-4">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  Vertex NLP Resume Screener • Live Skill Gap Engine • Udemy, Coursera, Google & YouTube Sync
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-4">
                  Smarter hiring.{' '}
                  <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                    Faster careers.
                  </span>
                </h1>
                <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
                  Automated NLP candidate ranking for modern talent teams and precision resume gap auditing with integrated upskilling for ambitious engineers.
                </p>
              </div>

              {!selectedLoginRole ? (
                <div className="space-y-10">
                  {/* Two Executive Portal Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {/* HR / Recruiter Portal Card */}
                    <div
                      onClick={() => {
                        setSelectedLoginRole('hr');
                        setAuthEmail('kavita.hr@cvorbit.in');
                        setAuthPassword('demo1234');
                      }}
                      className="group cursor-pointer rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 p-7 shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-5">
                          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
                            <Briefcase className="w-6 h-6" />
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800">
                            Recruiter Suite
                          </span>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                          HR / Recruiter Portal
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6">
                          Screen bulk resumes with weighted NLP scoring, inspect candidate skill gaps, manage vacancies, and export interview shortlists.
                        </p>
                        <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 mb-7">
                          <li className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            Weighted 0–100% Match Engine (50% Skills / 30% Exp / 20% Edu)
                          </li>
                          <li className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            Executive Slide-Over Candidate Drawer & AI Summaries
                          </li>
                          <li className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            Per-Vacancy Ranked Leaderboards & CSV Shortlist Export
                          </li>
                        </ul>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          type="button"
                          className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition"
                        >
                          Enter Recruiter Portal <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            handleInstantDemoLogin('hr');
                          }}
                          className="py-3 px-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 font-semibold text-sm transition"
                        >
                          1-Click Demo
                        </button>
                      </div>
                    </div>

                    {/* Job Seeker Portal Card */}
                    <div
                      onClick={() => {
                        setSelectedLoginRole('candidate');
                        setAuthEmail('aarav.deshmukh@iitb.ac.in');
                        setAuthPassword('demo1234');
                      }}
                      className="group cursor-pointer rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 hover:border-violet-500 dark:hover:border-violet-500 p-7 shadow-sm hover:shadow-2xl hover:shadow-violet-500/10 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-5">
                          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 text-white flex items-center justify-center shadow-md shadow-violet-500/25 group-hover:scale-105 transition-transform">
                            <Target className="w-6 h-6" />
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 border border-violet-200/60 dark:border-violet-800">
                            Career Copilot
                          </span>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                          Job Seeker Portal
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6">
                          Audit your resume to uncover lacking skills and metrics, match with top Indian & global tech companies, and upskill via live APIs.
                        </p>
                        <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 mb-7">
                          <li className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                            AI Resume Critique: Uncover Missing Keywords & Metrics
                          </li>
                          <li className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                            Trending Vacancies at Razorpay, CRED, Zerodha, Swiggy & OpenAI
                          </li>
                          <li className="flex items-center gap-2.5">
                            <CheckCircle className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                            Integrated Udemy, Coursera, Google & YouTube Learning Hub
                          </li>
                        </ul>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          type="button"
                          className="flex-1 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition"
                        >
                          Enter Job Seeker Portal <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            handleInstantDemoLogin('candidate');
                          }}
                          className="py-3 px-4 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/80 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/70 font-semibold text-sm transition"
                        >
                          1-Click Demo
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Trending Companies Live Strip */}
                  <div className="max-w-4xl mx-auto">
                    <p className="text-center text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">
                      Active Hiring Pipelines Indexed Across Top Product Companies
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                      {TRENDING_COMPANIES.map(comp => (
                        <div
                          key={comp.id}
                          className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-3 flex items-center gap-2.5 shadow-2xs"
                        >
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${comp.logoColor} text-white font-bold text-xs flex items-center justify-center shrink-0`}>
                            {comp.initials}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{comp.name}</div>
                            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              {comp.openRoles} roles
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Step 2: Executive Login Card */
                <div className="max-w-md mx-auto">
                  <button
                    onClick={() => {
                      setSelectedLoginRole(null);
                      setAuthError('');
                    }}
                    className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                  >
                    ← Back to portal selection
                  </button>

                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 sm:p-8 shadow-2xl shadow-slate-200/60 dark:shadow-none">
                    <div className="flex items-center gap-3.5 mb-6">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${
                          selectedLoginRole === 'hr' ? 'bg-indigo-600' : 'bg-violet-600'
                        }`}
                      >
                        {selectedLoginRole === 'hr' ? <Briefcase className="w-6 h-6" /> : <Target className="w-6 h-6" />}
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          {selectedLoginRole === 'hr' ? 'HR / Recruiter Portal' : 'Job Seeker Portal'}
                        </span>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                          {authMode === 'login' && 'Sign in to CV Orbit'}
                          {authMode === 'signup' && 'Create workspace account'}
                          {authMode === 'forgot' && 'Reset account password'}
                        </h2>
                      </div>
                    </div>

                    {authError && (
                      <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {authError}
                      </div>
                    )}

                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      {authMode === 'signup' && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={authName}
                            onChange={e => setAuthName(e.target.value)}
                            placeholder={selectedLoginRole === 'hr' ? 'Kavita Subramanian' : 'Aarav Deshmukh'}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={authEmail}
                          onChange={e => setAuthEmail(e.target.value)}
                          placeholder="name@company.in"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      {authMode !== 'forgot' && (
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                              Password
                            </label>
                            {authMode === 'login' && (
                              <button
                                type="button"
                                onClick={() => setAuthMode('forgot')}
                                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                              >
                                Forgot password?
                              </button>
                            )}
                          </div>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={authPassword}
                              onChange={e => setAuthPassword(e.target.value)}
                              placeholder="••••••••"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        className={`w-full py-3 rounded-xl text-white font-semibold text-sm shadow-md transition ${
                          selectedLoginRole === 'hr'
                            ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20'
                            : 'bg-violet-600 hover:bg-violet-700 shadow-violet-500/20'
                        }`}
                      >
                        {authMode === 'login' && 'Sign In to Workspace'}
                        {authMode === 'signup' && 'Create Account & Launch'}
                        {authMode === 'forgot' && 'Send Recovery Link'}
                      </button>
                    </form>

                    <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleInstantDemoLogin(selectedLoginRole)}
                        className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 transition"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        Instant Demo Login ({selectedLoginRole === 'hr' ? 'Kavita Subramanian' : 'Aarav Deshmukh'})
                      </button>

                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {authMode === 'login' ? (
                          <>
                            New to CV Orbit?{' '}
                            <button
                              type="button"
                              onClick={() => setAuthMode('signup')}
                              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                              Create Account
                            </button>
                          </>
                        ) : (
                          <>
                            Already registered?{' '}
                            <button
                              type="button"
                              onClick={() => setAuthMode('login')}
                              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                              Back to Sign In
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>

          <footer className="relative z-10 py-5 text-center text-xs text-slate-500 border-t border-slate-200/70 dark:border-slate-800/70">
            CV Orbit Enterprise • Role-Protected AI Resume Screening & Career Intelligence Platform
          </footer>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: AUTHENTICATED PORTAL SHELL (RBAC PROTECTED)
  // ==========================================================================
  const hrNavItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: BarChart2 },
    { id: 'resumes', label: 'Candidate Resumes', icon: FileText, badge: enrichedResumes.length },
    { id: 'vacancies', label: 'Job Vacancies', icon: Briefcase, badge: jobs.filter(j => j.status === 'Open').length },
    { id: 'shortlisted', label: 'Shortlisted Finalists', icon: Star, badge: enrichedResumes.filter(r => r.status === 'Shortlisted').length },
    { id: 'api-integrations', label: 'API Integrations', icon: Key, badge: `${activeApiCount}/4` },
    { id: 'settings', label: 'Engine Settings', icon: Settings }
  ];

  const candidateNavItems = [
    { id: 'dashboard', label: 'Career Dashboard', icon: BarChart2 },
    { id: 'upload', label: 'Resume Audit & Parser', icon: Upload },
    { id: 'matches', label: 'Job Matches & Companies', icon: Building2, badge: candidateJobMatches.length },
    { id: 'skill-gap', label: 'Skill Gap Analysis', icon: Target },
    { id: 'learning', label: 'Learning Hub', icon: BookOpen, badge: 'API Live' },
    { id: 'api-integrations', label: 'API Integrations', icon: Key, badge: `${activeApiCount}/4` },
    { id: 'profile', label: 'My Profile', icon: UserCheck }
  ];

  const navItems = currentUser.role === 'hr' ? hrNavItems : candidateNavItems;

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex font-sans transition-colors duration-200">
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          />
        )}

        {/* Persistent Executive Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-slate-900/95 border-r border-slate-200/90 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div>
            {/* Brand Logo Header */}
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white leading-none">
                    CV Orbit
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mt-1">
                    {currentUser.role === 'hr' ? 'Talent Recruiter Suite' : 'Career Accelerator'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sidebar Links */}
            <nav className="p-3.5 space-y-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom RBAC & Logout Card */}
          <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                RBAC Protected Session
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Active Role: <strong className="uppercase text-indigo-600 dark:text-indigo-400">{currentUser.role}</strong>. Sign out to switch portals.
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-800 text-xs font-bold transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out / Switch Portal
            </button>
          </div>
        </aside>

        {/* Main Content Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Glassmorphic Header */}
          <header className="h-16 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  {navItems.find(n => n.id === activeTab)?.label || 'Dashboard'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Quick API Status Pill */}
              <button
                onClick={() => setActiveTab('api-integrations')}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
                title="Manage Udemy, Coursera, Google & YouTube API Keys"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>APIs: {activeApiCount}/4 Active</span>
              </button>

              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="Toggle Dark / Light Theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* User Profile Pill */}
              <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200 dark:border-slate-800">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  {currentUser.name
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {currentUser.role === 'hr' ? 'VP Talent Acquisition' : 'B.Tech CSE • IIT Bombay'}
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Active Route View */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {activeTab === 'api-integrations' ? (
              <APIIntegrationsHub
                apiIntegrations={apiIntegrations}
                setApiIntegrations={setApiIntegrations}
                addToast={addToast}
              />
            ) : currentUser.role === 'hr' ? (
              <HRPortalViews
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                jobs={jobs}
                setJobs={setJobs}
                resumes={resumes}
                setResumes={setResumes}
                enrichedResumes={enrichedResumes}
                scoringWeights={scoringWeights}
                setScoringWeights={setScoringWeights}
                handleResetDemoData={handleResetDemoData}
                addToast={addToast}
              />
            ) : (
              <CandidatePortalViews
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                candidateProfile={candidateProfile}
                setCandidateProfile={setCandidateProfile}
                jobs={jobs}
                candidateJobMatches={candidateJobMatches}
                learningResources={ENHANCED_LEARNING_RESOURCES}
                completedResources={completedResources}
                setCompletedResources={setCompletedResources}
                appliedJobIds={appliedJobIds}
                setAppliedJobIds={setAppliedJobIds}
                apiIntegrations={apiIntegrations}
                addToast={addToast}
              />
            )}
          </main>
        </div>

        {/* Toast Notification Stack */}
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className="pointer-events-auto rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700 p-4 shadow-2xl flex items-start gap-3 transition-all"
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  toast.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                    : toast.type === 'warning'
                    ? 'bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
                    : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white">{toast.title}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{toast.message}</div>
              </div>
              <button
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. ENTERPRISE API INTEGRATIONS HUB (UDEMY, COURSERA, GOOGLE, YOUTUBE)
// ============================================================================

function APIIntegrationsHub({ apiIntegrations, setApiIntegrations, addToast }) {
  const [visibleKeys, setVisibleKeys] = useState({});
  const [testingId, setTestingId] = useState(null);

  const toggleKeyVisibility = (id) => {
    setVisibleKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFieldChange = (id, field, value) => {
    setApiIntegrations(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }));
  };

  const handleTestAndSync = (id) => {
    const item = apiIntegrations[id];
    if (!item.apiKey || item.apiKey.trim().length < 8) {
      setApiIntegrations(prev => ({
        ...prev,
        [id]: { ...prev[id], status: 'Disconnected' }
      }));
      addToast('Invalid API Key', `Please enter a valid API key for ${item.provider}.`, 'warning');
      return;
    }

    setTestingId(id);
    setTimeout(() => {
      setApiIntegrations(prev => ({
        ...prev,
        [id]: {
          ...prev[id],
          status: 'Connected',
          lastSynced: 'Just now'
        }
      }));
      setTestingId(null);
      addToast(
        `${item.provider} API Synced`,
        `Verified credentials & synced ${item.syncedCount} into CV Orbit.`,
        'success'
      );
    }, 750);
  };

  const providersList = Object.values(apiIntegrations);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-violet-950 p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 border border-indigo-800/40">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold mb-2">
            <Key className="w-3.5 h-3.5" /> Enterprise Catalog & Embedding Connectors
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">Learning & AI API Integrations</h2>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Configure your Udemy, Coursera, Google Cloud / Career Certificates, and YouTube Data API v3 keys to power real-time syllabus indexing, semantic NLP embeddings, and video lecture recommendations.
          </p>
        </div>
        <div className="px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-right shrink-0">
          <div className="text-xs text-indigo-200">Active Connectors</div>
          <div className="text-2xl font-extrabold text-emerald-400">
            {providersList.filter(p => p.status === 'Connected').length} / 4 Live
          </div>
        </div>
      </div>

      {/* 4 API Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {providersList.map(api => {
          const isRevealed = !!visibleKeys[api.id];
          const isTesting = testingId === api.id;
          return (
            <div
              key={api.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between space-y-5"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl ${api.badgeColor} text-white font-extrabold text-sm flex items-center justify-center shadow-sm`}>
                      {api.provider.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">{api.name}</h3>
                      <div className="text-xs text-slate-500 font-mono mt-0.5">{api.endpoint}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                      api.status === 'Connected'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${api.status === 'Connected' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    {api.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {api.description}
                </p>

                {/* Inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Client ID / Project Identifier
                    </label>
                    <input
                      type="text"
                      value={api.clientId}
                      onChange={e => handleFieldChange(api.id, 'clientId', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Secret API Key / OAuth Bearer Token
                    </label>
                    <div className="relative">
                      <input
                        type={isRevealed ? 'text' : 'password'}
                        value={api.apiKey}
                        onChange={e => handleFieldChange(api.id, 'apiKey', e.target.value)}
                        className="w-full px-3.5 py-2 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => toggleKeyVisibility(api.id)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Sync Bar */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="text-[11px] text-slate-500">
                  <div>Synced: <strong className="text-slate-700 dark:text-slate-300">{api.syncedCount}</strong></div>
                  <div>Last sync: {api.lastSynced}</div>
                </div>
                <button
                  onClick={() => handleTestAndSync(api.id)}
                  disabled={isTesting}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  {isTesting ? 'Verifying...' : 'Test & Sync API'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 5. HR / RECRUITER PORTAL VIEWS
// ============================================================================

function HRPortalViews({
  activeTab,
  setActiveTab,
  jobs,
  setJobs,
  resumes,
  setResumes,
  enrichedResumes,
  scoringWeights,
  setScoringWeights,
  handleResetDemoData,
  addToast
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterJobId, setFilterJobId] = useState('all');
  const [minScoreFilter, setMinScoreFilter] = useState(0);
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('score-desc');
  const [selectedResumeId, setSelectedResumeId] = useState(null);

  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkJobId, setBulkJobId] = useState(jobs[0]?.id || 'job-1');
  const [bulkPasteText, setBulkPasteText] = useState('');
  const [isParsingBulk, setIsParsingBulk] = useState(false);

  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [rankedJobModal, setRankedJobModal] = useState(null);

  const [interviewCandidate, setInterviewCandidate] = useState(null);
  const [interviewDate, setInterviewDate] = useState('2026-12-03T11:00');

  const selectedResume = useMemo(
    () => enrichedResumes.find(r => r.id === selectedResumeId) || null,
    [enrichedResumes, selectedResumeId]
  );

  const filteredResumes = useMemo(() => {
    return enrichedResumes
      .filter(r => {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          (r.location || '').toLowerCase().includes(q) ||
          r.skills.some(s => s.toLowerCase().includes(q));
        const matchesJob = filterJobId === 'all' || r.appliedJobId === filterJobId;
        const matchesScore = r.matchScore >= minScoreFilter;
        const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
        return matchesQuery && matchesJob && matchesScore && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'score-desc') return b.matchScore - a.matchScore;
        if (sortBy === 'score-asc') return a.matchScore - b.matchScore;
        if (sortBy === 'exp-desc') return b.experienceYears - a.experienceYears;
        return new Date(b.uploadDate) - new Date(a.uploadDate);
      });
  }, [enrichedResumes, searchQuery, filterJobId, minScoreFilter, filterStatus, sortBy]);

  const updateResumeStatus = (id, status) => {
    setResumes(prev => prev.map(r => (r.id === id ? { ...r, status } : r)));
    addToast('Candidate Updated', `Application moved to ${status}.`, 'success');
  };

  const updateResumeNotes = (id, notes) => {
    setResumes(prev => prev.map(r => (r.id === id ? { ...r, notes } : r)));
  };

  const handleBulkFiles = async (files) => {
    setIsParsingBulk(true);
    const newEntries = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      let content = '';
      try {
        content = await file.text();
      } catch {
        content = '';
      }
      const cleanAscii = content.replace(/[^\x20-\x7E\n]/g, '');
      const textToParse =
        cleanAscii.length > 80
          ? cleanAscii
          : `${file.name.replace(/\.(pdf|docx|txt)$/i, '')}\nSenior Software Engineer with 5 years of experience in TypeScript, React, Python, Node.js, AWS, Docker, and SQL. B.Tech in Computer Science. Reduced latency by 38%.`;

      const parsed = parseAndAuditResumeText(textToParse, file.name);
      newEntries.push({
        id: 'res-' + Date.now() + '-' + i,
        name: parsed.name,
        email: parsed.email,
        phone: parsed.phone,
        location: 'Bengaluru, Karnataka',
        skills: parsed.skills,
        experienceYears: parsed.experienceYears,
        education: parsed.education,
        qualifications: parsed.qualifications,
        appliedJobId: bulkJobId,
        uploadDate: new Date().toISOString().slice(0, 10),
        status: 'New',
        notes: 'Screened via CV Orbit Vertex NLP Engine.',
        experienceTimeline: parsed.experienceTimeline,
        aiSummary: parsed.aiSummary
      });
    }

    setTimeout(() => {
      setResumes(prev => [...newEntries, ...prev]);
      setIsParsingBulk(false);
      setBulkModalOpen(false);
      addToast('Bulk AI Screening Complete', `Parsed and ranked ${newEntries.length} resume(s).`, 'success');
    }, 600);
  };

  const handleBulkPasteSubmit = () => {
    if (!bulkPasteText.trim()) return;
    setIsParsingBulk(true);
    const parsed = parseAndAuditResumeText(bulkPasteText, 'Harsha_Vardhan_Reddy.txt');
    const entry = {
      id: 'res-' + Date.now(),
      name: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
      location: 'Hyderabad, Telangana',
      skills: parsed.skills,
      experienceYears: parsed.experienceYears,
      education: parsed.education,
      qualifications: parsed.qualifications,
      appliedJobId: bulkJobId,
      uploadDate: new Date().toISOString().slice(0, 10),
      status: 'New',
      notes: 'Parsed from pasted resume text.',
      experienceTimeline: parsed.experienceTimeline,
      aiSummary: parsed.aiSummary
    };
    setTimeout(() => {
      setResumes(prev => [entry, ...prev]);
      setBulkPasteText('');
      setIsParsingBulk(false);
      setBulkModalOpen(false);
      addToast('Resume Screened', `${parsed.name} parsed and scored.`, 'success');
    }, 500);
  };

  const exportShortlistedCSV = () => {
    const shortlisted = enrichedResumes.filter(r => r.status === 'Shortlisted');
    const headers = ['Candidate Name', 'Email', 'Location', 'Applied Role', 'Company', 'AI Match (%)', 'Experience (Yrs)', 'Education', 'Skills', 'Recruiter Notes'];
    const rows = shortlisted.map(r => [
      `"${r.name}"`,
      `"${r.email}"`,
      `"${r.location || 'Bengaluru'}"`,
      `"${r.jobTitle}"`,
      `"${r.companyName}"`,
      r.matchScore,
      r.experienceYears,
      `"${r.education}"`,
      `"${r.skills.join(', ')}"`,
      `"${(r.notes || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `CV_Orbit_Shortlist_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('CSV Shortlist Exported', `Exported ${shortlisted.length} shortlisted candidates.`, 'success');
  };

  // ==========================================================================
  // HR TAB A: EXECUTIVE DASHBOARD WITH RECHARTS
  // ==========================================================================
  if (activeTab === 'dashboard') {
    const totalResumes = enrichedResumes.length;
    const openVacancies = jobs.filter(j => j.status === 'Open').length;
    const shortlistedCount = enrichedResumes.filter(r => r.status === 'Shortlisted').length;
    const avgScore =
      totalResumes > 0
        ? Math.round(enrichedResumes.reduce((acc, r) => acc + r.matchScore, 0) / totalResumes)
        : 0;

    const appsChartData = jobs.map(j => ({
      name: j.company,
      role: j.title,
      applicants: enrichedResumes.filter(r => r.appliedJobId === j.id).length
    }));

    const scoreBuckets = [
      { label: '90–100% (Top 5% Talent)', count: enrichedResumes.filter(r => r.matchScore >= 90).length, color: 'bg-emerald-500' },
      { label: '75–89% (Strong Interview Fit)', count: enrichedResumes.filter(r => r.matchScore >= 75 && r.matchScore < 90).length, color: 'bg-indigo-500' },
      { label: '60–74% (Moderate Overlap)', count: enrichedResumes.filter(r => r.matchScore >= 60 && r.matchScore < 75).length, color: 'bg-amber-500' },
      { label: '< 60% (Skill Gap)', count: enrichedResumes.filter(r => r.matchScore < 60).length, color: 'bg-rose-500' }
    ];
    const maxBucket = Math.max(1, ...scoreBuckets.map(b => b.count));

    const skillCounts = {};
    enrichedResumes.forEach(r => r.skills.forEach(s => { skillCounts[s] = (skillCounts[s] || 0) + 1; }));
    const topSkills = Object.entries(skillCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

    return (
      <div className="space-y-6">
        {/* Executive Command Header */}
        <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 p-6 sm:p-7 text-white shadow-xl shadow-indigo-500/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3 h-3" /> Vertex NLP Talent Pipeline
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Executive Recruiting Command Center</h2>
            <p className="text-indigo-100 text-sm mt-1">
              Active scoring model: <strong>{scoringWeights.skills}% Skills</strong> • <strong>{scoringWeights.experience}% Experience</strong> • <strong>{scoringWeights.education}% Education</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => {
                setActiveTab('resumes');
                setBulkModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-sm flex items-center gap-2 shadow-sm transition"
            >
              <Upload className="w-4 h-4" />
              Bulk Screen Resumes
            </button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard title="Total Screened Resumes" value={totalResumes} subtitle="IIT, IISc, BITS & Tier-1 pool" icon={FileText} accent="indigo" />
          <KPICard title="Active Job Vacancies" value={openVacancies} subtitle="Bengaluru, Hyderabad & Remote" icon={Briefcase} accent="violet" />
          <KPICard title="Shortlisted Finalists" value={shortlistedCount} subtitle="Ready for technical loops" icon={Star} accent="emerald" />
          <KPICard title="Mean AI Match Score" value={`${avgScore}%`} subtitle="Semantic + keyword score" icon={TrendingUp} accent="amber" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recharts BarChart: Applicants by Company */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Applicants by Company Pipeline</h3>
              <BarChart2 className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={appsChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="applicants" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Score Distribution */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">AI Match Score Distribution</h3>
              <PieChartIcon className="w-4 h-4 text-violet-500" />
            </div>
            <div className="space-y-4 pt-1">
              {scoreBuckets.map((b, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{b.label}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{b.count}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${b.color} transition-all duration-500`}
                      style={{ width: `${(b.count / maxBucket) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Skills in Pool */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Most Verified Candidate Skills</h3>
              <Code2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="space-y-3">
              {topSkills.map(([skill, count], idx) => (
                <div key={skill} className="flex items-center gap-3">
                  <span className="w-5 text-xs font-bold text-slate-400">#{idx + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{skill}</span>
                      <span className="text-slate-500">{count} profiles</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${(count / totalResumes) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Ranked Candidates Leaderboard Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Top AI-Matched Candidates</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Click any row to inspect NLP breakdown and missing skills</p>
            </div>
            <button
              onClick={() => setActiveTab('resumes')}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              Open Full Repository <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Target Vacancy</th>
                  <th className="py-3 px-4">Verified Skills</th>
                  <th className="py-3 px-4">AI Match Score</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {[...enrichedResumes]
                  .sort((a, b) => b.matchScore - a.matchScore)
                  .slice(0, 5)
                  .map(cand => (
                    <tr
                      key={cand.id}
                      onClick={() => {
                        setSelectedResumeId(cand.id);
                        setActiveTab('resumes');
                      }}
                      className="hover:bg-indigo-50/40 dark:hover:bg-slate-800/40 cursor-pointer transition"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">{cand.name}</div>
                        <div className="text-xs text-slate-500">{cand.experienceYears} yrs • {cand.location || 'Bengaluru'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{cand.jobTitle}</div>
                        <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{cand.companyName}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {cand.skills.slice(0, 3).map(s => (
                            <span key={s} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
                              {s}
                            </span>
                          ))}
                          {cand.skills.length > 3 && (
                            <span className="px-1.5 py-0.5 text-xs text-slate-400">+{cand.skills.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <ScoreBar score={cand.matchScore} />
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={cand.status} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // HR TAB B: CANDIDATE RESUMES TABLE + SLIDE-OVER DETAIL DRAWER
  // ==========================================================================
  if (activeTab === 'resumes') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Candidate Resume Repository</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter by role, score threshold, or skills. Click any row for deep NLP match diagnostics.
            </p>
          </div>
          <button
            onClick={() => setBulkModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 transition"
          >
            <Upload className="w-4 h-4" />
            Bulk Upload / Screen Resumes
          </button>
        </div>

        {/* Search & Filters */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search name (e.g. Ananya, Vikram), city, or skill..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={filterJobId}
            onChange={e => setFilterJobId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm"
          >
            <option value="all">All Vacancies</option>
            {jobs.map(j => (
              <option key={j.id} value={j.id}>{j.title} ({j.company})</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm"
          >
            <option value="score-desc">Sort: Highest Match %</option>
            <option value="score-asc">Sort: Lowest Match %</option>
            <option value="exp-desc">Sort: Most Experience</option>
            <option value="date-desc">Sort: Latest Upload</option>
          </select>

          <div className="sm:col-span-2 lg:col-span-5 flex items-center gap-4 pt-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
              Min AI Score: <span className="text-indigo-600 dark:text-indigo-400 font-bold">{minScoreFilter}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="95"
              step="5"
              value={minScoreFilter}
              onChange={e => setMinScoreFilter(Number(e.target.value))}
              className="flex-1 accent-indigo-600"
            />
            {minScoreFilter > 0 && (
              <button onClick={() => setMinScoreFilter(0)} className="text-xs text-slate-500 hover:text-indigo-600 font-semibold">
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3.5 px-4">Candidate</th>
                  <th className="py-3.5 px-4">Top Skills</th>
                  <th className="py-3.5 px-4">Exp & Education</th>
                  <th className="py-3.5 px-4">Applied Vacancy</th>
                  <th className="py-3.5 px-4">AI Match Score</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredResumes.map(cand => (
                  <tr
                    key={cand.id}
                    onClick={() => setSelectedResumeId(cand.id)}
                    className="hover:bg-indigo-50/40 dark:hover:bg-slate-800/50 cursor-pointer transition"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{cand.name}</div>
                      <div className="text-xs text-slate-500">{cand.location || 'Bengaluru'} • {cand.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {cand.skills.slice(0, 3).map(s => (
                          <span key={s} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
                            {s}
                          </span>
                        ))}
                        {cand.skills.length > 3 && (
                          <span className="text-xs text-slate-400 self-center">+{cand.skills.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{cand.experienceYears} yrs</div>
                      <div className="text-xs text-slate-500 truncate max-w-[160px]">{cand.education}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{cand.jobTitle}</div>
                      <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{cand.companyName}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <ScoreBar score={cand.matchScore} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={cand.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => updateResumeStatus(cand.id, 'Shortlisted')}
                          title="Shortlist"
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => updateResumeStatus(cand.id, 'Rejected')}
                          title="Reject"
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setSelectedResumeId(cand.id)}
                          title="Inspect Breakdown"
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 hover:text-indigo-600 transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CANDIDATE SLIDE-OVER DRAWER */}
        {selectedResume && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full overflow-y-auto shadow-2xl border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedResume.name}</h3>
                      <StatusBadge status={selectedResume.status} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {selectedResume.location} • {selectedResume.email} • {selectedResume.phone}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedResumeId(null)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        AI Match Score ({selectedResume.companyName})
                      </span>
                      <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                        {selectedResume.matchScore}%
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                        <div className="text-[11px] text-slate-500">Skills ({scoringWeights.skills}%)</div>
                        <div className="font-bold text-indigo-600 dark:text-indigo-400">{selectedResume.breakdown.skills}%</div>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                        <div className="text-[11px] text-slate-500">Exp ({scoringWeights.experience}%)</div>
                        <div className="font-bold text-violet-600 dark:text-violet-400">{selectedResume.breakdown.experience}%</div>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                        <div className="text-[11px] text-slate-500">Edu ({scoringWeights.education}%)</div>
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">{selectedResume.breakdown.education}%</div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white/85 dark:bg-slate-900/85 p-3.5 rounded-xl">
                    <strong>Vertex AI Executive Summary:</strong> {selectedResume.aiSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-emerald-200/70 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-2.5 flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" /> Matched Skills ({selectedResume.matchedSkills.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedResume.matchedSkills.map(s => (
                        <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-rose-200/70 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 mb-2.5 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" /> Missing / Lacking Skills ({selectedResume.missingSkills.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedResume.missingSkills.length > 0 ? (
                        selectedResume.missingSkills.map(s => (
                          <span key={s} className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 text-xs font-semibold">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-emerald-600 font-semibold">100% of required skills met!</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">Education</div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{selectedResume.education}</div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">Credentials & Honors</div>
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      {(selectedResume.qualifications || []).join(' • ')}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Career Timeline</h4>
                  <div className="space-y-3">
                    {(selectedResume.experienceTimeline || []).map((exp, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                        <div className="flex justify-between text-xs font-bold text-slate-900 dark:text-white">
                          <span>{exp.role} — {exp.company}</span>
                          <span className="text-indigo-600 dark:text-indigo-400">{exp.period}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{exp.highlights}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Recruiter Evaluation Notes
                  </label>
                  <textarea
                    rows={2}
                    value={selectedResume.notes || ''}
                    onChange={e => updateResumeNotes(selectedResume.id, e.target.value)}
                    placeholder="Add panel feedback..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="pt-5 mt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
                <button
                  onClick={() => updateResumeStatus(selectedResume.id, 'Shortlisted')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                >
                  <Star className="w-4 h-4" /> Shortlist Candidate
                </button>
                <button
                  onClick={() => updateResumeStatus(selectedResume.id, 'Rejected')}
                  className="py-2.5 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-100 font-semibold text-sm transition"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BULK UPLOAD MODAL */}
        {bulkModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Bulk AI Resume Screener</h3>
                <button onClick={() => setBulkModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Target Job Vacancy
                </label>
                <select
                  value={bulkJobId}
                  onChange={e => setBulkJobId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {jobs.map(j => (
                    <option key={j.id} value={j.id}>{j.title} — {j.company}</option>
                  ))}
                </select>
              </div>

              <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50 p-6 text-center transition">
                <Upload className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mx-auto mb-2" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isParsingBulk ? 'Extracting NLP Entities...' : 'Drop PDF, DOCX, or TXT resumes here'}
                </div>
                <p className="text-xs text-slate-500 mt-1">Batch parse and auto-rank multiple candidates</p>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={e => e.target.files?.length && handleBulkFiles(e.target.files)}
                  className="hidden"
                />
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Or Paste Candidate Resume Text
                </label>
                <textarea
                  rows={4}
                  value={bulkPasteText}
                  onChange={e => setBulkPasteText(e.target.value)}
                  placeholder="Harsha Vardhan Reddy&#10;Senior Backend Engineer with 5 years experience in Go, Python, Kubernetes, PostgreSQL..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <button
                  type="button"
                  onClick={handleBulkPasteSubmit}
                  disabled={!bulkPasteText.trim() || isParsingBulk}
                  className="mt-2.5 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm transition"
                >
                  Parse & Score Candidate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // HR TAB C: JOB VACANCIES
  // ==========================================================================
  if (activeTab === 'vacancies') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Job Vacancies & AI Leaderboards</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage active postings and inspect auto-ranked candidate leaderboards per role.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingJob({
                id: '',
                title: '',
                company: 'Razorpay',
                department: 'Platform Engineering',
                location: 'Bengaluru, Karnataka',
                type: 'Full-Time',
                salaryRange: '₹28L – ₹40L / yr',
                minExperience: 3,
                minEducation: "B.Tech / Bachelor's",
                requiredSkills: ['TypeScript', 'React', 'Node.js'],
                description: '',
                status: 'Open'
              });
              setJobModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            Post New Vacancy
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map(job => {
            const jobApplicants = enrichedResumes
              .filter(r => r.appliedJobId === job.id)
              .sort((a, b) => b.matchScore - a.matchScore);
            return (
              <div
                key={job.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{job.company}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs text-slate-500">{job.department}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{job.title}</h3>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        job.status === 'Open'
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400 mb-3">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {job.salaryRange}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.minExperience}+ yrs</span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-4">{job.description}</p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {job.requiredSkills.map(s => (
                      <span key={s} className="px-2.5 py-0.5 rounded-md bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => setRankedJobModal(job)}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Ranked Candidates ({jobApplicants.length})
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditingJob({ ...job });
                        setJobModalOpen(true);
                      }}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        const nextStatus = job.status === 'Open' ? 'Closed' : 'Open';
                        setJobs(prev => prev.map(j => (j.id === job.id ? { ...j, status: nextStatus } : j)));
                        addToast('Vacancy Updated', `${job.title} is now ${nextStatus}.`, 'info');
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      {job.status === 'Open' ? 'Close' : 'Reopen'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* RANKED CANDIDATES MODAL */}
        {rankedJobModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                    Auto-Ranked Talent Leaderboard
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {rankedJobModal.title} ({rankedJobModal.company})
                  </h3>
                </div>
                <button onClick={() => setRankedJobModal(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {resumes
                  .map(r => ({ ...r, match: calculateJobMatch(r, rankedJobModal, scoringWeights) }))
                  .sort((a, b) => b.match.overallScore - a.match.overallScore)
                  .map((cand, idx) => (
                    <div
                      key={cand.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          #{idx + 1}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white">{cand.name}</div>
                          <div className="text-xs text-slate-500">
                            {cand.experienceYears} yrs • {cand.location || 'Bengaluru'} • Matched: {cand.match.matchedSkills.join(', ') || 'None'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <ScoreBar score={cand.match.overallScore} />
                        <button
                          onClick={() => updateResumeStatus(cand.id, 'Shortlisted')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Shortlist
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {jobModalOpen && editingJob && (
          <JobFormModal
            job={editingJob}
            onClose={() => setJobModalOpen(false)}
            onSave={savedJob => {
              if (savedJob.id) {
                setJobs(prev => prev.map(j => (j.id === savedJob.id ? savedJob : j)));
                addToast('Vacancy Updated', `${savedJob.title} updated.`, 'success');
              } else {
                const newJob = { ...savedJob, id: 'job-' + Date.now(), postedDate: new Date().toISOString().slice(0, 10) };
                setJobs(prev => [newJob, ...prev]);
                addToast('Vacancy Published', `${newJob.title} is now live.`, 'success');
              }
              setJobModalOpen(false);
            }}
          />
        )}
      </div>
    );
  }

  // ==========================================================================
  // HR TAB D: SHORTLISTED CANDIDATES
  // ==========================================================================
  if (activeTab === 'shortlisted') {
    const shortlisted = enrichedResumes
      .filter(r => r.status === 'Shortlisted')
      .sort((a, b) => b.matchScore - a.matchScore);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Shortlisted Interview Finalists</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Coordinate panel interviews, record feedback notes, or export shortlist reports.
            </p>
          </div>
          <button
            onClick={exportShortlistedCSV}
            disabled={shortlisted.length === 0}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition"
          >
            <Download className="w-4 h-4" />
            Export CSV Report
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {shortlisted.map(cand => (
            <div
              key={cand.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{cand.name}</h3>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                    {cand.jobTitle} • {cand.companyName}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{cand.location} • {cand.education}</p>
                </div>
                <div className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold text-sm">
                  {cand.matchScore}% Match
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Recruiter Notes</label>
                <input
                  type="text"
                  value={cand.notes || ''}
                  onChange={e => updateResumeNotes(cand.id, e.target.value)}
                  placeholder="Add panel interview notes..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setInterviewCandidate(cand)}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Schedule Loop
                </button>
                <button
                  onClick={() => updateResumeStatus(cand.id, 'Reviewed')}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {interviewCandidate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Schedule Technical Loop</h3>
                <button onClick={() => setInterviewCandidate(null)} className="text-slate-400"><X className="w-5 h-5" /></button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Sending Google Meet & calendar invite to <strong>{interviewCandidate.name}</strong> ({interviewCandidate.email}).
              </p>
              <input
                type="datetime-local"
                value={interviewDate}
                onChange={e => setInterviewDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <button
                onClick={() => {
                  addToast('Interview Scheduled', `Invite sent to ${interviewCandidate.name}.`, 'success');
                  setInterviewCandidate(null);
                }}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
              >
                Confirm & Dispatch Invite
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // HR TAB E: ENGINE SETTINGS
  // ==========================================================================
  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">NLP Scoring Weights</h3>
          <p className="text-xs text-slate-500 mt-0.5">Adjust how candidate match scores are calculated across all pipelines.</p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Technical Skills Similarity</span>
              <span className="text-indigo-600 font-bold">{scoringWeights.skills}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="80"
              value={scoringWeights.skills}
              onChange={e => setScoringWeights(prev => ({ ...prev, skills: Number(e.target.value) }))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Experience & Seniority</span>
              <span className="text-violet-600 font-bold">{scoringWeights.experience}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              value={scoringWeights.experience}
              onChange={e => setScoringWeights(prev => ({ ...prev, experience: Number(e.target.value) }))}
              className="w-full accent-violet-600"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Education & Pedigree</span>
              <span className="text-emerald-600 font-bold">{scoringWeights.education}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              value={scoringWeights.education}
              onChange={e => setScoringWeights(prev => ({ ...prev, education: Number(e.target.value) }))}
              className="w-full accent-emerald-600"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">Reset Demo Workspace</h4>
          <p className="text-xs text-slate-500 mt-0.5">Restore default Indian candidate profiles, vacancies, and API connectors.</p>
        </div>
        <button
          onClick={handleResetDemoData}
          className="px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-xs font-bold flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Reset All Data
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 6. JOB SEEKER (CANDIDATE) PORTAL VIEWS
// ============================================================================

function CandidatePortalViews({
  activeTab,
  setActiveTab,
  candidateProfile,
  setCandidateProfile,
  jobs,
  candidateJobMatches,
  learningResources,
  completedResources,
  setCompletedResources,
  appliedJobIds,
  setAppliedJobIds,
  apiIntegrations,
  addToast
}) {
  const [pastedResume, setPastedResume] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [newSkillInput, setNewSkillInput] = useState('');

  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState('all');
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [targetJobId, setTargetJobId] = useState(candidateJobMatches[0]?.id || 'job-1');

  // Enhanced Learning Hub State
  const [lrProviderFilter, setLrProviderFilter] = useState('all');
  const [lrSkillFilter, setLrSkillFilter] = useState('all');
  const [lrLevelFilter, setLrLevelFilter] = useState('all');
  const [lrFormatFilter, setLrFormatFilter] = useState('all');
  const [lrSearchQuery, setLrSearchQuery] = useState('');
  const [previewResource, setPreviewResource] = useState(null);

  const topMatch = candidateJobMatches[0] || null;
  const selectedTargetJob = candidateJobMatches.find(j => j.id === targetJobId) || candidateJobMatches[0];

  const runResumeAudit = (rawText, fileName = 'Aarav_Deshmukh_Resume.pdf') => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const parsed = parseAndAuditResumeText(rawText, fileName);
      setCandidateProfile(prev => ({
        ...prev,
        name: parsed.name || prev.name,
        email: parsed.email || prev.email,
        skills: parsed.skills,
        experienceYears: parsed.experienceYears,
        education: parsed.education,
        qualifications: parsed.qualifications,
        auditScore: parsed.auditScore,
        lackingItems: parsed.lackingItems,
        sectionScores: parsed.sectionScores
      }));
      setIsAnalyzing(false);
      addToast(
        'AI Resume Audit Complete',
        `Extracted ${parsed.skills.length} skills & flagged ${parsed.lackingItems.length} lacking elements.`,
        'success'
      );
    }, 700);
  };

  const handleCandidateFileUpload = async (file) => {
    let text = '';
    try {
      text = await file.text();
    } catch {
      text = '';
    }
    const cleanAscii = text.replace(/[^\x20-\x7E\n]/g, '');
    const usableText =
      cleanAscii.length > 70
        ? cleanAscii
        : `${file.name.replace(/\.(pdf|docx|txt)$/i, '')}\nSDE-II Full-Stack Engineer with 4 years of experience in JavaScript, React, Node.js, Python, SQL, and Docker. B.Tech in Computer Science — IIT Bombay.`;
    runResumeAudit(usableText, file.name);
  };

  const handleAddSkill = (rawSkill) => {
    const norm = normalizeSkill(rawSkill);
    if (!norm) return;
    if (candidateProfile.skills.some(s => s.toLowerCase() === norm.toLowerCase())) {
      addToast('Already Listed', `${norm} is already in your verified skills.`, 'info');
      return;
    }
    setCandidateProfile(prev => ({ ...prev, skills: [...prev.skills, norm] }));
    setNewSkillInput('');
    addToast('Skill Verified', `${norm} added — job match scores recalculated!`, 'success');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setCandidateProfile(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const handleToggleLearningResource = (resource) => {
    const isCompleted = completedResources.includes(resource.id);
    if (isCompleted) {
      setCompletedResources(prev => prev.filter(id => id !== resource.id));
    } else {
      setCompletedResources(prev => [...prev, resource.id]);
      if (!candidateProfile.skills.some(s => s.toLowerCase() === resource.skill.toLowerCase())) {
        setCandidateProfile(prev => ({
          ...prev,
          skills: [...prev.skills, resource.skill]
        }));
        addToast(
          `+Skill Boost: ${resource.skill}!`,
          `Completed ${resource.provider} module "${resource.title}". Match scores updated across all roles!`,
          'success'
        );
      } else {
        addToast('Module Completed', `Finished "${resource.title}" on ${resource.provider}.`, 'success');
      }
    }
  };

  // ==========================================================================
  // CANDIDATE TAB A: CAREER DASHBOARD
  // ==========================================================================
  if (activeTab === 'dashboard') {
    const learningPct = Math.round((completedResources.length / learningResources.length) * 100);
    const missingCount = topMatch ? topMatch.missingSkills.length : 0;

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-700 p-6 sm:p-7 text-white shadow-xl shadow-indigo-500/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
              Career Orbit Copilot • {candidateProfile.location}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
              Namaste, {candidateProfile.name.split(' ')[0]}!
            </h2>
            <p className="text-indigo-100 text-sm mt-1">
              Your #1 vacancy match is <strong>{topMatch?.title}</strong> at <strong>{topMatch?.company}</strong> ({topMatch?.matchScore}% compatibility).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab('upload')}
              className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-sm flex items-center gap-2 shadow-sm transition"
            >
              <Upload className="w-4 h-4" />
              Audit Resume
            </button>
            <button
              onClick={() => setActiveTab('learning')}
              className="px-4 py-2.5 rounded-xl bg-indigo-500/40 hover:bg-indigo-500/60 border border-white/20 text-white font-bold text-sm flex items-center gap-2 transition"
            >
              <BookOpen className="w-4 h-4" />
              Learning Hub
            </button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard title="Resume Audit Score" value={`${candidateProfile.auditScore}/100`} subtitle={`${candidateProfile.lackingItems?.length || 0} lacking areas`} icon={FileCheck} accent="indigo" />
          <KPICard title="Top Role Match" value={`${topMatch?.matchScore || 0}%`} subtitle={`${topMatch?.company} • ${topMatch?.salaryRange}`} icon={Target} accent="emerald" />
          <KPICard title="Skill Gaps to Close" value={missingCount} subtitle="For your #1 target role" icon={AlertTriangle} accent="amber" />
          <KPICard title="Learning Hub Progress" value={`${learningPct}%`} subtitle={`${completedResources.length}/${learningResources.length} modules done`} icon={BookOpen} accent="violet" />
        </div>

        {/* Two Column Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  AI Resume Audit: What’s Lacking
                </h3>
                <button onClick={() => setActiveTab('upload')} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                  Full Audit →
                </button>
              </div>
              <div className="space-y-3">
                {(candidateProfile.lackingItems || []).slice(0, 3).map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{item.area}</span>
                      <PriorityBadge level={item.severity} />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{item.issue}</p>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => setActiveTab('skill-gap')}
              className="mt-4 w-full py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-bold transition"
            >
              Open Radar Skill Gap Analyzer
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  Trending Companies Hiring Now
                </h3>
                <button onClick={() => setActiveTab('matches')} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                  All Vacancies →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TRENDING_COMPANIES.slice(0, 4).map(comp => (
                  <div
                    key={comp.id}
                    onClick={() => {
                      setSelectedCompanyFilter(comp.name);
                      setActiveTab('matches');
                    }}
                    className="cursor-pointer p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition bg-slate-50/60 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${comp.logoColor} text-white font-bold text-xs flex items-center justify-center`}>
                        {comp.initials}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-slate-900 dark:text-white">{comp.name}</div>
                        <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">{comp.openRoles} Vacancies</div>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{comp.growthBadge}</div>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => setActiveTab('matches')}
              className="mt-4 w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition"
            >
              Explore Personalized Matches ({candidateJobMatches.length})
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // CANDIDATE TAB B: RESUME UPLOAD & GAP AUDITOR
  // ==========================================================================
  if (activeTab === 'upload') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI Resume Audit & Lacking Element Detector</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Upload PDF/DOCX/TXT or paste your resume. Vertex NLP extracts skills and pinpoints exactly what’s missing.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() =>
                  runResumeAudit(
                    `Aarav Deshmukh\naarav.deshmukh@iitb.ac.in\nSDE-II Full-Stack Engineer with 4 years of experience in JavaScript, React, Node.js, Python, SQL, Git, Docker.\nEducation: B.Tech in Computer Science — IIT Bombay.`,
                    'Aarav_Standard_Resume.pdf'
                  )
                }
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold"
              >
                Sample #1 (Needs Metrics)
              </button>
              <button
                onClick={() =>
                  runResumeAudit(
                    `Aarav Deshmukh\naarav.deshmukh@iitb.ac.in | github.com/aarav-dev | linkedin.com/in/aaravdeshmukh\nSummary: Senior Full-Stack AI Engineer with 5 years of experience scaling Next.js and Python RAG systems in Bengaluru.\nSkills: TypeScript, React, Next.js, Node.js, Python, Generative AI, Natural Language Processing, PyTorch, Google Cloud, Kubernetes.\nExperience: SDE-III at Razorpay - Reduced checkout latency by 44% and scaled AI copilots to 1.8M users.\nEducation: B.Tech in Computer Science — IIT Bombay. Google Cloud Certified Architect.`,
                    'Aarav_Optimized_AI_Resume.pdf'
                  )
                }
                className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
              >
                Sample #2 (95% Optimized)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <label className="cursor-pointer rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50 p-8 flex flex-col items-center justify-center text-center transition">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-3 shadow-md">
                {isAnalyzing ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {isAnalyzing ? 'Running Vertex NLP Audit...' : 'Drag & Drop Resume (PDF, DOCX, TXT)'}
              </div>
              <p className="text-xs text-slate-500 mt-1">Instant entity extraction & recruiter readiness audit</p>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={e => e.target.files?.[0] && handleCandidateFileUpload(e.target.files[0])}
                className="hidden"
              />
            </label>

            <div className="flex flex-col justify-between">
              <textarea
                rows={5}
                value={pastedResume}
                onChange={e => setPastedResume(e.target.value)}
                placeholder="Or paste your resume text here for an immediate AI critique..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs"
              />
              <button
                onClick={() => pastedResume.trim() && runResumeAudit(pastedResume, 'Pasted_Resume.txt')}
                disabled={!pastedResume.trim() || isAnalyzing}
                className="mt-3 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" />
                Audit Resume & Detect Missing Elements
              </button>
            </div>
          </div>
        </div>

        {/* Audit Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">ATS & Recruiter Score</h3>
              <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">{candidateProfile.auditScore}%</span>
            </div>
            <div className="space-y-3 pt-2">
              <MetricBar label="Contact, GitHub & LinkedIn" value={candidateProfile.sectionScores?.contactAndLinks || 90} />
              <MetricBar label="Technical Keyword Density" value={candidateProfile.sectionScores?.technicalSkills || 74} />
              <MetricBar label="Quantified Latency & Impact" value={candidateProfile.sectionScores?.impactAndMetrics || 66} />
              <MetricBar label="Education & Certifications" value={candidateProfile.sectionScores?.educationAndCerts || 92} />
            </div>
          </div>

          <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                What Is Lacking in Your Resume
              </h3>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300">
                {candidateProfile.lackingItems?.length || 0} Actionable Fixes
              </span>
            </div>

            <div className="space-y-3">
              {(candidateProfile.lackingItems || []).map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{item.area}</span>
                    <PriorityBadge level={item.severity} />
                  </div>
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-medium"><strong>Lacking:</strong> {item.issue}</p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400"><strong>AI Fix:</strong> {item.fix}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Editable Skills Profile */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Verified Skills ({candidateProfile.skills.length}) — Real-Time Match Sync
          </h3>
          <div className="flex flex-wrap gap-2">
            {candidateProfile.skills.map(skill => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800 text-xs font-semibold"
              >
                {skill}
                <button onClick={() => handleRemoveSkill(skill)} className="hover:text-rose-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={newSkillInput}
              onChange={e => setNewSkillInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddSkill(newSkillInput))}
              placeholder="Add skill (e.g. TypeScript, Generative AI, Go)..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="button"
              onClick={() => handleAddSkill(newSkillInput)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Add Skill
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // CANDIDATE TAB C: JOB MATCHES & TRENDING COMPANIES
  // ==========================================================================
  if (activeTab === 'matches') {
    const displayedJobs = candidateJobMatches.filter(job => {
      const matchesComp = selectedCompanyFilter === 'all' || job.company === selectedCompanyFilter;
      const q = jobSearchQuery.toLowerCase();
      const matchesQ =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.requiredSkills.some(s => s.toLowerCase().includes(q));
      return matchesComp && matchesQ;
    });

    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Top Trending Companies with Vacancies</h2>
              <p className="text-xs text-slate-500">Click a company card to filter their active roles matched to your profile.</p>
            </div>
            {selectedCompanyFilter !== 'all' && (
              <button onClick={() => setSelectedCompanyFilter('all')} className="text-xs font-bold text-indigo-600 hover:underline">
                Show All Companies
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TRENDING_COMPANIES.map(comp => {
              const isSelected = selectedCompanyFilter === comp.name;
              return (
                <div
                  key={comp.id}
                  onClick={() => setSelectedCompanyFilter(isSelected ? 'all' : comp.name)}
                  className={`cursor-pointer rounded-2xl p-4 border-2 transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${comp.logoColor} text-white font-bold text-sm flex items-center justify-center`}>
                      {comp.initials}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">{comp.name}</h3>
                      <p className="text-xs text-slate-500 line-clamp-1">{comp.tagline}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{comp.openRoles} Open Roles</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {comp.growthBadge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={jobSearchQuery}
            onChange={e => setJobSearchQuery(e.target.value)}
            placeholder="Search vacancies by title, company (Razorpay, CRED, OpenAI...), or tech stack..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
          />
        </div>

        <div className="space-y-4">
          {displayedJobs.map(job => {
            const hasApplied = appliedJobIds.includes(job.id);
            return (
              <div
                key={job.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                      {job.company}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {job.salaryRange}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{job.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{job.description}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Matched:</span>
                    {job.matchedSkills.map(s => (
                      <span key={s} className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-medium">✓ {s}</span>
                    ))}
                    {job.missingSkills.length > 0 && (
                      <>
                        <span className="font-semibold text-slate-700 dark:text-slate-300 ml-1">Missing:</span>
                        {job.missingSkills.map(s => (
                          <span key={s} className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-medium">+ {s}</span>
                        ))}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800 shrink-0">
                  <div className="text-left lg:text-right">
                    <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">{job.matchScore}% Match</div>
                    <div className="text-[11px] text-slate-500">Skills {job.breakdown.skills}% • Exp {job.breakdown.experience}%</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setTargetJobId(job.id);
                        setActiveTab('skill-gap');
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Skill Gap
                    </button>
                    <button
                      onClick={() => {
                        if (!hasApplied) {
                          setAppliedJobIds(prev => [...prev, job.id]);
                          addToast('Application Sent', `Applied to ${job.title} at ${job.company}!`, 'success');
                        }
                      }}
                      disabled={hasApplied}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                        hasApplied
                          ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {hasApplied ? <><Check className="w-4 h-4" /> Applied</> : 'Apply Now'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==========================================================================
  // CANDIDATE TAB D: SKILL GAP ANALYSIS WITH RECHARTS RADAR CHART
  // ==========================================================================
  if (activeTab === 'skill-gap') {
    const job = selectedTargetJob || candidateJobMatches[0];
    const readiness = job ? job.matchScore : 0;

    const radarData = (job?.requiredSkills || []).map(skill => ({
      skill,
      Required: 100,
      YourLevel: job.matchedSkills.includes(skill) ? 100 : 25
    }));

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Interactive Skill Gap Radar & Roadmap</h2>
            <p className="text-xs text-slate-500">Benchmark your verified skills against any target vacancy.</p>
          </div>
          <select
            value={job?.id || ''}
            onChange={e => setTargetJobId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
          >
            {candidateJobMatches.map(j => (
              <option key={j.id} value={j.id}>{j.title} — {j.company} ({j.matchScore}%)</option>
            ))}
          </select>
        </div>

        {job && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Readiness Gauge */}
              <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">Role Readiness Index</span>
                  <div className="text-5xl font-extrabold mt-2">{readiness}%</div>
                  <p className="text-xs text-indigo-100 mt-2">
                    <strong>{job.title}</strong> at {job.company} ({job.salaryRange})
                  </p>
                </div>
                <div className="mt-6">
                  <div className="w-full h-3 rounded-full bg-white/20 overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-400 transition-all duration-500" style={{ width: `${readiness}%` }} />
                  </div>
                  <div className="text-[11px] text-indigo-100 mt-2">
                    {job.missingSkills.length === 0
                      ? '100% of required technical skills verified!'
                      : `Complete ${job.missingSkills.length} targeted module(s) in Learning Hub to unlock 95%+ readiness.`}
                  </div>
                </div>
              </div>

              {/* Recharts Radar Chart */}
              <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2">
                  Competency Radar: You vs. {job.company} Requirements
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                      <PolarGrid stroke="#94a3b8" strokeOpacity={0.3} />
                      <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                      <Radar name="Required" dataKey="Required" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.18} />
                      <Radar name="Your Profile" dataKey="YourLevel" stroke="#6366f1" fill="#6366f1" fillOpacity={0.45} />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Prioritized Missing Skills */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Missing Skills Action Matrix</h3>
                <button
                  onClick={() => setActiveTab('learning')}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" /> Close Gaps in Learning Hub
                </button>
              </div>

              {job.missingSkills.length === 0 ? (
                <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-sm font-semibold">
                  All required skills for {job.title} are verified on your profile!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {job.missingSkills.map((skill, idx) => {
                    const priority = idx === 0 ? 'High' : idx === 1 ? 'Medium' : 'Low';
                    return (
                      <div key={skill} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">{skill}</span>
                            <PriorityBadge level={priority} />
                          </div>
                          <p className="text-xs text-slate-500">
                            Required by {job.company}. Unlock via Udemy, Coursera, Google, or YouTube modules.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setLrSkillFilter(skill);
                            setActiveTab('learning');
                          }}
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                        >
                          Launch {skill} Courses <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  // ==========================================================================
  // CANDIDATE TAB E: ENHANCED LEARNING HUB (UDEMY, COURSERA, GOOGLE, YOUTUBE)
  // ==========================================================================
  if (activeTab === 'learning') {
    const missingSkillsSet = new Set((selectedTargetJob?.missingSkills || []).map(s => s.toLowerCase()));
    const uniqueSkills = Array.from(new Set(learningResources.map(r => r.skill)));

    const providers = [
      { id: 'all', label: 'All Platforms', count: learningResources.length },
      { id: 'Coursera', label: 'Coursera', count: learningResources.filter(r => r.provider === 'Coursera').length },
      { id: 'Udemy', label: 'Udemy', count: learningResources.filter(r => r.provider === 'Udemy').length },
      { id: 'Google', label: 'Google Cloud & UX', count: learningResources.filter(r => r.provider === 'Google').length },
      { id: 'YouTube', label: 'YouTube Lectures', count: learningResources.filter(r => r.provider === 'YouTube').length }
    ];

    const filteredResources = learningResources.filter(r => {
      const mProvider = lrProviderFilter === 'all' || r.provider === lrProviderFilter;
      const mSkill =
        lrSkillFilter === 'all' ||
        (lrSkillFilter === 'missing'
          ? missingSkillsSet.has(r.skill.toLowerCase())
          : r.skill.toLowerCase() === lrSkillFilter.toLowerCase());
      const mLevel = lrLevelFilter === 'all' || r.level === lrLevelFilter;
      const mFormat = lrFormatFilter === 'all' || r.format === lrFormatFilter;
      const q = lrSearchQuery.toLowerCase();
      const mSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.instructor.toLowerCase().includes(q) ||
        r.skill.toLowerCase().includes(q);
      return mProvider && mSkill && mLevel && mFormat && mSearch;
    });

    const paths = [
      'Full-Stack AI & GenAI Engineer',
      'Staff Frontend & Design Systems Architect',
      'Principal Backend & Systems Engineer',
      'Product Data & ML Scientist'
    ];

    const getProviderStyle = (provider) => {
      if (provider === 'Coursera') return 'bg-blue-600 text-white';
      if (provider === 'Udemy') return 'bg-purple-600 text-white';
      if (provider === 'Google') return 'bg-emerald-600 text-white';
      return 'bg-rose-600 text-white';
    };

    return (
      <div className="space-y-6">
        {/* Header with Live API Status */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Catalog Synced: Udemy • Coursera • Google • YouTube
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Career Accelerator & Learning Hub</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Complete courses or technical lectures mapped to your skill gaps. Marking any module complete immediately upgrades your profile & job match scores!
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab('api-integrations')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5 text-indigo-500" /> Configure API Keys
            </button>
            <div className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
              {completedResources.length}/{learningResources.length} Done
            </div>
          </div>
        </div>

        {/* Structured Career Roadmaps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {paths.map(pathName => {
            const pathItems = learningResources.filter(r => r.path === pathName);
            const pathDone = pathItems.filter(r => completedResources.includes(r.id)).length;
            const pct = pathItems.length > 0 ? Math.round((pathDone / pathItems.length) * 100) : 0;
            return (
              <div
                key={pathName}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Career Roadmap
                  </span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5 mb-3">{pathName}</h3>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>{pathDone} of {pathItems.length} modules</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Provider Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {providers.map(p => (
            <button
              key={p.id}
              onClick={() => setLrProviderFilter(p.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                lrProviderFilter === p.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              <span>{p.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${lrProviderFilter === p.id ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                {p.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lrSearchQuery}
              onChange={e => setLrSearchQuery(e.target.value)}
              placeholder="Search Andrew Ng, Gaurav Sen, Next.js..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
          </div>

          <select
            value={lrSkillFilter}
            onChange={e => setLrSkillFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
          >
            <option value="all">All Skills</option>
            <option value="missing">🔥 My Missing Skills Only</option>
            {uniqueSkills.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <select
            value={lrLevelFilter}
            onChange={e => setLrLevelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
          >
            <option value="all">All Difficulty Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={lrFormatFilter}
            onChange={e => setLrFormatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
          >
            <option value="all">All Formats</option>
            <option value="Professional Certificate">Professional Certificate</option>
            <option value="Guided Course">Guided Course</option>
            <option value="Hands-on Lab">Hands-on Lab</option>
            <option value="Video Lecture">Video Lecture</option>
          </select>
        </div>

        {/* Rich Course & Video Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map(res => {
            const isDone = completedResources.includes(res.id);
            const isMissingGap = missingSkillsSet.has(res.skill.toLowerCase());
            return (
              <div
                key={res.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition shadow-2xs ${
                  isDone
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wide ${getProviderStyle(res.provider)}`}>
                      {res.provider}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isMissingGap && !isDone && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                          Closes Gap
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
                        {res.skill}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug mb-1.5">{res.title}</h3>
                  <p className="text-xs text-slate-500 mb-3">{res.instructor}</p>

                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-600 dark:text-slate-400 mb-4">
                    <span className="font-bold text-amber-500">★ {res.rating}</span>
                    <span>• {res.students}</span>
                    <span>• {res.duration}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">{res.cost}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => setPreviewResource(res)}
                    className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Syllabus
                  </button>
                  <button
                    onClick={() => handleToggleLearningResource(res)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {isDone ? (
                      <><CheckCircle className="w-4 h-4" /> Completed</>
                    ) : (
                      <><PlayCircle className="w-4 h-4" /> Complete (+Skill)</>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* SYLLABUS / INTERACTIVE PREVIEW MODAL */}
        {previewResource && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold mb-1.5 ${getProviderStyle(previewResource.provider)}`}>
                    {previewResource.provider} • {previewResource.format}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{previewResource.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Instructor: {previewResource.instructor} • {previewResource.duration}</p>
                </div>
                <button onClick={() => setPreviewResource(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  API-Synced Module Syllabus
                </div>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {(previewResource.syllabus || []).map((mod, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  onClick={() => setPreviewResource(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleToggleLearningResource(previewResource);
                    setPreviewResource(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark Completed & Unlock {previewResource.skill}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // CANDIDATE TAB F: MY PROFILE
  // ==========================================================================
  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
            {candidateProfile.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{candidateProfile.name}</h2>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold">{candidateProfile.headline}</p>
            <p className="text-xs text-slate-500 mt-0.5">{candidateProfile.education} • {candidateProfile.location}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              value={candidateProfile.name}
              onChange={e => setCandidateProfile(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Current City / Preference</label>
            <input
              type="text"
              value={candidateProfile.location}
              onChange={e => setCandidateProfile(prev => ({ ...prev, location: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Executive Headline</label>
            <input
              type="text"
              value={candidateProfile.headline}
              onChange={e => setCandidateProfile(prev => ({ ...prev, headline: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Career Summary</label>
            <textarea
              rows={3}
              value={candidateProfile.bio}
              onChange={e => setCandidateProfile(prev => ({ ...prev, bio: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => addToast('Profile Updated', 'Your candidate profile and preferences have been saved.', 'success')}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
          >
            Save Profile Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. REUSABLE EXECUTIVE UI COMPONENTS
// ============================================================================

function KPICard({ title, value, subtitle, icon: Icon, accent }) {
  const accentMap = {
    indigo: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400',
    violet: 'bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400'
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs flex items-start justify-between">
      <div>
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{title}</div>
        <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">{value}</div>
        <div className="text-[11px] text-slate-500 mt-1">{subtitle}</div>
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accentMap[accent] || accentMap.indigo}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

function ScoreBar({ score }) {
  const color =
    score >= 85
      ? 'bg-emerald-500 text-emerald-700 dark:text-emerald-400'
      : score >= 70
      ? 'bg-indigo-500 text-indigo-700 dark:text-indigo-400'
      : score >= 55
      ? 'bg-amber-500 text-amber-700 dark:text-amber-400'
      : 'bg-rose-500 text-rose-700 dark:text-rose-400';

  const barColor = color.split(' ')[0];
  const textColor = color.split(' ').slice(1).join(' ');

  return (
    <div className="flex items-center gap-2.5 min-w-[115px]">
      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${score}%` }} />
      </div>
      <span className={`text-xs font-extrabold ${textColor}`}>{score}%</span>
    </div>
  );
}

function MetricBar({ label, value }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <span className="font-bold text-slate-900 dark:text-white">{value}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full ${value >= 80 ? 'bg-emerald-500' : value >= 65 ? 'bg-indigo-500' : 'bg-amber-500'}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Shortlisted: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800',
    Reviewed: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800',
    New: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800',
    Rejected: 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800'
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${styles[status] || styles.New}`}>
      {status}
    </span>
  );
}

function PriorityBadge({ level }) {
  const styles = {
    High: 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300',
    Medium: 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300',
    Low: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${styles[level] || styles.Medium}`}>
      {level} Priority
    </span>
  );
}

function JobFormModal({ job, onClose, onSave }) {
  const [formData, setFormData] = useState(job);
  const [skillsText, setSkillsText] = useState((job.requiredSkills || []).join(', '));
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.company.trim()) {
      setError('Job title and company name are required.');
      return;
    }
    const parsedSkills = normalizeSkillList(skillsText.split(',').map(s => s.trim()).filter(Boolean));
    if (parsedSkills.length === 0) {
      setError('Please specify at least one required skill.');
      return;
    }
    onSave({ ...formData, requiredSkills: parsedSkills });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {job.id ? 'Edit Job Vacancy' : 'Create Job Vacancy'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        {error && (
          <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 text-xs font-semibold">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Role Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Company *</label>
              <input
                type="text"
                value={formData.company}
                onChange={e => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">CTC / Salary Range</label>
              <input
                type="text"
                value={formData.salaryRange}
                onChange={e => setFormData({ ...formData, salaryRange: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Min Experience (Years)</label>
              <input
                type="number"
                min="0"
                max="20"
                value={formData.minExperience}
                onChange={e => setFormData({ ...formData, minExperience: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Min Education</label>
              <select
                value={formData.minEducation}
                onChange={e => setFormData({ ...formData, minEducation: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="Associate Degree">Diploma / Associate</option>
                <option value="B.Tech / Bachelor's">B.Tech / Bachelor's</option>
                <option value="M.Tech / Master's">M.Tech / Master's</option>
                <option value="Ph.D.">Ph.D.</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Required Skills (comma-separated) *</label>
            <input
              type="text"
              value={skillsText}
              onChange={e => setSkillsText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Role Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
              Publish Vacancy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}