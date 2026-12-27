import {origin} from '@/lib/work'
import {jobs} from '@/lib/simulation'
export const dynamic = 'force-static'
export default function sitemap(){ return ['', ...jobs.map(job=>'/work/'+job)].map(path=>({url:origin+path})) }
