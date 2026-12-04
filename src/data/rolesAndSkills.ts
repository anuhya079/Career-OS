import type {
  CareerState,
  JourneyStage,
  NextAction,
  RoleDefinition,
  RoleFitResult,
  SkillGapItem,
  SkillLevel,
  SkillMeta,
  TargetRole,
} from "../types/career";

export const ALL_ROLES: TargetRole[] = [
  "Software Developer",
  "Data Analyst",
  "ML Engineer",
  "Web Developer",
  "Cybersecurity Analyst",
];

export const SKILL_LEVEL_LABELS: Record<SkillLevel, string> = {
  none: "None",
  learning: "Learning",
  can_use: "Can use",
  strong: "Strong",
};

export const SKILL_LEVEL_NUMERIC: Record<SkillLevel, number> = {
  none: 0,
  learning: 1,
  can_use: 2,
  strong: 3,
};

export const SKILLS_CATALOG: Record<string, SkillMeta> = {
  dsa: {
    id: "dsa",
    name: "Data Structures & Algorithms",
    category: "Core CS",
    description: "Arrays, trees, graphs, recursion, and time/space complexity analysis.",
    keywords: ["algorithm", "data structure", "dsa", "leetcode", "complexity", "graph", "tree"],
  },
  git: {
    id: "git",
    name: "Git & Version Control",
    category: "Workflow",
    description: "Branching, pull requests, resolving merge conflicts, and clean commit history.",
    keywords: ["git", "github", "gitlab", "version control", "pull request"],
  },
  oop_clean_code: {
    id: "oop_clean_code",
    name: "Object-Oriented Design & Clean Code",
    category: "Core CS",
    description: "Modular functions, SOLID principles, refactoring, and readable architecture.",
    keywords: ["oop", "object-oriented", "design pattern", "java", "c++", "modular", "refactor"],
  },
  sql_db: {
    id: "sql_db",
    name: "SQL & Relational Databases",
    category: "Data & Backend",
    description: "Joins, aggregations, indexing, schema design, and query optimisation.",
    keywords: ["sql", "postgres", "mysql", "database", "query", "schema", "rdbms"],
  },
  rest_apis: {
    id: "rest_apis",
    name: "REST APIs & Backend Services",
    category: "Backend",
    description: "HTTP methods, status codes, authentication, validation, and JSON endpoints.",
    keywords: ["api", "rest", "express", "node", "backend", "fastapi", "spring", "endpoint"],
  },
  testing_debug: {
    id: "testing_debug",
    name: "Automated Testing & Debugging",
    category: "Engineering Quality",
    description: "Unit tests, integration checks, stack-trace debugging, and edge-case thinking.",
    keywords: ["test", "jest", "pytest", "unit test", "debug", "integration", "qa"],
  },
  system_design: {
    id: "system_design",
    name: "System Design Basics",
    category: "Architecture",
    description: "Caching, load balancing, database scaling, and trade-off reasoning.",
    keywords: ["system design", "caching", "redis", "scalability", "architecture", "microservice"],
  },
  linux_cli: {
    id: "linux_cli",
    name: "Linux & Command Line",
    category: "Systems",
    description: "Shell scripting, file permissions, process inspection, and SSH workflows.",
    keywords: ["linux", "bash", "shell", "cli", "ubuntu", "terminal", "ssh"],
  },
  python: {
    id: "python",
    name: "Python Programming",
    category: "Programming",
    description: "Clean scripting, list/dict comprehensions, virtual environments, and standard library.",
    keywords: ["python", "pip", "venv", "script"],
  },
  data_cleaning: {
    id: "data_cleaning",
    name: "Data Cleaning & Pandas",
    category: "Analytics",
    description: "Handling missing values, reshaping tables, and exploratory data analysis.",
    keywords: ["pandas", "numpy", "data cleaning", "eda", "wrangling", "etl"],
  },
  data_viz: {
    id: "data_viz",
    name: "Data Visualisation & BI",
    category: "Analytics",
    description: "Choosing the right chart, building dashboards, and communicating insight clearly.",
    keywords: ["tableau", "power bi", "matplotlib", "seaborn", "chart", "dashboard", "excel"],
  },
  stats_prob: {
    id: "stats_prob",
    name: "Statistics & Hypothesis Testing",
    category: "Mathematics",
    description: "Distributions, confidence intervals, A/B testing, and correlation vs causation.",
    keywords: ["statistics", "probability", "hypothesis", "a/b test", "regression", "variance"],
  },
  spreadsheets: {
    id: "spreadsheets",
    name: "Spreadsheets & Pivot Analysis",
    category: "Analytics",
    description: "Lookup formulas, pivot tables, conditional logic, and clean reporting models.",
    keywords: ["excel", "sheets", "pivot", "vlookup", "xlookup", "spreadsheet"],
  },
  ml_algorithms: {
    id: "ml_algorithms",
    name: "Supervised & Unsupervised ML",
    category: "Machine Learning",
    description: "Regression, trees, clustering, cross-validation, and overfitting prevention.",
    keywords: ["scikit-learn", "machine learning", "classification", "clustering", "xgboost", "model"],
  },
  deep_learning: {
    id: "deep_learning",
    name: "Deep Learning Frameworks (PyTorch / TF)",
    category: "Machine Learning",
    description: "Neural networks, training loops, loss functions, and GPU/tensor basics.",
    keywords: ["pytorch", "tensorflow", "neural", "cnn", "transformer", "deep learning"],
  },
  feature_eng: {
    id: "feature_eng",
    name: "Feature Engineering & Model Evaluation",
    category: "Machine Learning",
    description: "Precision/recall/F1, ROC-AUC, data leakage prevention, and error analysis.",
    keywords: ["feature engineering", "f1", "precision", "recall", "auc", "evaluation"],
  },
  ml_deployment: {
    id: "ml_deployment",
    name: "Model Serving & Experiment Tracking",
    category: "MLOps",
    description: "Packaging models behind APIs, reproducibility, and monitoring drift.",
    keywords: ["mlflow", "docker", "fastapi", "deploy", "inference", "pipeline"],
  },
  html_css: {
    id: "html_css",
    name: "Semantic HTML & Responsive CSS",
    category: "Frontend",
    description: "Accessible markup, Flexbox/Grid, responsive breakpoints, and Tailwind CSS.",
    keywords: ["html", "css", "tailwind", "responsive", "flexbox", "grid", "accessibility"],
  },
  js_ts: {
    id: "js_ts",
    name: "JavaScript & TypeScript",
    category: "Frontend",
    description: "Async/await, DOM APIs, closures, type safety, and modern ES modules.",
    keywords: ["javascript", "typescript", "es6", "async", "promise", "dom"],
  },
  react_ui: {
    id: "react_ui",
    name: "React & State Architecture",
    category: "Frontend",
    description: "Component composition, hooks, form state, and performance-aware rendering.",
    keywords: ["react", "next.js", "hooks", "component", "redux", "frontend", "spa"],
  },
  web_perf_a11y: {
    id: "web_perf_a11y",
    name: "Web Accessibility & Performance",
    category: "Frontend",
    description: "Keyboard navigation, ARIA semantics, contrast, and bundle optimization.",
    keywords: ["accessibility", "a11y", "aria", "wcag", "lighthouse", "performance"],
  },
  networking: {
    id: "networking",
    name: "Computer Networking & Protocols",
    category: "Security",
    description: "TCP/IP, DNS, HTTP/HTTPS, TLS handshakes, and packet analysis.",
    keywords: ["tcp", "ip", "dns", "http", "tls", "wireshark", "network", "osi"],
  },
  owasp_appsec: {
    id: "owasp_appsec",
    name: "Web & Application Security (OWASP)",
    category: "Security",
    description: "XSS, SQL injection, CSRF, authentication flaws, and secure input handling.",
    keywords: ["owasp", "xss", "sqli", "csrf", "vulnerability", "appsec", "burp"],
  },
  iam_crypto: {
    id: "iam_crypto",
    name: "Cryptography & Identity Basics",
    category: "Security",
    description: "Hashing vs encryption, JWTs, OAuth concepts, and least-privilege access.",
    keywords: ["encryption", "hash", "jwt", "oauth", "iam", "cryptography", "auth"],
  },
  siem_threat: {
    id: "siem_threat",
    name: "Log Analysis & Threat Monitoring",
    category: "Security",
    description: "Reading auth/firewall logs, spotting anomalies, and incident triage notes.",
    keywords: ["siem", "splunk", "log", "incident", "soc", "threat", "firewall"],
  },
};

