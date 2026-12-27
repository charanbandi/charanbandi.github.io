import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { origin } from '@/lib/work'
import './globals.css'
import './sections.css'
import './postcards.css'
import './delivery.css'
import './night.css'

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: 'Charan Bandi — Software Engineer', template: '%s — Charan Bandi' },
  description: 'I build AI agents, payment systems and VPN infrastructure. A few things I’ve made at Gen and on my own time in Mountain View, California.',
  authors: [{name:'Charan Bandi'}],
  openGraph: { type:'website', siteName:'Charan Bandi', images: [{ url:'/images/share.png', width:1200, height:630, alt:'Charan Bandi and a three-key postcard machine' }] },
  twitter: { card:'summary_large_image' },
}
export const viewport: Viewport = { themeColor:'#e5eaf2' }
export default function Layout({children}: Readonly<{ children:React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:"try{if(localStorage.getItem('studio-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}"}}/></head>
    <body><a className="skip" href="#main">Skip to content</a>{children}{process.env.VERCEL&&<Analytics />}</body></html>
}
