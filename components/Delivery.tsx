'use client'

import {useLayoutEffect,useRef} from 'react'
import {ease, flight, route} from '@/lib/journey'
import {printPath,type Postcard} from '@/lib/postcards'
import {links,work} from '@/lib/work'
import {studioAudio} from '@/lib/audio'
import {Brand} from './Brand'
import {Mark} from './Shell'
import {Theme} from './Theme'
import {Tools, LinkedIn} from './Tools'

type Props={selected:Postcard;read:(card:Postcard)=>void;gallery:()=>void}

function Story({card,read}:{card:Postcard;read:Props['read']}){
  switch(card.image){
    case 'california':return <>
      <h2>About me</h2>
      <p>I’m Charan, a software engineer in Mountain View. I studied computer science in Hyderabad, moved to Fairfax for my master’s at George Mason and started my career building VPNs.</p>
      <p>At Gen, I went from keeping VPNs connected to routing subscription payments. Now I build AI agents and the software that lets you decide what they can do.</p>
      <p>Outside work, it’s photography, gaming, coffee and mechanical keyboards. That last one probably explains the machine.</p>
      <div className="actions"><a className="under" href={links.linkedin}><LinkedIn/>Connect on LinkedIn</a><a className="under" href="#experience">Work &amp; education</a></div>
    </>
    case 'foundry':return <>
      <div className="byline"><Brand mark="gen"/>{work.agents.years}</div>
      <h2>{work.agents.role}</h2>
      <p>I co-led engineering for <a href="https://genie.ai/">Genie.ai</a> on Gen’s AI Foundry &amp; Innovation team, from the first design through launch. I worked across the model, the agent harness, our backend and the apps you use.</p>
      <p>The harness controls which tools an agent can use and when it needs your permission. I built the handoff so you can close your laptop, approve a request on your phone and let the agent pick up where it left off.</p>
      <Tools items={['Python','MCP','AWS']}/>
      <a className="under" href="/work/agents">How I built cross-device approvals</a>
    </>
    case 'payments':return <>
      <div className="byline"><Brand mark="gen"/>{work.payments.years}</div>
      <h2>Payments &amp; eCommerce</h2>
      <strong>Senior Software Engineer</strong>
      <p>I led payment provider integrations for Norton, Avast, AVG and LifeLock. Together, the platform supported over $5 billion in annual revenue.</p>
      <p>I designed the routing for renewals. If a charge succeeded with Chase, we sent the next eligible payment there. If the bank had replaced the card, we could update it automatically before charging.</p>
      <Tools items={['Java','Spring Boot','Oracle']}/>
      <a className="under" href="/work/payments">How a renewal finds its route</a>
    </>
    case 'vpn':return <>
      <div className="byline"><Brand mark="gen"/>{work.vpn.years}</div>
      <h2>VPN infrastructure</h2>
      <strong>Senior Software Engineer</strong>
      <p>I led the design of gateways and tunnels for more than 5,000 VPN servers in over 100 locations. My team worked on everything from issuing certificates to reconnecting a device when its gateway went offline.</p>
      <p>I also led the move of our Linux fleet to ARM64, saving $168,000 a year.</p>
      <Tools items={['Linux','ARM64','IPsec']}/>
      <a className="under" href="/work/vpn">How a VPN reconnects</a>
    </>
    default:return <>
      <div className="byline">{card.mark?<Brand mark={card.mark}/>:card.place} {card.date}</div>
      <h2>{card.title}</h2>
      {card.paragraphs.map(text=><p key={text}>{text}</p>)}
      <div className="actions"><button className="under" onClick={()=>read(card)}>Read postcard</button>
      {card.link&&<a className="under" href={card.link[1]}>{card.link[0]}</a>}</div>
    </>
  }
}