export const ROLE_DEFINITIONS: Record<TargetRole, RoleDefinition> = {
  "Software Developer": {
    role: "Software Developer",
    summary: "Builds reliable software systems, backend logic, and scalable applications.",
    focusAreas: ["Algorithms", "Backend APIs", "Databases", "Testing"],
    skills: [
      { skillId: "dsa", importance: "Core", weight: 3 },
      { skillId: "oop_clean_code", importance: "Core", weight: 3 },
      { skillId: "sql_db", importance: "Core", weight: 3 },
      { skillId: "rest_apis", importance: "Important", weight: 2 },
      { skillId: "git", importance: "Important", weight: 2 },
      { skillId: "testing_debug", importance: "Important", weight: 2 },
      { skillId: "linux_cli", importance: "Helpful", weight: 1 },
      { skillId: "system_design", importance: "Helpful", weight: 1 },
    ],
  },
  "Data Analyst": {
    role: "Data Analyst",
    summary: "Turns messy datasets into clear metrics, dashboards, and decision-ready insights.",
    focusAreas: ["SQL", "Data Cleaning", "Statistics", "Visualisation"],
    skills: [
      { skillId: "sql_db", importance: "Core", weight: 3 },
      { skillId: "data_cleaning", importance: "Core", weight: 3 },
      { skillId: "data_viz", importance: "Core", weight: 3 },
      { skillId: "stats_prob", importance: "Important", weight: 2 },
      { skillId: "spreadsheets", importance: "Important", weight: 2 },
      { skillId: "python", importance: "Important", weight: 2 },
      { skillId: "git", importance: "Helpful", weight: 1 },
      { skillId: "rest_apis", importance: "Helpful", weight: 1 },
    ],
  },
  "ML Engineer": {
    role: "ML Engineer",
    summary: "Trains, evaluates, and ships machine learning models into working products.",
    focusAreas: ["Python", "ML Foundations", "Deep Learning", "Evaluation"],
    skills: [
      { skillId: "python", importance: "Core", weight: 3 },
      { skillId: "ml_algorithms", importance: "Core", weight: 3 },
      { skillId: "data_cleaning", importance: "Core", weight: 3 },
      { skillId: "stats_prob", importance: "Important", weight: 2 },
      { skillId: "feature_eng", importance: "Important", weight: 2 },
      { skillId: "deep_learning", importance: "Important", weight: 2 },
      { skillId: "sql_db", importance: "Helpful", weight: 1 },
      { skillId: "ml_deployment", importance: "Helpful", weight: 1 },
      { skillId: "git", importance: "Helpful", weight: 1 },
    ],
  },
  "Web Developer": {
    role: "Web Developer",
    summary: "Crafts accessible user interfaces backed by fast, well-structured web APIs.",
    focusAreas: ["TypeScript", "React", "Responsive CSS", "REST APIs"],
    skills: [
      { skillId: "html_css", importance: "Core", weight: 3 },
      { skillId: "js_ts", importance: "Core", weight: 3 },
      { skillId: "react_ui", importance: "Core", weight: 3 },
      { skillId: "rest_apis", importance: "Important", weight: 2 },
      { skillId: "git", importance: "Important", weight: 2 },
      { skillId: "sql_db", importance: "Important", weight: 2 },
      { skillId: "web_perf_a11y", importance: "Helpful", weight: 1 },
      { skillId: "testing_debug", importance: "Helpful", weight: 1 },
    ],
  },
  "Cybersecurity Analyst": {
    role: "Cybersecurity Analyst",
    summary: "Protects systems by analysing networks, securing apps, and triaging security events.",
    focusAreas: ["Networking", "Linux", "OWASP AppSec", "Log Analysis"],
    skills: [
      { skillId: "networking", importance: "Core", weight: 3 },
      { skillId: "linux_cli", importance: "Core", weight: 3 },
      { skillId: "owasp_appsec", importance: "Core", weight: 3 },
      { skillId: "siem_threat", importance: "Important", weight: 2 },
      { skillId: "iam_crypto", importance: "Important", weight: 2 },
      { skillId: "python", importance: "Important", weight: 2 },
      { skillId: "sql_db", importance: "Helpful", weight: 1 },
      { skillId: "git", importance: "Helpful", weight: 1 },
    ],
  },
};

