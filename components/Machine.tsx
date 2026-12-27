'use client'

import dynamic from 'next/dynamic'
import printNames from '@/lib/printNames.json'
import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { studioAudio as sound } from '@/lib/audio'
import { initialState, jobs, progress, reducer } from '@/lib/simulation'
import { links, work } from '@/lib/work'
import { adjacent, byHash, cards, categories, group, postcardHash, printPath, type Category, type Postcard } from '@/lib/postcards'
import type { Action } from '@/lib/pose'
import { Arrow, Header } from './Shell'
import { Delivery } from './Delivery'
import { Brand } from './Brand'
import Postmark from './Postmark'

const Operator = dynamic(() => import('./Operator'), { ssr:false })
function Waves(){
  return <svg className="waves" viewBox="0 0 80 35" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8">{[5,13,21,29].map(n=><path key={n} d={'M1 '+n+' q10 -6 20 0 t20 0 t20 0 t20 0'}/>)}</svg>
}
function SoundControl(){
  const [enabled,setEnabled] = useState(false)
  const [failed,setFailed] = useState(false)
  useEffect(()=>()=>sound.mute(),[])
  async function toggle(){
    if (enabled) { sound.mute(); setEnabled(false); return }
    const ok = await sound.enable()
    setEnabled(ok); setFailed(!ok)
    if (ok) sound.play('all')
  }
  return <button className="sound" type="button" aria-pressed={enabled} onClick={toggle}>
    <span className="meter" aria-hidden="true">{[7,15,23,12,18,8].map((v,i)=><i key={i} style={{height:v,animationDelay:(-i*.34)+'s'}}/>)}</span>
    {failed ? 'Retry sound' : enabled ? 'Sound on' : 'Sound off'}
  </button>
}
function TypedLine({line,animate}:{line:string;animate:boolean}){
  const [count,setCount]=useState(animate?0:line.length)
  useEffect(()=>{
    if(!animate) return
    let frame=0
    const start=performance.now()
    function draw(now:number) {
      const length=Math.floor(Math.max(0,now-start)/14)
      setCount(length)
      if(length<line.length)frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(frame)
  },[line,animate])
  const text=animate ? line.slice(0,count) : line
  return <p className="intro"><span className="sr">{line}</span>
    <span aria-hidden="true">{text}{text.length<line.length && <i className="caret"/>}<span className="pending">{line.slice(text.length)}</span></span>
  </p>
}

function PressDemo(){
  const [state,dispatch]=useReducer(reducer,undefined,initialState)
  const [now,setNow]=useState(0)
  const busy=jobs.some(job=>state.tasks[job].phase==='running')
  const idle=jobs.every(job=>state.tasks[job].phase==='idle')
  useEffect(()=>{
    if(!busy)return
    const timer=window.setInterval(()=>{
      const now=performance.now()
      setNow(now);dispatch({type:'tick',now})
    },80)
    return ()=>window.clearInterval(timer)
  },[busy])
  useEffect(()=>{if(!busy && !idle)sound.play('done')},[busy,idle])
  return <div className="parallel">
    <button className="all" type="button" disabled={busy} onClick={()=>{
      const now=performance.now()
      setNow(now);dispatch({type:'all',now});sound.play('all')
    }}>{idle?'Run all three':busy?'Running all three':'Run again'} <Arrow/></button>
    <div className="readouts">{jobs.map(job=>{
      const pct=progress(state,job,now)
      return <a key={job} href={'/work/'+job} data-job={job}>
        <i style={{transform:'scaleX('+pct+')'}} aria-hidden="true"/>
        {state.tasks[job].phase==='running' ? work[job].progress[Math.min(2,Math.floor(pct*3))]:work[job].key} <Arrow direction="out"/>
      </a>
    })}</div>
  </div>
}

type Sheet = 'gallery'|'print'|'operator'
const numberOf=(card:Postcard)=>String(cards.indexOf(card)+1).padStart(2,'0')

export default function Machine(){
  const [loaded,setCard]=useState(cards[0])
  const [detail,setDetail]=useState(cards[0])
  const [exploring,setExploring]=useState(false)
  const [motion,setMotion]=useState<{action:Action;tick:number}>({action:'hello',tick:0})
  const [printing,setPrinting]=useState(0)
  const [reduced,setReduced]=useState(false)
  const [onScreen,setOnScreen]=useState(true)
  const [sheet,setSheet]=useState<Sheet|null>(null)
  const card=sheet==='print'?detail:loaded
  const [copied,setCopied]=useState(false)
  const track=useRef<HTMLDivElement>(null)
  const modal=useRef<HTMLDialogElement>(null)
  const scene=useRef<HTMLDivElement>(null)
  const priorHash=useRef('')
  const kind=exploring?card.category:null
  const act=useCallback((action:Action)=>setMotion(prev=>({action,tick:prev.tick+1})),[])
  const select=useCallback((item:Postcard,action:Action='print')=>{
    setCard(item);setExploring(true);setCopied(false);act(action)
    setPrinting(t=>t+1)
    sound.play('flip')
  },[act])
  useEffect(()=>{
    if(!printing)return
    const id=window.setTimeout(()=>setPrinting(0),1050)
    return ()=>window.clearTimeout(id)
  },[printing])
  const press=useCallback((category:Category)=>{
    const options=group(category)
    const index=exploring?options.indexOf(card):-1
    select(options[(index+1)%options.length])
    sound.play('key');sound.play(jobs[categories.indexOf(category)])
  },[card,exploring,select])
  const reveal=useCallback((target:Sheet,item?:Postcard)=>{
    const dialog=modal.current
    if(!dialog)return
    if(!dialog.open){
      priorHash.current=byHash(location.hash)?'':location.hash
      dialog.showModal()
    }
    if(item){
      setDetail(item)
      const studio=track.current?.querySelector<HTMLElement>('.studio')
      if(studio&&!studio.inert&&studio.getBoundingClientRect().bottom>0){
        setCard(item);setExploring(true)
      }
    }
    setSheet(target);setCopied(false)
    const hash=target==='print'&&item?postcardHash(item):priorHash.current
    history.replaceState(history.state,'',location.pathname+location.search+hash)
    dialog.scrollTop=0
    sound.play(target==='operator'?'surprise':'flip')
  },[])
  function close(){
    modal.current?.close()
  }
  function afterClose(){
    if(byHash(location.hash)) history.replaceState(history.state,'',location.pathname+location.search+priorHash.current)
    setSheet(null);act(sheet==='operator'?'cheer':'hello')
  }
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReduced(media.matches)
    update();media.addEventListener('change',update)
    const studio=scene.current?.closest<HTMLElement>('.studio')
    let visible=true
    const sync=()=>setOnScreen(visible&&!studio?.inert)
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
    const motionGate=new MutationObserver(sync)
    if(studio)motionGate.observe(studio,{attributes:true,attributeFilter:['inert']})
    if(scene.current)observer.observe(scene.current.querySelector('.operator')??scene.current)
    return ()=>{media.removeEventListener('change',update);observer.disconnect();motionGate.disconnect()}
  },[])
  useEffect(()=>{
    const sync=()=>{
      const item=byHash(location.hash)
      if(item)reveal('print',item)
      else if(modal.current?.open)modal.current.close()
    }
    sync();window.addEventListener('hashchange',sync)
    return ()=>window.removeEventListener('hashchange',sync)
  },[reveal])
  const cycle=useCallback((direction:number)=>{
    const item=adjacent(card,direction)
    if(sheet==='print')reveal('print',item)
    else select(item,'point')
  },[card,reveal,select,sheet])
  useEffect(()=>{
    function handle(event:KeyboardEvent){
      if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
      if(event.target instanceof HTMLElement && event.target.closest('input,textarea,select,[contenteditable=true]'))return
      if(!sheet && track.current?.querySelector<HTMLElement>('.studio')?.inert)return
      if((!onScreen&&!sheet)||(sheet&&sheet!=='print'))return
      if(['ArrowRight','ArrowLeft'].includes(event.key)){
        event.preventDefault();cycle(event.key==='ArrowRight'?1:-1);return
      }
      if(sheet)return
      if(['1','2','3'].includes(event.key))press(categories[Number(event.key)-1])
      if(event.key==='4')reveal('gallery')
      if(event.key==='Escape'){
        setCard(cards[0]);setExploring(false);act('hello');sound.play('reset')
      }
    }
    window.addEventListener('keydown',handle)
    return ()=>window.removeEventListener('keydown',handle)
  },[act,onScreen,cycle,press,reveal,sheet])
  const openGallery=()=>reveal('gallery')
  const stopTrip=useRef<()=>void>(()=>{})
  useEffect(()=>()=>stopTrip.current(),[])
  // A deliberate click plays the flight once. Hand control back on the first
  // touch, key or wheel event. Normal scrolling always remains native.
  const openPrint=()=>{
    if(!track.current?.dataset.run){reveal('print',card);return}
    const first=track.current.querySelector<HTMLElement>('.storyRow')
    if(!first)return
    stopTrip.current()
    const events=new AbortController()
    const y=window.scrollY, distance=first.getBoundingClientRect().top
    const start=performance.now()
    const duration=Math.min(1380,Math.max(420,1230*distance/innerHeight))
    let frame=0
    const stop=()=>{cancelAnimationFrame(frame);events.abort()}
    stopTrip.current=stop
    for(const type of ['wheel','touchstart','pointerdown','keydown','resize']){
      window.addEventListener(type,stop,{once:true,passive:true,signal:events.signal})
    }
    function glide(now:number){
      const f=Math.max(0,Math.min(1,(now-start)/duration))
      window.scrollTo({top:y+distance*f*f*(3-2*f),behavior:'instant'})
      if(f<1)frame=requestAnimationFrame(glide)
      else {stop();first?.focus({preventScroll:true})}
    }
    frame=requestAnimationFrame(glide)
  }
  return <>
    <noscript><style>{".instrument button,.instrument .console,.identity .collection,.mailArt{pointer-events:none}.theme,.sketch,.allPrints{display:none}.instrument .console,.instrument .sound,.identity .collection{display:none}.machine .slot{pointer-events:none}"}</style></noscript>
    <div className="voyage" ref={track}>
      <div className="pin">
      <section className="studio" aria-labelledby="name">
      <Header/>
      <div className="hero wrap">
    <div className="identity">
      <h1 id="name">Charan<br/> Bandi</h1>
      <p className="role">AI Foundry &amp; Innovation Engineer at <Brand mark="gen"/></p>
      <div aria-live="polite" aria-atomic="true">
        <TypedLine key={exploring?card.image:'welcome'} animate={exploring&&!reduced&&!sheet} line={exploring?card.line:'I build AI agents, route payments, and keep VPNs connected.'}/>
      </div>
      {kind && <div className="topics" role="group" aria-label={kind+' postcards'}>
        {group(kind).map(item=><button key={item.image} aria-pressed={item===card}
          onClick={()=>item===card?openPrint():select(item)}>{item.tab}</button>)}
      </div>}
      <button className="collection" type="button" onClick={openGallery} aria-keyshortcuts="4">
        <span className="fan" aria-hidden="true">{['fairfax','camera','payments'].map(im=><img key={im} src={'/images/'+im+'.webp'} width="1120" height="560" alt=""/>)}</span>
        Browse {cards.length} postcards
      </button>
    </div>
    <div className="instrument" ref={scene} data-busy={!!printing} data-view={card.image}>
      <div className="machine">
        <button type="button" className="sketch" aria-label={'Click to read '+card.title} onClick={openPrint} onPointerEnter={()=>act('point')}>
          <svg viewBox="0 0 204 106" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
            <g transform="rotate(-9 80 52)">
              <path className="loop" pathLength="1" strokeWidth="2.15" d="M42 25C82 7 153 24 153 51S94 92 44 81C-20 67 9 21 83 19Q108 18 124 25"/>
              <g strokeWidth="3.2" transform="translate(22 34)">
                <path d="M4 30Q6 16 10 3M4 8C28-8 33 13 9 17Q16 16 24 31M27 22c18-5 7-17 1-3-4 13 6 11 14 2m12-5c-2-10-15 1-11 10 3 4 9-5 12-12-2 10-3 17 5 10m12-9c-4-6-14 2-12 11 5 5 13-11 16-24-3 9-11 40 2 21"/>
                <path d="M88 15l-3 12c4-14 11-18 9-2 11-25 3 10 13-3m0 0c16-6 5-15 0-2-3 11 9 9 14 2"/>
              </g>
            </g>
            <path pathLength="1" className="swash" strokeWidth="2.5" d="M117 78q24 13 43-2c15-15-8-13-4-2q5 10 33-13"/>
            <path className="rays" strokeWidth="3.1" d="m178 52-9-5m13-3-5-9m14 6 1-12"/>
          </svg>
        </button>
        <div className="slot">
          <button className="print" type="button" aria-label={'Read the postcard “'+card.title+'”'} title="Read this postcard" onClick={openPrint} onPointerEnter={()=>act('point')}>
            <img key={card.image} src={printPath(card)} width="1120" height="560" fetchPriority="high" alt=""/>
          </button>
        </div>
        <div className="mechanism">
        <div className="shadow" aria-hidden="true"/><div className="contact" aria-hidden="true"/>
        <img className="chassis" src="/images/machine.webp" width="1611" height="976" alt="" draggable={false} fetchPriority="high"/>
        <div className="lamp" aria-hidden="true"/>
        <div className="keycaps" aria-hidden="true">{jobs.map(job=><i key={job}/>)}</div>
        <div className="rotor" aria-hidden="true"><i/></div>
        <div className="led" aria-hidden="true"/>
        <div className="strip" aria-hidden="true"><Waves/><Waves/><Waves/></div>
        <button type="button" className="operator" aria-label="Meet the TaleSauce operator" title="Meet the operator" onPointerEnter={()=>act('hello')} onClick={()=>reveal('operator')}>
          <img className="still" width="400" height="400" src="/images/operator.webp" alt=""/>
          <Operator motion={motion} reduced={reduced} visible={onScreen&&!sheet}/>
        </button>
        <button type="button" className="knob" title="Change postcard" aria-label="Change postcard" onClick={()=>cycle(1)}><span/></button>
        {categories.map((group,i)=><button type="button" key={group} className={'key '+jobs[i]}
          onFocus={()=>act('point')} onClick={()=>press(group)} aria-pressed={kind===group}
          aria-keyshortcuts={String(i+1)} aria-label={group} title={group+' · '+(i+1)}><span>{group}</span></button>)}
        </div>
      </div>
      <div className="console">
        <div className="command">
          <button type="button" className="step back" onClick={()=>cycle(-1)} aria-label="Previous postcard"><Arrow/></button>
          <button type="button" className="caption" onClick={openPrint}>{card.title}</button>
          <button type="button" className="step" onClick={()=>cycle(1)} aria-label="Next postcard"><Arrow/></button>
        </div>
        <p className="hint"><span className="flightHint">Scroll down or click the postcard</span><span className="plainHint">Tap the postcard or scroll down</span></p>
      </div>
      <SoundControl/>
    </div>
    <a className="more" href="#about" onClick={event=>{if(track.current?.dataset.run){event.preventDefault();openPrint()}}}><span className="mouse" aria-hidden="true"/>Scroll down</a>
    </div>
    </section>
    </div>
    <Delivery selected={loaded} read={item=>reveal('print',item)} gallery={openGallery}/>
    </div>
    <dialog ref={modal} className={'sheet sheet-'+(sheet??'')} aria-labelledby="popup-title" onClose={afterClose}
        onClick={event=>{if(event.target===modal.current)close()}}>
        <div className="inside">
          <button type="button" className="dismiss" onClick={close} aria-label="Close">×</button>
          {sheet==='gallery' ? <div className="album">
            <h2 id="popup-title">Postcards</h2>
            <p>Pick a print to read the story behind it.</p>
            {categories.map(section=><section key={section}><h3>{section}</h3>
              <div className="photos">{group(section).map(item=><button key={item.image} onClick={()=>reveal('print',item)}>
                <img src={printPath(item)} width="1120" height="560" alt=""/><span>{item.tab} <Arrow direction="out"/></span>
              </button>)}</div>
            </section>)}
          </div> : sheet==='operator' ? <>
            <img src="/images/cast.png" alt="Five pixel-art characters from TaleSauce" width="1200" height="380" />
            <div className="note"><h2 id="popup-title">Found my side project.</h2>
              <p>I built TaleSauce to keep track of my coding agents. Each gets a character in a little 3D world. When one needs me, I can answer a question or approve a command right there.</p>
              <a className="under" href="#play" onClick={close}>See TaleSauce <Arrow direction="down"/></a>
              <a className="under" href={links.demo}>Open demo <Arrow direction="out"/></a>
              <p className="demoTitle">Want to see the machine multitask?</p>
              <PressDemo/>
            </div>
          </> : sheet==='print' ? <>
            <div className="art"><img key={card.image} src={printPath(card)} alt={card.alt} width="1120" height="560"/></div>
            <div className="letter">
              <div className="imprint">
                {card.mark && <Brand mark={card.mark}/>}
                <span>{card.place}<br/>{card.date}</span>
                <Postmark motif={card.image} place={card.tab} year={card.date.match(/\d{4}/)?.[0]??'CB'}/>
              </div>
              <h2 id="popup-title">{card.title}</h2>
              {card.paragraphs.map(text=><p key={text}>{text}</p>)}
              {card.link && <a className="under" href={card.link[1]} onClick={event=>{
                const item=byHash(card.link![1])
                if(item){event.preventDefault();reveal('print',item)}else close()
              }}>{card.link[0]} <Arrow direction="out"/></a>}
            </div>
            <div className="mailbar">
              <button type="button" onClick={openGallery}>All postcards</button>
              <a href={printPath(card)} download={'Charan-Bandi-'+printNames[card.image]+'.webp'}>Save print <Arrow direction="down"/></a>
              <button type="button" onClick={async()=>{
                try{await navigator.clipboard.writeText(location.href);setCopied(true)}
                catch{window.prompt('Copy this postcard link',location.href)}
              }}>{copied?'Copied!':'Copy link'}</button>
              <div className="counter">
                <button className="step back" onClick={()=>cycle(-1)} aria-label="Previous postcard"><Arrow/></button>
                <span aria-live="polite">{numberOf(card)} / {cards.length}</span>
                <button className="step" onClick={()=>cycle(1)} aria-label="Next postcard"><Arrow/></button>
              </div>
            </div>
          </> : null}
        </div>
      </dialog>
  </>
}
