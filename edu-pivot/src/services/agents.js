import { callClaudeAPI, parseAIJSON } from './aiService';

const TOOLS = [{ type: 'web_search_20250305', name: 'web_search' }];

// ── Fallback mock data (always shown when no API key) ────────────────────
const MOCK_RESEARCH = {
  web:  { demand:'High ↑',    avgSalary:'$90k – $140k',  topSkills:['React','Node.js','TypeScript','System Design'], trend:'↑ 28% YoY growth', freeCourses:[{ title:'Meta Frontend Developer',  provider:'Coursera',  url:'https://coursera.org/professional-certificates/meta-front-end-developer', free:true },{ title:'The Odin Project', provider:'Open Source', url:'https://theodinproject.com', free:true },{ title:'freeCodeCamp Full Stack', provider:'freeCodeCamp', url:'https://freecodecamp.org', free:true }] },
  ai:   { demand:'Very High ↑↑', avgSalary:'$120k – $180k', topSkills:['Python','PyTorch','LLMs','MLOps'],            trend:'↑ 42% YoY growth', freeCourses:[{ title:'DeepLearning.AI Specialization', provider:'Coursera', url:'https://coursera.org/specializations/deep-learning', free:true },{ title:'Fast.ai Practical DL', provider:'Fast.ai', url:'https://fast.ai', free:true }] },
  data: { demand:'High ↑',    avgSalary:'$100k – $160k', topSkills:['Python','SQL','Spark','Tableau'],               trend:'↑ 35% YoY growth', freeCourses:[{ title:'Google Data Analytics', provider:'Coursera', url:'https://coursera.org/professional-certificates/google-data-analytics', free:true },{ title:'Kaggle Learn', provider:'Kaggle', url:'https://kaggle.com/learn', free:true }] },
  cloud:{ demand:'High ↑',    avgSalary:'$110k – $170k', topSkills:['AWS','Kubernetes','Terraform','Docker'],         trend:'↑ 31% YoY growth', freeCourses:[{ title:'AWS Cloud Practitioner Essentials', provider:'AWS', url:'https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials', free:true },{ title:'Google Cloud Skills Boost', provider:'Google', url:'https://cloudskillsboost.google', free:true }] },
  cyber:{ demand:'Very High ↑↑', avgSalary:'$100k – $155k', topSkills:['Pen Testing','SIEM','OSINT','Zero Trust'],   trend:'↑ 50% YoY growth', freeCourses:[{ title:'Google Cybersecurity Certificate', provider:'Coursera', url:'https://coursera.org/professional-certificates/google-cybersecurity', free:true },{ title:'TryHackMe Free Path', provider:'TryHackMe', url:'https://tryhackme.com', free:true }] },
  uiux: { demand:'Medium →',  avgSalary:'$80k – $130k',  topSkills:['Figma','User Research','A/B Testing','Prototyping'], trend:'↑ 20% YoY growth', freeCourses:[{ title:'Google UX Design Certificate', provider:'Coursera', url:'https://coursera.org/professional-certificates/google-ux-design', free:true },{ title:'Figma Fundamentals', provider:'Figma', url:'https://help.figma.com/hc/en-us/categories/360002042553', free:true }] },
};

const MOCK_ANALYSIS = {
  engagement: 72,
  strengths: ['Consistent quiz performance', 'Regular attendance'],
  improvements: ['Increase session duration', 'Try advanced topics'],
  recommendation: 'Keep your daily streak going — consistent learners finish 4× faster.',
};

/** Analysis Agent — evaluates student performance */
export const runAnalysisAgent = async (state) => {
  const apiKey = localStorage.getItem('anthropic_api_key');
  if (!apiKey) return MOCK_ANALYSIS;

  const { emotions, quizScores, sessions, interests } = state;
  const avgQuiz = quizScores?.length
    ? Math.round(quizScores.reduce((s, q) => s + (q.score / q.total) * 100, 0) / quizScores.length)
    : 0;
  const emotionSummary = emotions?.slice(-5).map(e => e.emotion).join(', ') || 'No data';

  const system = `You are an AI learning coach. Respond ONLY with valid JSON.`;
  const messages = [{
    role: 'user',
    content: `Student: sessions=${sessions}, avgQuiz=${avgQuiz}%, emotions=${emotionSummary}, interests=${(interests||[]).join(', ')}.
Return JSON: { "engagement": <0-100>, "strengths": [...], "improvements": [...], "recommendation": "..." }`
  }];

  try {
    const raw = await callClaudeAPI(messages, [], system);
    return parseAIJSON(raw);
  } catch {
    return MOCK_ANALYSIS;
  }
};

/** Research Agent — market demand, salary, skills & free courses */
export const runResearchAgent = async (interests = []) => {
  const apiKey = localStorage.getItem('anthropic_api_key');
  const key = interests[0] || 'web';

  // Always return mock immediately if no API key
  if (!apiKey) return MOCK_RESEARCH[key] || MOCK_RESEARCH.web;

  const system = `You are a career research assistant. Respond ONLY with valid JSON.`;
  const messages = [{
    role: 'user',
    content: `Research job market for: ${interests.join(', ')}.
Return JSON: { "demand": "...", "avgSalary": "...", "topSkills": [...], "freeCourses": [{"title":"...","provider":"...","url":"...","free":true}], "trend": "..." }`
  }];

  try {
    const raw = await callClaudeAPI(messages, TOOLS, system);
    const parsed = parseAIJSON(raw);
    return parsed;
  } catch {
    return MOCK_RESEARCH[key] || MOCK_RESEARCH.web;
  }
};
