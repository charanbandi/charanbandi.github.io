import {Arrow,Footer} from '@/components/Shell'
import {Brand} from '@/components/Brand'
import {Tools} from '@/components/Tools'
import Machine from '@/components/Machine'
import {links} from '@/lib/work'
import {cards,postcardHash,printPath} from '@/lib/postcards'
import {workRows,educationRows} from '@/lib/journey'

export const metadata={alternates:{canonical:'/'}}

function Timeline({school=false}:{school?:boolean}){
  const rows=school?educationRows:workRows
  return <section className="wrap historyBlock" id={school?'education':'experience'}>
    <div>
      <h2>{school?'Education':'Work experience'}</h2>
      {!school&&<a className="under" href="/resume.pdf" download="Charan_Bandi_Resume.pdf">Download résumé</a>}
    </div>
    <ol>
      {rows.map(([id,title,years])=>{
        const card=cards.find(c=>c.image===id)!
        const detail=['foundry','payments','vpn'].includes(id)
        return <li key={id}>
          <a href={detail?card.link![1]:postcardHash(card)}>
            <span className="employer"><Brand mark={card.mark!}/></span>
            <span className="position"><strong>{title}</strong><span>{years}</span>
              {school&&<span>{card.place} · {id==='fairfax'?'Teaching assistant & web developer':'Computer science and engineering'}</span>}
            </span>
            <span className="indexLink"><img className="ticket" src={printPath(card)} loading="lazy" width="1120" height="560" alt=""/>
            {detail?'Read more':'Postcard'}</span>
          </a>
          {!detail&&<noscript><p>{card.line}</p></noscript>}
        </li>
      })}
    </ol>
  </section>
}

export default function Home(){
  const island=cards.find(c=>c.image==='agents')!
  const research=cards.find(c=>c.image==='research')!
  return <div id="top">
    <main id="main">
      <Machine/>
      <Timeline/>
      <Timeline school/>
      <section className="projects section" id="projects">
        <div className="wrap">
          <h2>Projects &amp; research</h2>
          <div className="projectGrid">
            <article id="play">
              <a href={links.talesauce} className="projectPrint" aria-label="Visit the TaleSauce project"><img src={printPath(island)} alt={island.alt} width="1344" height="672" loading="lazy"/></a>
              <h3>TaleSauce</h3>
              <p>I gave each of my coding agents a character in a shared 3D world. I can see who’s working, answer a question or approve a command without hunting through terminals.</p>
              <p>I wrote a common adapter for tools like Claude Code and Codex CLI. A WebSocket server sends updates to the scene, and SQLite keeps the history.</p>
              <Tools items={['3D','WebSockets','SQLite']}/>
              <div className="actions"><a className="under" href={links.talesauce}>View project</a><a className="under" href={links.demo}>Try the demo</a><a className="under" href={links.source}>GitHub</a></div>
            </article>
            <article id="research">
              <a href={postcardHash(research)} className="projectPrint" aria-label="Read the research postcard"><img src={printPath(research)} alt={research.alt} width="1344" height="672" loading="lazy"/></a>
              <h3>NVD &amp; CWE explorer</h3>
              <p>I built a Python desktop tool to explore more than 200,000 vulnerability records. It connects individual reports to the underlying weakness so researchers can compare hardware problems over time.</p>
              <p>I used NLTK and spaCy to process the reports, built a PyQt interface and trained an LSTM model to forecast severity trends.</p>
              <Tools items={['Python','NLP','PyQt']}/>
              <div className="actions"><a className="under" href={postcardHash(research)}>Read the story</a><a className="under" href="#papers">See both papers</a></div>
            </article>
          </div>
          <div className="research" id="papers"><h3>IEEE papers</h3><div>
            <a href="https://doi.org/10.1109/ISQED57927.2023.10129378"><span>2023</span><div><strong>Automated Supervised Topic Modeling Framework for Hardware Weaknesses</strong><p>Can we classify a new report and update what we know about recurring hardware problems?</p></div><Arrow direction="out"/></a>
            <a href="https://doi.org/10.1109/ICSC50631.2021.00045"><span>2021</span><div><strong>Ontology-Driven Framework for Trend Analysis of Vulnerabilities and Impacts in IoT Hardware</strong><p>How do the effects of a hardware weakness change across years of reports?</p></div><Arrow direction="out"/></a>
          </div></div>
        </div>
      </section>
    </main>
    <Footer/>
  </div>
}
