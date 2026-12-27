import type printNames from './printNames.json'
import type { Mark } from '@/components/Brand'
import { work } from './work'

export const categories = ['Career', 'School', 'About Me'] as const
export type Category = typeof categories[number]
export type Postcard = {
  image: keyof typeof printNames
  category: Category
  tab: string
  title: string
  mark?: Mark
  place: string
  date: string
  alt: string
  line: string
  paragraphs: string[]
  link?: [label:string, url:string]
}

export const cards: Postcard[] = [
  {
    image:'california', category:'About Me', tab:'Home', title:'About me',
    place:'Mountain View, CA', date:'Today', alt:'The California coast with windswept trees, orange poppies and a bear stamp',
    line:'Hyderabad to Fairfax to Mountain View. I’ve picked up a few hobbies along the way.',
    paragraphs:[
      'Hyderabad is where I studied computer science. Fairfax is where I learned to teach it. These days I live in Mountain View and work on AI agents at Gen.',
      'A few things made it onto this machine from my life outside work, too. The keys, for one. And the tiny guy waving from the printer comes from a pixel-art project of mine.',
    ], link:['More about me','/#about'],
  },
  {
    image:'foundry', category:'Career', tab:'Foundry', title:'AI Foundry at Gen', mark:'gen',
    place:'Mountain View, CA', date:'Jun 2026 – Now', alt:work.agents.alt,
    line:'I build the harness behind Genie.ai, from the model’s first tool call to the approval on your phone.',
    paragraphs:[
      'On Gen’s AI Foundry & Innovation team, I co-led Genie.ai from design through release. I shared ownership of six components, including the model layer, agent harness, connections and client integrations.',
      'One problem I like is what happens when you close a laptop halfway through a decision. The harness, our gateway and the app on your phone have to agree on what’s still waiting for you.',
    ], link:['How agent approvals work','/work/agents'],
  },
  {
    image:'payments', category:'Career', tab:'Payments', title:'Payments & eCommerce', mark:'gen',
    place:'Payments & eCommerce', date:'Jun 2025 – Jun 2026', alt:work.payments.alt,
    line:'I used the last successful charge to decide where the next subscription renewal should go.',
    paragraphs:[
      'I led payment provider integrations for a platform supporting over $5B in annual e-commerce revenue. When a charge succeeded with Chase, we could keep the next eligible renewal there and switch routes if conditions changed.',
      'I also designed automatic card updates and used Oracle to reconcile orders, payments and settlements. A timeout is a particularly bad time to guess whether someone paid.',
    ], link:['How I routed renewals','/work/payments'],
  },
  {
    image:'vpn', category:'Career', tab:'VPN', title:'VPN infrastructure', mark:'gen',
    place:'VPN infrastructure', date:'May 2023 – Jun 2025', alt:work.vpn.alt,
    line:'I worked on what happens between tapping Connect and getting a working VPN tunnel.',
    paragraphs:[
      'I led gateway and tunnel design for a fleet of more than 5,000 servers across 100+ locations. The same infrastructure served Norton, Avast, Avira and SurfEasy.',
      'A gateway needs the right certificates, a healthy route and a successful handshake. I worked on each part, along with how to move traffic when a gateway goes quiet.',
    ], link:['Inside the VPN fleet','/work/vpn'],
  },
  {
    image:'virginia', category:'Career', tab:'Norton', title:'Backend Engineer', mark:'norton',
    place:'NortonLifeLock', date:'Jul 2021 – May 2023', alt:'A watchtower and radio mast overlooking a winding mountain valley at sunset',
    line:'I began as a backend engineer at NortonLifeLock, building Python and Go services for Norton Secure VPN and SurfEasy.',
    paragraphs:[
      'I joined NortonLifeLock as a backend engineer after my master’s. I wrote Python and Go services for Norton Secure VPN and SurfEasy.',
      'I built REST APIs and worked on the PostgreSQL and Redis data models behind them. When releases hit trouble, I worked with the site reliability team to trace what had happened across regions.',
    ], link:['What came next','/work/vpn'],
  },
  {
    image:'cyient', category:'Career', tab:'Cyient', title:'Internship at Cyient', mark:'cyient',
    place:'Hyderabad, India', date:'Mar – Aug 2018', alt:'An engineer at a drafting table with a model plane suspended overhead',
    line:'At Cyient I built a tool to help managers plan staffing across more than ten projects.',
    paragraphs:[
      'I was still at GITAM when I joined Cyient as an intern. Project teams needed to forecast how many people they’d need and when they’d be available.',
      'I used C#, Xamarin and REST APIs to put those forecasts in one place. It was my first chance to build software around a decision someone else had to make at work.',
    ], link:['My time at GITAM','#postcard/campus'],
  },
  {
    image:'fairfax', category:'School', tab:'George Mason', title:'George Mason University', mark:'mason',
    place:'Fairfax, VA', date:'2019 – 2021', alt:'A clock and autumn trees on the George Mason campus in Fairfax',
    line:'At George Mason I was a computer science grad student and a teaching assistant for 80+ students.',
    paragraphs:[
      'I earned my MS in computer science at George Mason University. As a graduate teaching assistant, I helped more than 80 students with systems architecture and graded over 100 assignments.',
      'I also spent a summer working on the university’s web platform with Drupal and Google Analytics. My research took me in a different direction, into years of reports on connected devices.',
    ], link:['Read about the research','#postcard/research'],
  },
  {
    image:'campus', category:'School', tab:'GITAM', title:'GITAM Hyderabad', mark:'gitam',
    place:'Hyderabad, India', date:'2015 – 2019', alt:'A sunny Hyderabad campus framed by palms and flowering red trees',
    line:'I studied computer science at GITAM in Hyderabad. I got my first taste of software engineering at Cyient in the same city.',
    paragraphs:[
      'I earned my B.Tech in computer science at GITAM in Hyderabad. In 2018 I took what I was learning into a six-month internship at Cyient.',
      'A year later I packed up for Fairfax, Virginia, to start my master’s at George Mason.',
    ], link:['Visit the internship','#postcard/cyient'],
  },
  {
    image:'research', category:'School', tab:'Research', title:'IoT hardware research',
    place:'IoT hardware', date:'2021 & 2023', alt:'A magnifying glass over a chip wired to hardware reports and a classification tree',
    line:'I used over 200,000 records to study how hardware weaknesses change over time.',
    paragraphs:[
      'My collaborators and I studied reports on weaknesses in connected devices. Different reports can describe the same underlying issue in very different words.',
      'I built a Python tool to link vulnerability reports to the type of weakness behind them. Our first IEEE paper tracked changes in impact over time. In the second we used supervised topic modeling to classify new reports.',
    ], link:['Find both papers','/#research'],
  },
  {
    image:'camera', category:'About Me', tab:'Photography', title:'Photography',
    place:'California', date:'Off the clock', alt:'A camera framing the sun as it sets over the California coast',
    line:'I’m into photography. The California coast gets a second postcard for a reason.',
    paragraphs:[
      'With a camera, I can spend a long time deciding what belongs in a single frame. On this one I wanted the curve of the coast, the trees leaning over it and just a little light left on the water.',
      'This one’s an illustration. The urge to pull over for that view is real.',
    ], link:['Back to the coast','#postcard/california'],
  },
  {
    image:'desk', category:'About Me', tab:'My desk', title:'Coffee, keys and games',
    place:'Mountain View, CA', date:'After hours', alt:'A sunlit mechanical keyboard, game controller, coffee and pixel-art mountain scene',
    line:'A good keyboard, coffee and a game. You can see where the idea for those oversized keys came from.',
    paragraphs:[
      'I’m into keyboards, which is how a portfolio ended up with three enormous keycaps. Turn the sound on and press one. There’s a little mechanical click to go with it.',
      'Coffee and gaming belong on the same desk. Somewhere between playing games and writing software I started building my own little pixel-art world.',
    ], link:['Meet the tiny crew','#postcard/agents'],
  },
  {
    image:'agents', category:'About Me', tab:'TaleSauce', title:'TaleSauce',
    place:'TaleSauce', date:'Side project', alt:'A pixel-art island with a coding cabin, a cherry tree and a tiny red mailbox',
    line:'I built a little 3D world where I can see what my coding agents are working on.',
    paragraphs:[
      'When I’m running several agents at once, the one that needs a decision can get buried in a terminal. I wanted to spot it out of the corner of my eye.',
      'In TaleSauce, each agent has a character. I can see who’s working, answer a question or approve a command from the same little 3D world.',
    ], link:['See TaleSauce','/#play'],
  },
]
export const group = (category:Category) => cards.filter(c=>c.category===category)
export const printPath = (card:Postcard) => '/images/'+card.image+'.webp'
export const postcardHash = (card:Postcard) => '#postcard/'+card.image
export const byHash = (hash:string) => cards.find(c=>postcardHash(c)===hash)
export function adjacent(card:Postcard, direction:number){
  const index=cards.indexOf(card)
  return cards[((index+direction)%cards.length+cards.length)%cards.length]
}
