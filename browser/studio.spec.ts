import {expect,test,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true})
test('category keys, repeated presses, reset, keyboard, sound and parallel demo',async ({page})=>{
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    const NativeAudio=window.AudioContext
    Object.defineProperty(window,'AudioContext',{value:class extends NativeAudio {
      constructor(){super();(window as any).observedAudio=this}
    }})
  })
  await page.goto('/')
  await expect(page.locator('.operator canvas[data-ready]')).toBeVisible()
  await expect(page.locator('.studio')).not.toContainText('Genie')
  await expect.poll(()=>page.evaluate(()=>!!(window as any).observedAudio)).toBe(false)
  await button(page,'Sound off').click()
  await expect(button(page,'Sound on')).toHaveAttribute('aria-pressed','true')
  expect(await page.evaluate(()=>(window as any).observedAudio.state)).toBe('running')
  await button(page,'Career').click()
  await expect(page.locator('.topics button')).toHaveText(['Foundry','Payments','VPN','Norton','Cyient'])
  await expect(page.locator('.caption')).toContainText('AI Foundry at Gen')
  await page.keyboard.press('1')
  await expect(page.locator('.caption')).toContainText('Payments & eCommerce')
  await page.keyboard.press('2')
  await expect(page.locator('.topics button')).toHaveText(['George Mason','GITAM','Research'])
  await page.keyboard.press('3')
  await expect(page.locator('.topics button')).toHaveText(['Home','Photography','My desk','TaleSauce'])
  await page.keyboard.press('Escape')
  await expect(page.locator('.topics')).toHaveCount(0)
  await button(page,'Meet the TaleSauce operator').click()
  await button(page,'Run all three').click()
  await expect(page.locator('.readouts a')).toHaveCount(3)
  await expect(button(page,'Run again')).toBeVisible({timeout:9500})
  await expect(page.locator('.readouts a')).toHaveText(['Agents','Payments','VPN'])
  await page.keyboard.press('Escape')
  await button(page,'Sound on').click()
  await expect(button(page,'Sound off')).toHaveAttribute('aria-pressed','false')
  expect(errors).toEqual([])
})
test('postcards, operator and downloads',async ({page})=>{
  await page.goto('/')
  await button(page,'Change postcard').click()
  await button(page,'Read the postcard “AI Foundry at Gen”').click()
  await expect(page.locator('.storybar [aria-current]')).toContainText('AI Foundry')
  await expect(page.locator('.storyRow[data-print="foundry"] .storyText')).toBeInViewport()
  await page.locator('.storyRow[data-print="foundry"] .mailArt').click()
  const modal=page.getByRole('dialog')
  await expect(modal).toBeVisible()
  await modal.getByRole('button',{name:'Next postcard'}).click()
  await expect(modal).toContainText('Payments & eCommerce')
  const print=page.waitForEvent('download')
  await modal.getByText('Save print').click()
  expect((await print).suggestedFilename()).toContain('Hyderabad')
  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
  await expect(page.locator('.storybar [aria-current]')).toContainText('AI Foundry')
  await page.locator('.homeLink').click()
  await expect(page.locator('.voyage')).toHaveAttribute('data-phase','home',{timeout:9000})
  await button(page,'Meet the TaleSauce operator').click()
  await expect(modal).toContainText('TaleSauce')
  await modal.getByText('See TaleSauce').click()
  await expect(modal).toBeHidden()
  await expect(page).toHaveURL(/#play$/)
  await page.locator('footer a[href="#top"]').click()
  await expect(page.locator('.voyage')).toHaveAttribute('data-phase','home',{timeout:9000})
  const pdf=page.waitForEvent('download')
  await page.locator('nav a[download]').click()
  expect((await pdf).suggestedFilename()).toBe('Charan_Bandi_Resume.pdf')
})
test('case studies explain real decisions, without the old simulations',async({page})=>{
  for(const [job,detail] of [['agents','saves the tool request'],['payments','Chase'],['vpn','IKEv2']]){
    await page.goto('/work/'+job)
    await expect(page.locator('figure li')).toHaveCount(3)
    await expect(page.locator('figure')).toContainText(detail)
    await expect(page.locator('figure button')).toHaveCount(0)
    await expect(page.locator('.articleText section')).not.toHaveCount(0)
  }
})
test('phone, touch and reduced motion',async ({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  await page.goto('/')
  await expect(page.locator('.operator canvas[data-ready]')).toBeVisible()
  for (const section of ['Career','School','About Me']){
    await button(page,section).tap()
    await expect(button(page,section)).toHaveAttribute('aria-pressed','true')
  }
  await button(page,'My desk').tap()
  await expect(page.locator('.intro')).toContainText('keyboard')
  await page.locator('.print').tap()
  await expect(page.getByRole('dialog')).toContainText('Coffee, keys and games')
  await button(page,'Close').tap()
  expect(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)).toBe(0)
  for(const url of ['/','/work/agents','/work/payments','/work/vpn']){
    await page.goto(url)
    for(const width of [320,390,768,820,1024,1366,1920]){
      await page.setViewportSize({width,height:width===1366?768:844})
      expect(await page.evaluate(()=>document.body.scrollWidth)).toBeLessThanOrEqual(width)
      if(url==='/'){
        const m = await page.evaluate(()=>{
          const box=(s:string)=>document.querySelector(s)!.getBoundingClientRect()
          return [box('nav').bottom,box('.print').top,box('.studio').bottom,box('.console').bottom]
        })
        expect(m[1], 'paper clears header at '+width).toBeGreaterThan(m[0]-10)
        expect(m[3],'status visible at '+width).toBeLessThanOrEqual(m[2]+1)
      }
    }
  }
  await page.close()
})
test('keyboard and no scripts', async ({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,javaScriptEnabled:false})
  await page.goto('/')
  await expect(page.getByRole('heading',{level:1})).toContainText('Charan')
  await expect(page.locator('.reading .storyText a[href^="/work/"]')).toHaveCount(3)
  await page.locator('.reading .storyText a[href^="/work/"]').nth(1).click()
  await expect(page.locator('h1')).toContainText('renewal')
  await page.close()
})
test('accessibility audit',async ({page})=>{
  const issues=[]
  for (const url of ['/','/work/agents','/work/payments','/work/vpn']){
    await page.goto(url)
    await page.emulateMedia({reducedMotion:'reduce'})
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    for (const issue of result.violations) issues.push([url,issue.id,issue.nodes.slice(0,2).map(node=>node.target)])
  }
  expect(issues).toEqual([])
})