// The original print stays in the machine until it is exactly over the
// stationary copy in the page. The browser scrolls all the writing natively.
function useFlight(root:React.RefObject<HTMLDivElement|null>,selected:Postcard){
  useLayoutEffect(()=>{
    const stage=root.current!
    const host=stage.closest<HTMLElement>('.voyage')!
    const pin=host.querySelector<HTMLElement>('.pin')!
    const studio=pin.querySelector<HTMLElement>('.studio')!
    const machine=studio.querySelector<HTMLElement>('.machine')!
    const slot=machine.querySelector<HTMLElement>('.slot')!
    const ruler=stage.querySelector<HTMLElement>('.ruler')!
    const target=stage.querySelector<HTMLElement>('.artTarget')!
    const rows=[...stage.querySelectorAll<HTMLElement>('.storyRow')]
    const bar=stage.querySelector<HTMLElement>('.storybar')!
    const tabs=[...bar.querySelectorAll<HTMLAnchorElement>('nav a')]
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const controller=new AbortController()
    const observe={signal:controller.signal,passive:true}
    let start=0,unit=0,dx=0,dy=0,scale=1,rise=0,depth=0
    let frame=0,clock=0,value=0,enabled=false,active=-1,landed=false
    let centers:number[]=[]
    let phase=''
    function paint(now:number){
      frame=0
      const scroll=window.scrollY
      const raw=(scroll-start)/unit
      const goal=enabled?Math.min(1,Math.max(0,raw)):1
      const dt=clock?Math.min(64,now-clock):16
      clock=now
      // Smooth coarse wheels without slowing native document motion or
      // detaching the print from its target as it enters the reading area.
      const lag=1-Math.exp(-dt/62)*(1-ease(.72,.91,goal))
      value+= (goal-value)*lag
      if(Math.abs(goal-value)<.00045 || (goal===0&&value>.12))value=goal
      const t=value
      const docked=!enabled || t>=.92 && raw>=.92
      const next=!enabled?'static':docked?'reading':t>0?'flying':'home'
      if(phase!==next){
        if(phase==='flying'&&docked)studioAudio.play('flip')
        phase=next
        host.dataset.phase=next
        studio.inert=enabled && (docked||t>.34)
        if(next!=='flying')slot.style.removeProperty('transform')
        if(!enabled)host.style.removeProperty('--reveal')
      }
      if(phase==='flying'){
        const f=flight(t)
        const rest=1-f.drift
        const x=dx*f.drift
        const y=dy*f.settle-rise*f.lift+unit*(f.follow+(t-raw)*ease(.66,.92,t))
        slot.style.transform='translate3d('+x+'px,'+y+'px,0) perspective('+depth+'px) rotateY('+
          (4*rest)+'deg) rotateX('+(-4*rest)+'deg) rotateZ('+(3.1-6.1*f.drift)+'deg) skewX('+
          (-6*rest)+'deg) scale('+(1+(scale-1)*f.drift)+')'
        if(studio.inert!==(t>.34))studio.inert=t>.34
        pin.style.setProperty('--drop',f.release*unit*.25+'px')
        pin.style.setProperty('--fade',String(1-f.release))
        pin.style.setProperty('--retire',String(1-ease(0,.23,t)))
        pin.style.setProperty('--glint',String(Math.sin(f.drift*Math.PI)))
        host.style.setProperty('--reveal',String(f.reveal))
        host.style.setProperty('--ink-in',String(ease(.76,.92,t)))
      }
      if(docked!==landed||active<0){
        landed=docked
        bar.inert=!docked
      }
      let index=0
      for(let i=1;i<centers.length;i++){
        if(scroll+unit*.49>(centers[i-1]+centers[i])/2)index=i
        if(enabled){
          const delta=(centers[i]-scroll)/unit-.5
          if(Math.abs(delta)<1.45) rows[i].style.setProperty('--drift',String(Math.min(1,Math.max(-1,delta))))
        }
      }
      if(index!==active){
        tabs[active]?.removeAttribute('aria-current')
        tabs[index].setAttribute('aria-current','location')
        active=index
      }
      if(t!==goal)queue()
    }
    function queue(){if(!frame)frame=requestAnimationFrame(paint)}
    function measure(){
      unit=ruler.offsetHeight||innerHeight
      enabled=!media.matches&&unit>=510
      if(enabled)host.dataset.run='true'
      else delete host.dataset.run
      const height=pin.offsetHeight
      pin.style.top=(unit-height)+'px'
      const scroll=window.scrollY
      start=host.getBoundingClientRect().top+scroll+height-unit
      const box=machine.getBoundingClientRect()
      const first=rows[0].getBoundingClientRect()
      const end=target.getBoundingClientRect()
      const width=box.width*.54
      const bottom=box.top-pin.getBoundingClientRect().top+unit-height+box.height-parseFloat(getComputedStyle(slot).bottom)
      dx=end.left+end.width/2-(box.left+parseFloat(getComputedStyle(slot).left)+width/2)
      dy=end.bottom-first.top-bottom
      scale=end.width/width
      depth=box.width*.9
      rise=Math.max(0,Math.min(unit*.143,bottom-width*.55-12))
      centers=rows.map(row=>{const rect=row.getBoundingClientRect();return scroll+rect.top+rect.height/2})
      value=Math.max(0,Math.min(1,(scroll-start)/unit))
      cancelAnimationFrame(frame)
      paint(performance.now())
    }
    const sizes=new ResizeObserver(measure)
    for(const item of [pin,ruler,target,...rows])sizes.observe(item)
    window.addEventListener('scroll',queue,observe)
    window.addEventListener('resize',measure,observe)
    media.addEventListener('change',measure,observe)
    measure()
    return ()=>{
      sizes.disconnect()
      tabs[active]?.removeAttribute('aria-current')
      controller.abort()
      cancelAnimationFrame(frame)
    }
  },[root,selected])
}

