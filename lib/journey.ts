import {cards,type Postcard} from './postcards'
import {work} from './work'

const chapters = {
  california: {anchor:'about',tab:'About me'},
  foundry: {anchor:'work',tab:'AI Foundry'},
  payments: {anchor:'payments',tab:'Payments'},
  vpn: {anchor:'vpn',tab:'VPN'},
}
export function route(first:Postcard){
  const rest=cards.filter(c=>c.image in chapters && c!==first)
  return [first,...rest].map(card=>({
    card,...(chapters[card.image as keyof typeof chapters]??{anchor:'selected-print',tab:card.tab})
  }))
}

export const workRows=[
  ['foundry',work.agents.role,work.agents.years],
  ['payments',work.payments.role,work.payments.years],
  ['vpn',work.vpn.role,work.vpn.years],
  ['virginia','Backend Engineer','July 2021 – May 2023'],
  ['cyient','Software Engineering Intern','March – August 2018'],
] as const

export const educationRows=[
  ['fairfax','M.S. in Computer Science','2019 – 2021'],
  ['campus','B.Tech in Computer Science','2015 – 2019'],
] as const

export function ease(a:number,b:number,t:number){
  const n=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return n*n*(3-2*n)
}

// Rise out of the carriage, travel sideways, then match the velocity of
// the page. Every phase is a function of distance, including in reverse.
export function flight(t:number){
  const drift=ease(.04,.855,t)
  const rise=ease(0,.225,t)
  const u=Math.max(0,Math.min(1,(t-.225)/.695))
  // Hermite interpolation with a zero velocity at the crest and a
  // velocity of one viewport per unit of scroll at the landing.
  const settle=u*u*(3-2*u)
  const tangent=.695*u*u*(1-u)
  return {
    release:ease(.02,.42,t),drift,
    lift:rise*(1-settle),settle,
    follow:t>=.92?1-t:.08*settle+tangent,
    reveal:ease(.51,.92,t)
  }
}
