export type Mark = 'gen' | 'norton' | 'cyient' | 'mason' | 'gitam'

export function Brand({mark}:{mark:Mark}) {
  const marks = {
    gen: <img src="/marks/gen.svg" width="108" height="42" alt="Gen"/>,
    norton: <><img src="/marks/norton.svg" alt="Norton"/><img src="/marks/lifelock.svg" alt="LifeLock"/></>,
    cyient: <img src="/marks/cyient.webp" alt="Cyient"/>,
    mason: <img src="/marks/gmu.png" alt="George Mason University"/>,
    gitam: <><img src="/marks/gitam.png" width="20" height="20" alt=""/>GITAM</>,
  }
  return <span className={'brand brand-'+mark}>{marks[mark]}</span>
}