test('all twelve stories are reachable, reversible and shareable',async ({page})=>{
  await page.goto('/');await page.waitForSelector('.operator canvas[data-ready]')
  await button(page,'Browse 12 postcards').click()
  const dialog=page.getByRole('dialog')
  await expect(dialog.locator('.photos button')).toHaveCount(12)
  await dialog.getByRole('button',{name:'Cyient'}).click()
  await expect(dialog).toContainText('Xamarin')
  await expect(page).toHaveURL(/#postcard\/cyient$/)
  await page.reload()
  await expect(dialog).toContainText('Xamarin')
  await dialog.getByText('My time at GITAM').click()
  await expect(dialog.locator('h2')).toHaveText('GITAM Hyderabad')
  const pages=new Set<string>()
  for(let i=0;i<12;i++){
    const src=await dialog.locator('.art img').getAttribute('src')
    pages.add(src!)
    await expect.poll(()=>dialog.locator('.art img').evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBe(/(foundry|agents|research)\.webp$/.test(src!)?1344:1120)
    await page.keyboard.press('ArrowRight')
    await expect(dialog.locator('.art img')).not.toHaveAttribute('src',src!)
  }
  expect(pages.size).toBe(12)
  await page.keyboard.press('ArrowLeft')
  await expect(dialog).toContainText('George Mason')
  await dialog.getByText('All postcards').click()
  await dialog.getByRole('button',{name:'Research'}).click()
  await dialog.getByText('Find both papers').click()
  await expect(page).toHaveURL(/#research$/)
  await expect(dialog).toBeHidden()
})
test('the non-WebGL fallback uses the same portrait and controls',async ({page})=>{
  await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
  await page.goto('/')
  await expect(page.locator('.operator .still')).toBeVisible()
  await button(page,'School').click()
  await expect(page.locator('.caption')).toContainText('George Mason University')
  await page.locator('.caption').click()
  await expect(page.locator('.storybar [aria-current]')).toContainText('George Mason')
  await page.locator('.storyRow[data-print="fairfax"] .mailArt').click()
  await expect(page.getByRole('dialog')).toContainText('Fairfax')
})
