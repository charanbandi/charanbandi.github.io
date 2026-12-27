import { Theme } from './Theme'
import { LinkedIn } from './Tools'
import { links } from '@/lib/work'

export function Arrow({direction='right'}:{direction?:'down'|'right'|'up'|'back'|'out'}) {
  return <svg aria-hidden="true" className={'arrow '+direction} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h17M13 5l7 7-7 7"/></svg>
}
export function Resume() {
  return <a href="/resume.pdf" download="Charan_Bandi_Resume.pdf">Résumé <Arrow direction="down"/></a>
}
export function Mark(){
  return <svg className="monogram" width="56" height="42" viewBox="0 0 56 42" fill="currentColor" aria-hidden="true"><path d="M7 0H31V6H9L6 9V21L9 24H24V30H7L0 23V7Z"/><path fillRule="evenodd" d="M24 9H49L55 15V22L52 25L55 28V35L49 41H24ZM30 15V22H47L49 20V17L47 15ZM30 28V35H47L49 33V30L47 28Z"/></svg>
}
export function Header() {
  return <header className="topbar wrap">
    <a className="logo" href="/" aria-label="Charan Bandi home"><Mark/></a>
    <nav aria-label="Main"><a href="/#work">Work</a><a href="/#projects">Projects</a><a href="/#about">About</a><Resume/><Theme/></nav>
  </header>
}
export function Footer(){
  return <footer className="footer"><div className="wrap">
    <div className="footTop"><h2>Let’s talk.</h2><a className="connect" href={links.linkedin}><LinkedIn/> Find me on LinkedIn</a></div>
    <div className="footEnd"><a href="/" aria-label="Charan Bandi home"><Mark/></a><span>© Charan Bandi</span><a href={links.github}>GitHub <Arrow direction="out"/></a><Resume/><a href="#top">Top <Arrow direction="up"/></a></div>
  </div></footer>
}