export function computeSkillGaps(
  role: TargetRole | "",
  skillLevels: Record<string, SkillLevel>
): SkillGapItem[] {
  if (!role || !ROLE_DEFINITIONS[role]) return [];
  const def = ROLE_DEFINITIONS[role];

  return def.skills
    .map((req) => {
      const meta = SKILLS_CATALOG[req.skillId];
      const currentLevel: SkillLevel = skillLevels[req.skillId] ?? "none";
      const numeric = SKILL_LEVEL_NUMERIC[currentLevel];
      const gapScore = req.weight * (3 - numeric);
      return {
        skillId: req.skillId,
        name: meta.name,
        category: meta.category,
        description: meta.description,
        importance: req.importance,
        weight: req.weight,
        currentLevel,
        gapScore,
      };
    })
    .sort((a, b) => {
      if (b.gapScore !== a.gapScore) return b.gapScore - a.gapScore;
      return b.weight - a.weight;
    });
}

export function computeSkillScore(
  role: TargetRole | "",
  skillLevels: Record<string, SkillLevel>
): number {
  if (!role || !ROLE_DEFINITIONS[role]) return 0;
  const def = ROLE_DEFINITIONS[role];
  let earned = 0;
  let maxPossible = 0;
  for (const req of def.skills) {
    const level = skillLevels[req.skillId] ?? "none";
    earned += req.weight * SKILL_LEVEL_NUMERIC[level];
    maxPossible += req.weight * 3;
  }
  if (maxPossible === 0) return 0;
  return Math.round((earned / maxPossible) * 100);
}