export function Delivery({selected,read,gallery}:Props){
  const root=useRef<HTMLDivElement>(null)
  const pages=route(selected)
  useFlight(root,selected)
  return <div className="reading" ref={root}>
    <div className="ruler"/>
    <div className="storybar"><div className="wrap">
      <a className="homeLink" href="#top" aria-label="Back to studio"><Mark/><span>Back to studio</span></a>
      <nav aria-label="Stories">{pages.map(page=><a key={page.anchor} href={'#'+page.anchor}>{page.tab}</a>)}</nav>
      <div className="barActions"><button className="allPrints" onClick={gallery}>All postcards</button><Theme/></div>
    </div></div>
    {pages.map(({card,anchor},i)=><article className="storyRow" aria-label={card.title} tabIndex={-1} key={card.image} id={anchor} data-print={card.image}>
      <div className="storyInner wrap">
        <div className="sceneArt">
          <div className="artTarget">
            <button className="mailArt" onClick={()=>read(card)} aria-label={'Read postcard about '+card.title}>
              <img src={printPath(card)} loading={i===0?'eager':'lazy'} alt={card.alt} width={1344} height={672}/>
              <span>Read postcard</span>
            </button>
          </div>
          {card.image==='california'&&<div className="portrait">
            <img src="/images/charan.webp" width="533" height="800" alt="Charan Bandi outdoors in a blue shirt and red tie"/>
            <svg viewBox="0 0 25 65" aria-hidden="true"><path d="M7 27V11a6 6 0 0 1 12 0v41a8 8 0 0 1-16 0V21m0-1v-3M8 20v30a3 3 0 0 0 6 0V20" stroke="#886632" strokeWidth="3.5" fill="none"/><path d="M7 27V11a6 6 0 0 1 12 0v41a8 8 0 0 1-16 0V17m5 3v30a3 3 0 0 0 6 0V20" stroke="#ffdf93" strokeWidth="1.5" fill="none"/></svg>
          </div>}
        </div>
        <div className="storyText"><Story card={card} read={read}/></div>
      </div>
    </article>)}
  </div>
}
