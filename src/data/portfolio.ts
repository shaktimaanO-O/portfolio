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
  about:
    'I’m a computer science undergrad who likes opening the black box. So far, that’s meant writing backpropagation from scratch, making PDFs answer questions, and teaching FastText what 758,000 complaints are about.',
}

export const education = {
  college: 'Dronacharya College of Engineering',
  university: 'Gurugram University',
  degree: 'B.Tech in Computer Science and Engineering',
  years: '2023–2027',
  cgpa: '8.09 / 10',
}

export const skills = [
  { name: 'Languages', icon: 'code', items: ['Python', 'C++', 'JavaScript', 'SQL'] },
  { name: 'Backend', icon: 'server', items: ['FastAPI', 'Node.js', 'Express.js', 'REST APIs'] },
  { name: 'Databases', icon: 'db', items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Pinecone'] },
  { name: 'AI & LLMs', icon: 'brain', items: ['RAG', 'Agentic Workflows', 'LangChain', 'LangGraph', 'Semantic Search', 'Tool Calling'] },
  { name: 'ML & NLP', icon: 'chart', items: ['PyTorch', 'NumPy', 'Pandas', 'scikit-learn', 'FastText', 'Matplotlib'] },
  { name: 'Developer Tools', icon: 'tools', items: ['Git', 'GitHub', 'Linux', 'Bash', 'Postman', 'VS Code'] },
] as const

export const projects = [
  {
    name: 'DocChat',
    altitude: 3850,
    preview: 'documents',
    desc: 'A PDF you can cross-examine. A LangGraph agent retrieves passages, searches the web, or answers directly, with a trace of which route it took.',
    stack: ['Python', 'FastAPI', 'Streamlit', 'LangGraph', 'Pinecone'],
    repo: 'https://github.com/shaktimaanO-O/docChat',
  },
  {
    name: 'Complaint Classifier',
    altitude: 3910,
    preview: 'classifier',
    desc: 'A filing system for 758,000+ complaints. The FastText classifier scored 81.1% accuracy and 81.0% F1 on the test split.',
    stack: ['Python', 'FastText', 'Pandas', 'scikit-learn'],
    repo: 'https://github.com/shaktimaanO-O/fasttext-complaint-classifier',
  },
  {
    name: 'ScalarGrad',
    altitude: 3970,
    preview: 'gradient',
    desc: 'What happens when you write your own backward pass? A scalar autograd engine with dynamic computation graphs, plus a small neural network that compares SGD, Momentum, RMSProp, and Adam.',
    stack: ['Python', 'NumPy', 'Matplotlib'],
    repo: 'https://github.com/shaktimaanO-O/ScalarGrad',
  },
] as const

export type ProjectPreviewKind = (typeof projects)[number]['preview']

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

export const goals = [
  { t: 'Test when RAG should say “I don’t know”', d: 'Build a retrieval evaluation suite with missing evidence, conflicting sources, and questions that bait the model into making things up.' },
  { t: 'Find out what breaks under load', d: 'Build a FastAPI service with background jobs, safe retries, and traces, then load-test it until I can explain the slowest requests.' },
  { t: 'Train a tiny transformer', d: 'Build one in PyTorch, vary the tokenizer and model size, and plot what each experiment buys in quality and training time.' },
]
