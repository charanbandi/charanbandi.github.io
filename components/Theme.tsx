'use client'

import {useSyncExternalStore} from 'react'

const active=()=>document.documentElement.dataset.theme==='dark'
function observe(notify:()=>void){
  const watcher=new MutationObserver(notify)
  watcher.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  return ()=>watcher.disconnect()
}

export function Theme(){
  const dark=useSyncExternalStore(observe,active,()=>false)
  function change(){
    const theme=active()?'light':'dark'
    document.documentElement.dataset.theme=theme
    try{localStorage.setItem('studio-theme',theme)}catch{}
  }
  return <button type="button" className="theme" onClick={change}
    aria-label="Dark mode" title={dark?'Turn on the daylight':'Switch to the night shift'} aria-pressed={dark}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="sun"><circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.25 4.25l2.1 2.1m11.3 11.3 2.1 2.1M4.25 19.75l2.1-2.1m11.3-11.3 2.1-2.1"/></g>
      <g className="moon"><path d="M10 3a9.3 9.3 0 1 0 11 11A8.3 8.3 0 0 1 10 3Z"/><path fill="currentColor" stroke="none" d="m17.5 1 1.2 3.3L22 5.5l-3.3 1.2-1.2 3.3-1.2-3.3L13 5.5l3.3-1.2z"/></g>
    </svg>
  </button>
}