export function computeInterviewAverage(state: CareerState): number {
  if (state.interviewHistory.length === 0) return 0;
  const total = state.interviewHistory.reduce((sum, item) => sum + item.feedback.score, 0);
  return Math.round(total / state.interviewHistory.length);
}

export function computeReadinessMetrics(state: CareerState) {
  const skillScore = computeSkillScore(state.profile.targetRole, state.skillLevels);
  const resumeScore = state.resumeReview?.score ?? 0;
  const interviewScore = computeInterviewAverage(state);
  const readiness = Math.round(skillScore * 0.7 + resumeScore * 0.15 + interviewScore * 0.15);

  let stage: JourneyStage = "Learn";
  if (readiness >= 80 && resumeScore >= 60 && interviewScore >= 60) {
    stage = "Apply";
  } else if (readiness >= 58 || (skillScore >= 65 && (resumeScore > 0 || interviewScore > 0))) {
    stage = "Prove";
  } else if (readiness >= 32 || skillScore >= 40) {
    stage = "Build";
  }

  return {
    skillScore,
    resumeScore,
    interviewScore,
    readiness,
    stage,
  };
}

export function computeRoleFits(skillLevels: Record<string, SkillLevel>): RoleFitResult[] {
  return ALL_ROLES.map((role) => {
    const def = ROLE_DEFINITIONS[role];
    const matchPercent = computeSkillScore(role, skillLevels);
    const gaps = computeSkillGaps(role, skillLevels);
    const strongOrUsableCount = gaps.filter(
      (g) => g.currentLevel === "can_use" || g.currentLevel === "strong"
    ).length;
    const biggestMissingSkills = gaps
      .filter((g) => g.gapScore > 0)
      .slice(0, 3)
      .map((g) => g.name);

    return {
      role,
      summary: def.summary,
      matchPercent,
      strongOrUsableCount,
      totalSkills: def.skills.length,
      biggestMissingSkills,
    };
  }).sort((a, b) => b.matchPercent - a.matchPercent);
}

