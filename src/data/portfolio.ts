export const profile = {
  name: 'Veer Bhadra Singh',
  shortName: 'Veer Singh',
  role: 'AI Developer',
  headline: 'AI-focused developer and competitive programmer',
  tagline: 'It passed the sample tests. That’s when I got suspicious.',
  email: 'veer.anekix@gmail.com',
  github: 'https://github.com/shaktimaanO-O',
  linkedin: 'https://www.linkedin.com/in/veer-singh-a530842a5/',
  resume: `${import.meta.env.BASE_URL}Veer_Bhadra_Singh_Resume.pdf`,
}

export const education = {
  college: 'Dronacharya College of Engineering',
  university: 'Gurugram University',
  degree: 'B.Tech in Computer Science and Engineering',
  years: '2023–2027',
  cgpa: '8.09 / 10',
}

export const skills = [
  { name: 'Languages', items: ['Python', 'C++', 'JavaScript', 'SQL'] },
  { name: 'Backend', items: ['FastAPI', 'Node.js', 'Express.js', 'REST APIs'] },
  { name: 'Databases', items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Pinecone'] },
  { name: 'AI & LLMs', items: ['RAG', 'Agentic Workflows', 'LangChain', 'LangGraph', 'Semantic Search', 'Tool Calling'] },
  { name: 'ML & NLP', items: ['PyTorch', 'NumPy', 'Pandas', 'scikit-learn', 'FastText', 'Matplotlib'] },
  { name: 'Developer Tools', items: ['Git', 'GitHub', 'Linux', 'Bash', 'Postman', 'VS Code'] },
] as const

export const projects = [
  {
    name: 'DocChat',
    altitude: 3850,
    preview: 'documents',
    repo: 'https://github.com/shaktimaanO-O/docChat',
    demo: {
      url: 'https://dockchat.streamlit.app/',
      embedUrl: 'https://dockchat.streamlit.app/?embed=true',
    },
  },
  {
    name: 'Complaint Classifier',
    altitude: 3910,
    preview: 'classifier',
    repo: 'https://github.com/shaktimaanO-O/fasttext-complaint-classifier',
    demo: null,
  },
  {
    name: 'ScalarGrad',
    altitude: 3970,
    preview: 'gradient',
    repo: 'https://github.com/shaktimaanO-O/ScalarGrad',
    demo: {url: 'https://shaktimaano-o.github.io/ScalarGrad/'},
  },
] as const

export const competitiveProgramming = [
  { platform: 'LeetCode', standing: 'Knight · 1999 rating', url: 'https://leetcode.com/u/shaktimaan0_0/' },
  { platform: 'CodeChef', standing: '4-star', url: 'https://www.codechef.com/users/shaktimaan0_0' },
  { platform: 'Codeforces', standing: 'Specialist · 1482 rating', url: 'https://codeforces.com/profile/DustWalkerO_O' },
  { platform: 'AtCoder', standing: 'Cyan', url: 'https://atcoder.jp/users/xikenaO_O' },
]

export const achievements = [
  'Google BigCode 2026 · Qualified for Round 2, top 1,500 globally',
  'GATE 2026 · Qualified in Computer Science and Engineering',
  'IIT Kanpur Techkriti ’25 · CodenCompete finalist',
]
