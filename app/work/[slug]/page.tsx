import { Brand } from '@/components/Brand'
import { Header, Footer, Arrow } from '@/components/Shell'
import { jobs, type Job } from '@/lib/simulation'
import { work } from '@/lib/work'
import { notFound } from 'next/navigation'
import Dispatch from '@/components/Dispatch'

type Props = {params:Promise<{slug:string}>}
export const dynamicParams=false
export function generateStaticParams(){return jobs.map(slug=>({slug}))}
async function findJob({params}:Props){
  const {slug}=await params
  if(!jobs.includes(slug as Job)) notFound()
  return slug as Job
}
export async function generateMetadata(props:Props){
  const slug=await findJob(props), item=work[slug]
  return { title:item.name,description:item.brief,alternates:{canonical:'/work/'+slug},
    openGraph:{title:item.title,description:item.brief,images:[{url:'/images/'+(slug==='agents'?'foundry':slug)+'.webp',width:slug==='agents'?1344:1120,height:slug==='agents'?672:560,alt:item.alt}]}}
}
export default async function CaseStudy(props:Props){
  const slug=await findJob(props), item=work[slug], next=jobs[(jobs.indexOf(slug)+1)%jobs.length]
  return <div id="top" className="article">
    <Header/>
    <main className="wrap" id="main">
      <a href={slug==='agents'?'/#work':'/#'+slug} className="back"><Arrow direction="back"/> Selected work</a>
      <div className="split">
        <div><span className="eyebrow">{item.name} &nbsp; / &nbsp; {item.years}</span><h1>{item.title}</h1><p>{item.role} at <Brand mark="gen"/></p></div>
        <img src={'/images/'+(slug==='agents'?'foundry':slug)+'.webp'} width="1120" height="560" alt={item.alt}/>
      </div>
      <div className="articleBody">
        <div className="articleText">
          {item.story.map(([head,paragraph],i)=><section key={head}>
            <h2>{head}</h2><p>{paragraph}</p>
            {i===0 && slug==='agents'&& <a href="https://genie.ai/" className="under">Visit Genie.ai <Arrow direction="out"/></a>}
          </section>)}
          <p className="tools">{item.stack}</p>
        </div>
        <Dispatch job={slug}/>
      </div>
      <a className="next" href={'/work/'+next}><span className="eyebrow">Next story</span><strong>{work[next].name} <Arrow/></strong></a>
    </main><Footer/>
  </div>
}
