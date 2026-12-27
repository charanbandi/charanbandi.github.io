import {test,expect,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function go(page:Page,t:number){
  await page.evaluate(t=>{
    const unit=document.querySelector<HTMLElement>('.ruler')!.offsetHeight
    const header=document.querySelector<HTMLElement>('.pin')!.offsetHeight-unit
    window.scrollTo({top:t===0?0:unit*t+header,behavior:'instant'})
  },t)
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
}
async function jump(page:Page,id:string){
  await page.locator(id).evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}))
}

test('the original print rises, travels sideways and docks next to the story',async({page})=>{
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('.voyage')).toHaveAttribute('data-run','true')
  await expect(page.locator('.operator canvas[data-ready]')).toBeVisible()
  const slot=page.locator('.slot')
  const original=(await slot.boundingBox())!
  await go(page,.225)
  await expect.poll(async()=>(await slot.boundingBox())!.y).toBeLessThan(original.y-20)
  await go(page,.54)
  await expect.poll(async()=>(await slot.boundingBox())!.x).toBeLessThan(original.x-250)
  await go(page,.919)
  await expect(page.locator('.voyage')).toHaveAttribute('data-phase','flying')
  const print=(await slot.boundingBox())!
  await go(page,.923)
  await expect(page.locator('.voyage')).toHaveAttribute('data-phase','reading')
  const cover=(await page.locator('#about .mailArt').boundingBox())!
  for(const k of ['x','y','width','height'] as const)expect(Math.abs(print[k]-cover[k])).toBeLessThan(6)
  for(const anchor of ['about','work','payments','vpn']){
    await jump(page,'#'+anchor)
    await expect(page.locator('.storybar [aria-current]')).toHaveAttribute('href','#'+anchor)
    await expect(page.locator('#'+anchor+' .storyText .under').first()).toBeInViewport()
  }
  await go(page,0)
  await expect(page.locator('.studio')).toBeVisible()
  await expect(page.locator('.voyage')).toHaveAttribute('data-phase','home')
  expect((await slot.boundingBox())!.x).toBeCloseTo(original.x,1)
  expect(errors).toEqual([])
})
test('deep linking, project links and separate reverse chronological lists',async({page})=>{
  await page.goto('/#work')
  await expect(page.locator('.storybar [aria-current]')).toHaveText('AI Foundry',{timeout:9000})
  await expect(page.locator('#experience li strong')).toHaveText(['AI Foundry & Innovation Engineer','Senior Software Engineer, Payments & eCommerce','Senior Software Engineer, VPN Infrastructure','Backend Engineer','Software Engineering Intern'])
  await expect(page.locator('#education li strong')).toHaveText(['M.S. in Computer Science','B.Tech in Computer Science'])
  await expect(page.getByRole('link',{name:'Try the demo'})).toHaveAttribute('href','https://charanbandi.github.io/TaleSauce/demo.html')
  await expect(page.getByRole('link',{name:'Genie.ai'})).toHaveAttribute('href','https://genie.ai/')
  await expect(page.locator('#work')).toContainText('The harness controls')
  await expect(page.locator('#about a:has(.linkedIn)')).toHaveAttribute('href',/linkedin.com/)
  await page.locator('#research .projectPrint').click()
  await expect(page.getByRole('dialog')).toContainText('IoT hardware research')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.locator('#papers a')).toHaveCount(2)
})
test('phone and laptop keep the postcard clear of the bar and text',async({page})=>{
  await page.goto('/')
  await expect(page.locator('.voyage')).toHaveAttribute('data-run','true')
  for(const [width,height] of [[320,568],[390,844],[768,1024],[820,740],[1280,720],[1440,900]]){
    await page.setViewportSize({width,height})
    await go(page,0)
    await expect(page.locator('.voyage')).toHaveAttribute('data-run','true')
    for(const id of ['about','work','payments','vpn']){
      await jump(page,'#'+id)
      await expect(page.locator('.storybar [aria-current]')).toHaveAttribute('href','#'+id)
      const dims=await page.evaluate(id=>{
        const bounds=(name:string)=>document.querySelector(name)!.getBoundingClientRect()
        const paper=bounds('#'+id+' .mailArt')
        const copy=bounds('#'+id+' .storyText')
        return {gap:Math.max(paper.left-copy.right,copy.left-paper.right,copy.top-paper.bottom),
          overlap:bounds('.storybar').bottom-Math.min(copy.top,paper.top),
          width:document.body.scrollWidth}
      },id)
      expect(dims.gap,id+' at '+width).toBeGreaterThan(0)
      expect(dims.overlap,id+' at '+width).toBeLessThan(1)
      expect(dims.width).toBeLessThanOrEqual(width)
    }
  }
})
test('every print can be followed without a scroll trap',async({page})=>{
  await page.goto('/')
  await expect(page.locator('.voyage')).toHaveAttribute('data-run','true')
  for(let i=0;i<12;i++){
    const image=await page.locator('.print img').getAttribute('src')
    await go(page,1)
    await expect(page.locator('.storyRow:first-of-type .mailArt img')).toHaveAttribute('src',image!)
    await expect(page.locator('.storyRow:first-of-type .mailArt img')).toBeInViewport()
    await go(page,0)
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('.print img')).not.toHaveAttribute('src',image!)
  }
})
test('night lighting, the handwritten cue, persisted theme and dark page contrast',async({page})=>{
  await page.goto('/')
  await expect(page.locator('.operator canvas[data-ready]')).toBeVisible()
  await page.locator('.studio .theme').click()
  await expect(page.locator('.studio .theme')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.lamp')).toBeVisible()
  await page.locator('.sketch').click()
  await expect(page.locator('.voyage')).toHaveAttribute('data-phase','reading')
  await expect(page.locator('#about h2')).toBeInViewport()
  for(const url of ['/','/work/agents','/work/payments','/work/vpn']){
    await page.goto(url)
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    expect(result.violations.map(v=>[v.id,v.nodes[0].target])).toEqual([])
  }
  await page.locator('.topbar .theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme','light')
})