export function computeNextActions(state: CareerState): NextAction[] {
  const actions: NextAction[] = [];
  const gaps = computeSkillGaps(state.profile.targetRole, state.skillLevels);
  const metrics = computeReadinessMetrics(state);
  const topGap = gaps[0];

  if (!state.profile.targetRole) {
    return [
      {
        id: "pick-role",
        title: "Choose your target role",
        reason: "Your skill gaps, roadmap, and interview questions depend on a target role.",
        ctaLabel: "Complete onboarding",
        targetTab: "dashboard",
        priority: "High",
      },
    ];
  }

  if (topGap && topGap.gapScore >= 4) {
    actions.push({
      id: "top-skill-gap",
      title: `Close your ${topGap.name} gap`,
      reason: `${topGap.importance} skill currently marked "${SKILL_LEVEL_LABELS[topGap.currentLevel]}". Building this lifts your skill score fastest.`,
      ctaLabel: state.roadmap ? "View roadmap" : "Generate roadmap",
      targetTab: "roadmap",
      priority: "High",
    });
  } else if (topGap && topGap.gapScore > 0) {
    actions.push({
      id: "polish-skill",
      title: `Strengthen ${topGap.name}`,
      reason: `Moving "${topGap.name}" from ${SKILL_LEVEL_LABELS[topGap.currentLevel]} to Strong increases role readiness.`,
      ctaLabel: "Update skills",
      targetTab: "skills",
      priority: "Medium",
    });
  }

  if (!state.roadmap) {
    actions.push({
      id: "generate-roadmap",
      title: "Generate your 12-week roadmap",
      reason: "Turn your current skill gaps into three concrete 4-week build blocks.",
      ctaLabel: "Open roadmap",
      targetTab: "roadmap",
      priority: "High",
    });
  }

  if (!state.resumeReview) {
    actions.push({
      id: "first-resume-review",
      title: "Run your first resume review",
      reason: "Resume score contributes 15% to your readiness and reveals missing role keywords.",
      ctaLabel: "Review resume",
      targetTab: "resume",
      priority: "High",
    });
  } else if (state.resumeReview.score < 75) {
    actions.push({
      id: "improve-resume",
      title: `Lift resume score from ${state.resumeReview.score} to 75+`,
      reason:
        state.resumeReview.gapsAgainstRole[0] ||
        "Apply the measurable bullet rewrites tailored to your target role.",
      ctaLabel: "Improve resume",
      targetTab: "resume",
      priority: "Medium",
    });
  }

  if (state.interviewHistory.length === 0) {
    actions.push({
      id: "first-interview",
      title: `Practice a mock interview on ${topGap?.name ?? state.profile.targetRole}`,
      reason: "Interview practice counts for 15% of readiness and adapts to your weakest skills.",
      ctaLabel: "Start mock interview",
      targetTab: "interview",
      priority: "High",
    });
  } else if (metrics.interviewScore < 75) {
    actions.push({
      id: "improve-interview",
      title: `Raise interview average (${metrics.interviewScore}/100)`,
      reason: `Focus on ${topGap?.name ?? "structured examples"} with another adaptive practice round.`,
      ctaLabel: "Practice interview",
      targetTab: "interview",
      priority: "Medium",
    });
  }

  if (actions.length < 3) {
    actions.push({
      id: "explore-role-fit",
      title: "Compare fit across all 5 career tracks",
      reason: "See how your transferable skills map to adjacent roles before placement season.",
      ctaLabel: "Explore role fit",
      targetTab: "role-fit",
      priority: "Medium",
    });
  }

  if (actions.length < 3) {
    actions.push({
      id: "audit-skills",
      title: "Re-rate your updated skill levels",
      reason: "Keep your Skill Gap Analyzer accurate after finishing projects or coursework.",
      ctaLabel: "Review skills",
      targetTab: "skills",
      priority: "Medium",
    });
  }

  return actions.slice(0, 3);
}

