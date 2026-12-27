import prints from './lib/printNames.json'
import type { NextConfig } from 'next'

const config: NextConfig = {
  devIndicators:false,
  poweredByHeader:false,
  async redirects() {
    return [
      {source:'/work/genie',destination:'/work/agents',permanent:true},
      {source:'/resume/Charan_Bandi_Resume_Portfolio.pdf',destination:'/resume.pdf',permanent:true},
      {source:'/play/talesauce',destination:'/#play',permanent:true},
      {source:'/research',destination:'/#research',permanent:true},
    ]
  },
  async headers() {
    return [
      {source:'/resume.pdf',headers:[{key:'Content-Disposition',value:'attachment; filename="Charan_Bandi_Resume.pdf"'}]},
      ...Object.entries(prints).map(([image,name])=>({
        source:'/images/'+image+'.webp',
        headers:[{key:'Content-Disposition',value:'inline; filename="Charan-Bandi-'+name+'.webp"'}],
      })),
      {source:'/:path*', headers:[
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      {key:'X-Frame-Options',value:'SAMEORIGIN'},
    ]}]
  },
}
// Pages serves HTML files. Vercel handles the redirects and headers above.
const pages: NextConfig = {output:'export',trailingSlash:true}
export default process.env.GITHUB_PAGES==='true' ? pages : config
