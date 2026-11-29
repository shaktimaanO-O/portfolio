import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Github, MapPin, Radio } from 'lucide-react'
import Navbar from './components/Navbar'
import Hero, { ResumeLink } from './components/Hero'
import PhotoBackdrop from './components/PhotoBackdrop'
import Snowline from './components/Snowline'
import { useTheme } from './hooks/useTheme'
import { achievements, competitiveProgramming, education, profile, projects, skills } from './data/portfolio'
import TrekkerRail from './components/TrekkerRail'
import './expedition.css'

const altitude = (meters: number) => `${meters.toLocaleString('en-IN')} m`

function Journal() {
  return (
    <div className="expedition-journal expedition-surface expedition-wrap">
      <section id="trail" tabIndex={-1} className="journal-entry">
        <div>
          <p className="expedition-label"><MapPin size={15} aria-hidden="true" /> Trail journal <span>3,450 m</span></p>
          <h2>I like opening<br className="journal-break" /> the black box.</h2>
          <p className="journal-intro">I’m a CS undergrad. “I wonder how that works” usually turns into a Python file, a plot, and one more question than I started with.</p>
        </div>
        <aside className="journal-note" aria-label="Education">
          <p className="expedition-label">Education <span>{education.years}</span></p>
          <h3>{education.college}</h3>
          <p>{education.degree}</p>
          <p>{education.university} · {education.cgpa} CGPA</p>
        </aside>
      </section>
      <section id="gear" tabIndex={-1} className="tool-index">
        <div>
          <p className="expedition-label">3,650 m</p>
          <h3>What I work with</h3>
        </div>
        <dl>
          {skills.map(({name, items}) => (
            <div key={name}><dt>{name}</dt><dd>{items.slice(0, 4).join(' · ')}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  )
}

const documentExamples = [
  { question: 'How long is the pass?', answer: 'The ridge route is 4.2 km from the upper shelter.', evidence: 'Distance from upper shelter to the pass · 4.2 km' },
  { question: 'Where can I refill water?', answer: 'Refill at the spring beside the upper shelter.', evidence: 'Water · Spring beside the upper shelter' },
  { question: 'When should I turn back?', answer: 'Turn back by 2:00 p.m. so there’s time to descend.', evidence: 'Turnaround time · 2:00 p.m.' },
]

function DocumentDemo() {
  const [question, setQuestion] = useState(0)
  const [answer, setAnswer] = useState(0)
  const result = documentExamples[answer]
  return (
    <div className="station-instrument">
      <p className="instrument-label">DocChat <span>Sample document</span></p>
      <form className="instrument-controls" onSubmit={event => { event.preventDefault(); setAnswer(question) }}>
        <label className="visually-hidden" htmlFor="sample-question">Choose a question</label>
        <select id="sample-question" value={question} onChange={event => setQuestion(Number(event.target.value))}>
          {documentExamples.map((example, index) => <option key={example.question} value={index}>{example.question}</option>)}
        </select>
        <button type="submit">Ask the PDF</button>
      </form>
      <div className="answer-sample" aria-live="polite">
        <p>{result.answer}</p>
        <small>Source · Field notes, p. {answer + 1}</small>
        <blockquote>{result.evidence}</blockquote>
      </div>
    </div>
  )
}

const complaintCases = [
  { name: '“I was charged twice.”', scores: [94, 4, 2] },
  { name: '“My order never arrived.”', scores: [5, 92, 3] },
  { name: '“I’m locked out of my account.”', scores: [3, 2, 95] },
]
const categories = ['Billing', 'Delivery', 'Account']

function ClassifierDemo() {
  const [selected, setSelected] = useState(0)
  const scores = complaintCases[selected].scores
  const best = Math.max(...scores)
  return (
    <div className="station-instrument">
      <p className="instrument-label">Complaint classifier <span>Sample predictions</span></p>
      <div className="instrument-controls instrument-controls-single">
        <label className="visually-hidden" htmlFor="sample-complaint">Choose a sample complaint</label>
        <select id="sample-complaint" value={selected} onChange={event => setSelected(Number(event.target.value))}>
          {complaintCases.map((sample, index) => <option key={sample.name} value={index}>{sample.name}</option>)}
        </select>
      </div>
      <dl className="classifier-bars" aria-live="polite">
        {categories.map((label, index) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><span aria-hidden="true" className={scores[index] === best ? 'bar-top' : undefined} style={{width: `${scores[index]}%`}} /></dd>
            <dd>{scores[index]}%</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function GradientDemo() {
  const [rate, setRate] = useState(.18)
  const plot = useRef<HTMLCanvasElement>(null)
  const loss = Array.from({length: 21}, (_, step) => 25 * (1 - 2 * rate) ** (2 * step))
  const finalLoss = loss[loss.length - 1]
  useLayoutEffect(() => {
    const canvas = plot.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const {width, height} = canvas
    const stride = width - 24
    ctx.clearRect(0, 0, width, height)
    ctx.strokeStyle = '#435f70'
    ctx.lineWidth = 1
    for (const position of [.1, .36, .62, .88]) {
      ctx.beginPath()
      ctx.moveTo(10, height * position)
      ctx.lineTo(width - 10, height * position)
      ctx.stroke()
    }
    const scale = Math.max(...loss)
    ctx.beginPath()
    loss.forEach((value, index) => {
      const x = 12 + stride * index / (loss.length - 1)
      const y = height * (.88 - .78 * value / scale)
      if (index === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.strokeStyle = '#c5e9ff'
    ctx.lineWidth = 4
    ctx.lineJoin = 'round'
    ctx.stroke()
  }, [rate])
  const outcome = rate < 1 ? 'Converging' : rate === 1 ? 'Oscillating' : 'Diverging'
  return (
    <div className="station-instrument">
      <p className="instrument-label">ScalarGrad <span>Loss over 20 steps</span></p>
      <canvas ref={plot} width="700" height="138" className="gradient-plot" role="img" aria-label={`Loss starts at 25 and ends at ${finalLoss.toPrecision(3)}. ${outcome}.`} />
      <div className="plot-metrics"><span>Step 0 → 20</span><strong>{outcome}</strong><span>Loss {finalLoss.toPrecision(3)}</span></div>
      <label className="rate-label" htmlFor="learning-rate">Learning rate <output htmlFor="learning-rate">{rate.toFixed(2)}</output></label>
      <input id="learning-rate" type="range" min=".02" max="1.12" step=".01" value={rate} onChange={event => setRate(event.target.valueAsNumber)} />
    </div>
  )
}

const stations = {
  documents: {Demo: DocumentDemo, summary: 'Ask a PDF a question and see which passage supports the answer.', detail: 'FastAPI · LangGraph · Pinecone'},
  classifier: {Demo: ClassifierDemo, summary: 'Turns customer complaints into useful categories. Trained on 758,000+ records.', detail: '81.1% accuracy · 81.0% F1'},
  gradient: {Demo: GradientDemo, summary: 'A scalar autograd engine built from scratch. Try a higher learning rate and see what happens to the loss.', detail: 'Python · NumPy · Reverse-mode autodiff'},
}

function FieldStations() {
  return (
    <section id="camps" tabIndex={-1} className="expedition-wrap project-route">
      <div className="scenic-copy field-heading">
        <p className="scenic-label">Projects</p>
        <h2>Field stations</h2>
        <nav aria-label="Jump to a project" className="station-jumps">
          {projects.map(project => <a key={project.preview} href={`#station-${project.preview}`}>{project.name} <ArrowDown size={13} aria-hidden="true" /></a>)}
        </nav>
      </div>
      {projects.map(project => {
        const {Demo, summary, detail} = stations[project.preview]
        return (
          <article id={`station-${project.preview}`} key={project.preview} className={`station station-${project.preview}`}>
            <div className="station-copy">
              <p className="expedition-label"><MapPin size={15} aria-hidden="true" /> {altitude(project.altitude)}</p>
              <h3>{project.name}</h3>
              <p>{summary}</p>
              <p className="station-detail">{detail}</p>
              <a className="expedition-link" href={project.repo} target="_blank" rel="noopener noreferrer"><Github size={16} aria-hidden="true" /> GitHub <span className="visually-hidden">for {project.name}</span></a>
            </div>
            <Demo />
          </article>
        )
      })}
    </section>
  )
}

function Scoreboard() {
  return (
    <section id="miles" tabIndex={-1} className="expedition-wrap">
      <div className="expedition-surface scoreboard">
        <p className="expedition-label">Competitive programming <span>4,050 m</span></p>
        <h2>The scoreboard</h2>
        <ul>
          {competitiveProgramming.map(({platform, standing, url}) => (
            <li key={platform}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <strong>{platform}</strong><span>{standing}</span><ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <details>
          <summary>Other milestones</summary>
          <ul>{achievements.map(item => <li key={item}>{item}</li>)}</ul>
        </details>
      </div>
    </section>
  )
}

const goalDirections = [
  { name: 'Test when RAG should say “I don’t know”', detail: 'Build a retrieval evaluation suite around missing evidence and conflicting sources.' },
  { name: 'Find out what breaks under load', detail: 'Load-test a FastAPI service with background jobs and trace the slowest requests.' },
  { name: 'Train a tiny transformer', detail: 'Try different tokenizers and model sizes, then measure quality and training time.' },
]

function GoalSign({ goal }: { goal: typeof goalDirections[number] }) {
  const [open, setOpen] = useState(false)
  const panel = useId()
  return (
    <div className="goal-sign">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(value => !value)}>
          <span>{goal.name}</span><ArrowRight size={20} aria-hidden="true" />
        </button>
      </h3>
      <div id={panel} className="goal-detail" aria-hidden={!open} data-open={open}>
        <div><p>{goal.detail}</p></div>
      </div>
    </div>
  )
}

function Signpost() {
  return (
    <section id="horizon" tabIndex={-1} className="expedition-wrap goal-route">
      <div className="scenic-copy field-heading">
        <p className="scenic-label">Future goals · 4,150 m</p>
        <h2>Where I’m headed</h2>
      </div>
      <div className="signpost">
        {goalDirections.map(goal => <GoalSign key={goal.name} goal={goal} />)}
      </div>
    </section>
  )
}

function openEmailDraft(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()
  const field = event.currentTarget.elements.namedItem('message') as HTMLTextAreaElement
  const message = field.value.trim()
  if (!message) {
    field.setCustomValidity('Enter a message to open an email draft.')
    field.reportValidity()
    return
  }
  const body = encodeURIComponent(message.replace(/\r?\n/g, '\r\n'))
  window.location.href = `mailto:${profile.email}?subject=Hello%20Veer&body=${body}`
}

function SummitFinish() {
  return (
    <section id="summit-view" tabIndex={-1} className="scenic-view summit-finish" aria-labelledby="summit-line">
      <div className="expedition-wrap scenic-copy summit-spread">
        <footer id="contact" tabIndex={-1} className="summit-contact" aria-label="Contact">
          <div>
            <p className="scenic-label"><Radio size={15} aria-hidden="true" /> Contact</p>
            <h3>My inbox has signal.</h3>
            <div className="summit-links">
              <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a>
              <ResumeLink>Résumé <ArrowUpRight size={14} aria-hidden="true" /></ResumeLink>
            </div>
          </div>
          <form className="summit-mail" onSubmit={openEmailDraft}>
            <label htmlFor="summit-message">Your message</label>
            <textarea id="summit-message" name="message" rows={2} required placeholder="Got a project, a puzzle, or a good bug?"
              onInput={event => event.currentTarget.setCustomValidity('')} />
            <button type="submit">Open email draft <ArrowUpRight size={15} aria-hidden="true" /></button>
          </form>
        </footer>
        <div>
          <p className="scenic-label">Summit · 4,200 m</p>
          <h2 id="summit-line">Every summit reveals another horizon.</h2>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const theme = useTheme()
  useLayoutEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({behavior: 'instant'})
  }, [])
  return (
    <>
      <PhotoBackdrop mode={theme.mode} />
      <Navbar {...theme} />
      <TrekkerRail />
      <Hero />
      <main id="main">
        <Journal />
        <FieldStations />
        <Snowline />
        <Scoreboard />
        <Signpost />
        <SummitFinish />
      </main>
    </>
  )
}