export const INITIAL_EMPTY_STATE: CareerState = {
  profile: {
    name: "",
    year: 2,
    branch: "Computer Science & Engineering",
    interests: "",
    targetRole: "",
    onboardingComplete: false,
  },
  skillLevels: {},
  roadmap: null,
  resumeText: "",
  resumeReview: null,
  interviewHistory: [],
  progressHistory: [],
};

export const DEMO_STUDENT_STATE: CareerState = {
  profile: {
    name: "Aarav Nair",
    year: 2,
    branch: "Computer Science & Engineering",
    interests: "Building backend APIs, solving algorithmic puzzles, databases, and collaborative campus tools.",
    targetRole: "Software Developer",
    onboardingComplete: true,
  },
  skillLevels: {
    dsa: "learning",
    oop_clean_code: "can_use",
    sql_db: "learning",
    rest_apis: "can_use",
    git: "strong",
    testing_debug: "none",
    linux_cli: "learning",
    system_design: "none",
    html_css: "can_use",
    js_ts: "can_use",
    react_ui: "learning",
    python: "can_use",
  },
  roadmap: {
    summary:
      "Your 12-week Year 2 plan prioritises Data Structures & Algorithms, SQL query fluency, and Automated Testing so you move cleanly from Build into the Prove stage.",
    forRole: "Software Developer",
    generatedAt: "2026-11-28T10:30:00.000Z",
    blocks: [
      {
        blockLabel: "Weeks 1–4",
        focusSkill: "Data Structures & Algorithms",
        whyItMatters:
          "Core problem-solving skill currently at Learning; required for technical coding rounds.",
        weeklyGoals: [
          "Solve 12 array, hash map, and two-pointer problems with written complexity notes.",
          "Implement stack, queue, and linked list structures from scratch in your main language.",
          "Practice trees and BFS/DFS traversals on 6 guided problems.",
        ],
        projectTitle: "Campus Course Prerequisite Graph Checker",
        projectDescription:
          "Build a CLI and API utility that models degree courses as a directed graph, detects circular prerequisites, and outputs valid semester-by-semester study orders.",
        resourceType: "Open-access university algorithm lectures and interactive coding practice platforms",
      },
      {
        blockLabel: "Weeks 5–8",
        focusSkill: "SQL & Relational Databases",
        whyItMatters:
          "Core backend skill currently at Learning; essential for designing clean schemas and fast queries.",
        weeklyGoals: [
          "Write multi-table JOINs, GROUP BY aggregations, and window function queries.",
          "Design a normalised 4-table schema with foreign keys and unique constraints.",
          "Inspect query plans using EXPLAIN to understand index behaviour.",
        ],
        projectTitle: "Student Study Room Booking API with PostgreSQL",
        projectDescription:
          "Create a small booking backend that prevents double-booked time slots using SQL transactions, indexed availability queries, and clear error codes.",
        resourceType: "Official relational database documentation and interactive browser SQL sandboxes",
      },
      {
        blockLabel: "Weeks 9–12",
        focusSkill: "Automated Testing & Debugging",
        whyItMatters:
          "Currently marked None; adding tests turns hobby scripts into placement-ready engineering projects.",
        weeklyGoals: [
          "Write unit tests covering normal inputs, boundary values, and error paths.",
          "Add integration tests for your API endpoints using an isolated test database.",
          "Configure a pre-push test check via Git workflows.",
        ],
        projectTitle: "Test Suite & Bug-Fix Harden for Your Booking API",
        projectDescription:
          "Add at least 15 unit and integration tests to your booking service, document two bugs caught by tests, and measure test pass coverage.",
        resourceType: "Official testing framework guides and open-source project test suites for reference",
      },
    ],
  },
  resumeText: `AARAV NAIR
B.Tech Computer Science & Engineering (2nd Year)

SKILLS
Languages: Python, JavaScript, TypeScript, SQL
Tools: Git, GitHub, Node.js, Express, HTML/CSS

PROJECTS
Campus Notes Exchange
- Built a web app for students to share semester notes using Express and HTML/CSS
- Used Git and GitHub to collaborate with two classmates
- Added basic search filtering by subject code

Library Seat Tracker (Mini Project)
- Created a Python script to track available reading room slots
- Stored records in a local file and printed daily summaries

EXPERIENCE / ACTIVITIES
- Member, College Coding Club — attended weekly problem-solving sessions
- Volunteered at annual technical fest registration desk`,
  resumeReview: {
    score: 54,
    strengths: [
      "Clear academic year and degree context right at the top.",
      "Includes two concrete student projects rather than only coursework titles.",
      "Demonstrates collaborative Git workflow with classmates.",
    ],
    gapsAgainstRole: [
      "No mention of Data Structures & Algorithms depth or complexity analysis.",
      "Missing automated testing or database schema details expected for Software Developer roles.",
      "Project bullets describe tasks done rather than measurable outcomes or performance.",
    ],
    rewrites: [
      {
        originalOrFocus: "Campus Notes Exchange backend & search",
        improvedBullet:
          "Built a subject-indexed notes sharing service with Express and SQL filtering, cutting lookup steps from [N] folders to under [2] seconds across [120+] student uploads.",
        impactNote: "Adds database signal and concrete user-facing impact.",
      },
      {
        originalOrFocus: "Collaborative Git workflow",
        improvedBullet:
          "Coordinated feature branches and pull-request reviews with 2 teammates across [25+] commits, resolving merge conflicts and standardising API response formats.",
        impactNote: "Shows real engineering teamwork rather than a generic tool mention.",
      },
      {
        originalOrFocus: "Library Seat Tracker",
        improvedBullet:
          "Refactored the Python seat tracker from flat files to a relational schema with [10+] automated edge-case tests to prevent overlapping slot bookings.",
        impactNote: "Connects directly to your SQL and testing skill gaps once implemented.",
      },
    ],
    reviewedAt: "2026-11-30T14:20:00.000Z",
    forRole: "Software Developer",
  },
  interviewHistory: [
    {
      id: "demo-int-1",
      question:
        "How would you design a simple automated test strategy for a REST endpoint that books a campus study room, and which edge cases would you test first?",
      category: "Technical",
      targetSkill: "Automated Testing & Debugging",
      difficulty: "Foundational",
      answer:
        "I would test that valid bookings return 201 Created and invalid requests return 400. I would also check what happens if two people try to book the same room at the same time.",
      feedback: {
        score: 62,
        whatWasGood: [
          "Correctly identified HTTP status codes (201 vs 400) as part of API verification.",
          "Spotted the critical concurrency edge case of double-booking the same room.",
        ],
        whatWasMissing: [
          "Did not separate unit tests (validation logic) from integration tests (database transaction).",
          "Missed boundary cases like past dates, end time before start time, and missing auth.",
        ],
        sampleAnswerOutline: [
          "Separate unit tests (time-range validation) from API integration tests against a test DB.",
          "Cover happy path (201), malformed payload (400), and invalid/past time windows.",
          "Test conflict handling (409 Conflict) using database transactions or unique constraints.",
          "Verify cleanup/teardown so tests remain deterministic across runs.",
        ],
      },
      createdAt: "2026-12-01T16:10:00.000Z",
    },
  ],
  progressHistory: [
    {
      id: "hist-1",
      dateLabel: "Nov 14",
      timestamp: "2026-11-14T09:00:00.000Z",
      readiness: 28,
      skillScore: 40,
      resumeScore: 0,
      interviewScore: 0,
      event: "Initial skills baseline",
    },
    {
      id: "hist-2",
      dateLabel: "Nov 22",
      timestamp: "2026-11-22T11:30:00.000Z",
      readiness: 37,
      skillScore: 53,
      resumeScore: 0,
      interviewScore: 0,
      event: "Updated OOP & REST API skills",
    },
    {
      id: "hist-3",
      dateLabel: "Nov 30",
      timestamp: "2026-11-30T14:20:00.000Z",
      readiness: 45,
      skillScore: 53,
      resumeScore: 54,
      interviewScore: 0,
      event: "First resume review scored 54/100",
    },
    {
      id: "hist-4",
      dateLabel: "Dec 1",
      timestamp: "2026-12-01T16:10:00.000Z",
      readiness: 55,
      skillScore: 53,
      resumeScore: 54,
      interviewScore: 62,
      event: "Completed adaptive mock interview",
    },
  ],
};

