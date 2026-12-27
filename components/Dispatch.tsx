import type {Job} from '@/lib/simulation'
import {work} from '@/lib/work'
import Postmark from './Postmark'

const examples={
  agents:{
    title:'An approval across devices',
    stops:[
      ['Laptop','The agent pauses for approval. The harness saves the tool request with its session.'],
      ['Phone','The user approves the request while the laptop is asleep. The gateway records the decision.'],
      ['Laptop reconnects','The harness restores the session and checks the saved decision before resuming.']
    ],
  },
  payments:{
    title:'Where a renewal goes',
    stops:[
      ['Chase handled the last charge','If the same route is still eligible, send the renewal back to Chase.'],
      ['Chase is unavailable before the attempt','Choose another eligible payment provider.'],
      ['The attempt times out','Check the processor’s records against the order before trying again. The first charge may have succeeded.']
    ],
  },
  vpn:{
    title:'When a VPN gateway drops',
    stops:[
      ['The tunnel breaks','The client loses its connection to the gateway.'],
      ['A replacement is chosen','The client needs a healthy endpoint with the right configuration and certificates.'],
      ['A new tunnel comes up','The client and gateway negotiate a fresh IPsec tunnel using IKEv2. Traffic can resume.']
    ],
  }
}

export default function Dispatch({job}:{job:Job}){
  const {title,stops}=examples[job]
  return <aside className="dispatch">
    <figure>
      <figcaption><h2>{title}</h2>
        <Postmark motif={job==='agents'?'foundry':job} place={work[job].key} year={work[job].years.match(/\d{4}/)![0]}/>
      </figcaption>
      <ol>{stops.map(([label,text])=><li key={label}><strong>{label}</strong><p>{text}</p></li>)}</ol>
    </figure>
  </aside>
}
