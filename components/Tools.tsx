const glyphs={
  Python:<path fill="currentColor" stroke="none" fillRule="evenodd" d="M12 1c-5 0-5.4 1.5-5.4 3.3v2.5H12v1H4.5C.25 7.8.25 17 4.5 17h1v-1.7c0-2.6 1.5-3.8 4-3.8H14c2 0 3-1.1 3-3.2v-4C17 2.3 16.35 1 12 1ZM9 3a1 1 0 1 0 .01 2A1 1 0 0 0 9 3Zm3 20c5 0 5.4-1.5 5.4-3.3v-2.5H12v-1h7.5c4.25 0 4.25-9.2 0-9.2h-1v1.7c0 2.6-1.5 3.8-4 3.8H10c-2 0-3 1.1-3 3.2v4c0 2 .65 3.3 5 3.3Zm3-2a1 1 0 1 0-.01-2A1 1 0 0 0 15 21Z"/>,
  AWS:<path d="M7 17a5 5 0 0 1-1.2-9.8 6.6 6.6 0 0 1 12.8 1.9A4 4 0 1 1 19 17H7Zm-2.5 2.5q7 4 15 0"/>,
  MCP:<path d="M2 12 11 3a3.25 3.25 0 0 1 4.6 4.6L8 15.2m-2.8-.4L14 6a3.55 3.55 0 0 1 5 5l-7 7 3 3m6.5-9.5L17 16a3.3 3.3 0 0 1-4.7-4.7L16 7.6"/>,
  Java:<path d="M10 11C3 6 17 5 13 1m0 10c-4-4 2-4 4-7M4 13h12q0 6-3 6H7q-3 0-3-6Zm12 1h2a2 2 0 1 1-2 4M2 21q10 2 19 0"/>,
  'Spring Boot':<path d="M3 20Q1 4 14 5q4 0 6-3 5 19-11 18c-6 0-5-6 1-7q6-1 8-5M3 20l6-4"/>,
  Oracle:<><ellipse cx="12" cy="6" rx="8.5" ry="3.7"/><path d="M3.5 6v12c0 5 17 5 17 0V6m-17 6c0 5 17 5 17 0"/></>,
  Linux:<><rect x="2" y="3" width="20" height="18" rx="3"/><path d="m6 8 4 4-4 4m7 0h4"/></>,
  ARM64:<path d="M5 5h14v14H5zM9 9h6v6H9zM8 2v3m4-3v3m4-3v3M8 22v-3m4 3v-3m4 3v-3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"/>,
  IPsec:<path d="M12 2 3 6v5q0 6 9 11 9-5 9-11V6ZM8 12l3 3 5-6"/>,
  WebSockets:<path d="M10 2 2 10l12 12m0-20 8 8-8 8M7 7l10 10M5 13l5-5"/>,
  SQLite:<path d="M16 4V2H3v19h7m2 1q2-11 9-17-10 1-10 13m3-2 5-4"/>,
  '3D':<path d="m12 1 10 6v10l-10 6-10-6V7Zm0 22V12L2 7m10 5 10-5"/>,
  NLP:<path d="M2 3h20v14H10l-5 4v-4H2ZM6 8h12M6 12h7"/>,
  PyQt:<path d="M2 3h20v18H2ZM2 8h20M8 8v13M5 5.5h1m2 0h1"/>,
}
export function Tools({items}:{items:(keyof typeof glyphs)[]}){
  return <ul className="tools" aria-label="Technologies">{items.map(item=><li key={item}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[item]}</svg>{item}
  </li>)}</ul>
}

export function LinkedIn(){
  return <svg aria-hidden="true" className="linkedIn" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M2 0h20q2 0 2 2v20q0 2-2 2H2q-2 0-2-2V2q0-2 2-2Zm1.5 9v11.5H7V9ZM5.25 3.25a2.05 2.05 0 1 0 0 4.1 2.05 2.05 0 0 0 0-4.1ZM9.35 9v11.5h3.5v-5.6c0-1.5.3-3.05 2.23-3.05 1.93 0 2 1.75 2 3.1v5.55h3.5v-6.25c0-3.1-.66-5.55-4.36-5.55-1.78 0-2.98 1-3.47 1.9V9Z"/></svg>
}