export interface SampleBatchStudent {
  id: string;
  name: string;
  branch: "CSE" | "IT" | "ECE" | "Data Science";
  year: 2 | 3 | 4;
  targetRole: TargetRole;
  stage: JourneyStage;
  readiness: number;
  topGap: string;
}

export const COLLEGE_SAMPLE_BATCH: {
  batchLabel: string;
  totalStudents: number;
  stageDistribution: Array<{ stage: JourneyStage; count: number; description: string }>;
  commonGaps: Array<{ skill: string; studentsMissing: number; percentMissing: number }>;
  branchReadiness: Array<{ branch: string; avgReadiness: number; studentCount: number }>;
  students: SampleBatchStudent[];
} = {
  batchLabel: "Sample Batch — Class of 2027 (42 Students · Demo Dataset)",
  totalStudents: 42,
  stageDistribution: [
    { stage: "Learn", count: 11, description: "Building foundational role skills" },
    { stage: "Build", count: 16, description: "Creating portfolio projects & closing gaps" },
    { stage: "Prove", count: 10, description: "Iterating resume & mock interviews" },
    { stage: "Apply", count: 5, description: "Placement-ready across all metrics" },
  ],
  commonGaps: [
    { skill: "Automated Testing & Debugging", studentsMissing: 29, percentMissing: 69 },
    { skill: "SQL & Relational Databases", studentsMissing: 24, percentMissing: 57 },
    { skill: "System Design Basics", studentsMissing: 22, percentMissing: 52 },
    { skill: "Data Structures & Algorithms", studentsMissing: 19, percentMissing: 45 },
    { skill: "Web Accessibility & Performance", studentsMissing: 16, percentMissing: 38 },
  ],
  branchReadiness: [
    { branch: "CSE", avgReadiness: 61, studentCount: 15 },
    { branch: "IT", avgReadiness: 57, studentCount: 11 },
    { branch: "Data Science", avgReadiness: 54, studentCount: 8 },
    { branch: "ECE", avgReadiness: 46, studentCount: 8 },
  ],
  students: [
    { id: "S-101", name: "Ananya Verma", branch: "CSE", year: 3, targetRole: "Software Developer", stage: "Apply", readiness: 84, topGap: "System Design Basics" },
    { id: "S-102", name: "Rohan Kulkarni", branch: "IT", year: 3, targetRole: "Web Developer", stage: "Prove", readiness: 73, topGap: "Automated Testing & Debugging" },
    { id: "S-103", name: "Meera Krishnan", branch: "Data Science", year: 3, targetRole: "ML Engineer", stage: "Prove", readiness: 68, topGap: "Model Serving & Experiment Tracking" },
    { id: "S-104", name: "Kabir Singh", branch: "ECE", year: 2, targetRole: "Cybersecurity Analyst", stage: "Build", readiness: 49, topGap: "Web & Application Security (OWASP)" },
    { id: "S-105", name: "Diya Patel", branch: "CSE", year: 2, targetRole: "Data Analyst", stage: "Build", readiness: 52, topGap: "Statistics & Hypothesis Testing" },
    { id: "S-106", name: "Siddharth Rao", branch: "ECE", year: 3, targetRole: "Software Developer", stage: "Learn", readiness: 31, topGap: "Data Structures & Algorithms" },
    { id: "S-107", name: "Neha Sharma", branch: "IT", year: 4, targetRole: "Web Developer", stage: "Apply", readiness: 81, topGap: "Web Accessibility & Performance" },
    { id: "S-108", name: "Vikram Joshi", branch: "Data Science", year: 2, targetRole: "Data Analyst", stage: "Learn", readiness: 34, topGap: "SQL & Relational Databases" },
  ],
};
