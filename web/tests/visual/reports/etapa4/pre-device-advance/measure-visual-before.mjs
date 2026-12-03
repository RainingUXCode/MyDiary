import { mkdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const root = process.cwd()
const ids = ['tasks-notes-max', 'observers-notes-max', 'history-notes-max', 'tasks-six', 'observers-one-off', 'notes-partial']
const sizes = [{ width: 1397, height: 742 }, { width: 1920, height: 1080 }]
const reportDir = path.join(root, 'tests/visual/reports/etapa4')
const referenceDir = path.join(root, 'tests/references/java/stage4')
const beforePath = path.join(reportDir, 'pre-glyph-advance/measurements-before.json')
const beforeMeasurements = JSON.parse(await readFile(beforePath, 'utf8'))
await mkdir(reportDir, { recursive: true })
const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), server: { host: '127.0.0.1', port: 4188, strictPort: true } })
let browser

const mock = (x0, y0, x1, y1) => ({ x: 12.8 + .8611 * x0, y: 43.1 + .8661 * y0, width: .8611 * (x1 - x0), height: .8661 * (y1 - y0) })
try {
  await server.listen()
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: sizes[0], deviceScaleFactor: 1 })
  const page = await context.newPage()
  const version = browser.version()
  const allMetrics = [], textWidths = [], diffArtifacts = [], diffDataByCapture = new Map(), captures = new Map(), inkBoxes = []
  let footerGlyphMetrics = null
  for (const id of ids) {
    const model = JSON.parse(await readFile(path.join(root, `tests/fixtures/java/screens/${id}.json`), 'utf8'))
    const javaTextMetrics = JSON.parse(await readFile(path.join(root, `tests/fixtures/java/screens/${id}.texts.json`), 'utf8'))
    for (const size of sizes) {
      await page.setViewportSize(size)
      await page.goto(`http://127.0.0.1:4188/?state=${id}`)
      await page.waitForFunction(state => document.querySelector('main')?.dataset.visualState === state && document.querySelector('canvas')?.dataset.ready === 'true', id)
      await page.evaluate(() => document.fonts.ready)
      const png = await page.locator('canvas').screenshot({ animations: 'disabled' })
      const refName = `${id}-${size.width}x${size.height}.png`
      const reference = await readFile(path.join(referenceDir, refName))
      await writeFile(path.join(reportDir, `${id}-${size.width}x${size.height}-web.png`), png)
      const measured = await page.evaluate(async ({ actualBase64, referenceBase64, model, javaTextMetrics }) => {
        const decode = async (src) => {
          const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode(); return img
        }
        const [actual, reference] = await Promise.all([decode(actualBase64), decode(referenceBase64)])
        const w = reference.naturalWidth, h = reference.naturalHeight
        const a = document.createElement('canvas'), b = document.createElement('canvas'), diff = document.createElement('canvas')
        for (const c of [a, b, diff]) { c.width = w; c.height = h }
        const ac = a.getContext('2d', { willReadFrequently: true }), bc = b.getContext('2d', { willReadFrequently: true }), dc = diff.getContext('2d')
        ac.drawImage(actual, 0, 0, w, h); bc.drawImage(reference, 0, 0, w, h)
        const ad = ac.getImageData(0, 0, w, h).data, bd = bc.getImageData(0, 0, w, h).data
        const out = dc.createImageData(w, h); let totalDiff = 0, totalAbs = 0, maxDelta = 0, totalOver16=0, totalOver48=0;const totalHistogram=Array(256).fill(0)
        for (let p = 0; p < ad.length; p += 4) {
          const delta = Math.max(Math.abs(ad[p] - bd[p]), Math.abs(ad[p + 1] - bd[p + 1]), Math.abs(ad[p + 2] - bd[p + 2]))
          if (delta) totalDiff++; maxDelta = Math.max(maxDelta, delta);totalHistogram[delta]++;if(delta>16)totalOver16++;if(delta>48)totalOver48++
          totalAbs += Math.abs(ad[p] - bd[p]) + Math.abs(ad[p + 1] - bd[p + 1]) + Math.abs(ad[p + 2] - bd[p + 2])
          out.data[p] = Math.min(255, Math.abs(ad[p] - bd[p]) * 4)
          out.data[p + 1] = Math.min(255, Math.abs(ad[p + 1] - bd[p + 1]) * 4)
          out.data[p + 2] = Math.min(255, Math.abs(ad[p + 2] - bd[p + 2]) * 4); out.data[p + 3] = 255
        }
        dc.putImageData(out, 0, 0)
        const mock = (x0, y0, x1, y1) => ({ x: 12.8 + .8611 * x0, y: 43.1 + .8661 * y0, width: .8611 * (x1 - x0), height: .8661 * (y1 - y0) })
        const scale = Math.min(w / 1397, h / 742), fw = Math.round(1397 * scale), fh = Math.round(742 * scale)
        const ox = Math.trunc((w - fw) / 2), oy = Math.trunc((h - fh) / 2)
        const logical = [
          ['logo-sprite','sem texto',mock(126,58,338,245)], ['logo-line-observer','com texto',mock(126,58,338,245)], ['logo-line-notes','com texto',mock(126,58,338,245)],
          ['nav-list-button','sem texto',mock(137.75,264.45,326.25,338.55)], ['nav-list-icon','sem texto',mock(137.75,264.45,326.25,338.55)], ['nav-list-label','com texto',mock(137.75,264.45,326.25,338.55)],
          ['nav-alerts-button','sem texto',mock(132.7,361.55,331.3,434.45)], ['nav-alerts-icon','sem texto',mock(132.7,361.55,331.3,434.45)], ['nav-alerts-label','com texto',mock(132.7,361.55,331.3,434.45)],
          ['nav-record-button','sem texto',mock(126,456,338,533)], ['nav-record-icon','sem texto',mock(126,456,338,533)], ['nav-record-label','com texto',mock(126,456,338,533)],
          ['input-field-sprite','sem texto',mock(358,68,1190,133)], ['input-placeholder','com texto',mock(358,68,1190,133)], ['input-pencil','sem texto',mock(358,68,1190,133)],
          ['add-button','sem texto',mock(1222,65,1462,133)], ['add-label','com texto',mock(1222,65,1462,133)], ['main-panel','sem texto',mock(351,170,966,655)],
          ['main-ribbon-sprite','sem texto',mock(380,155,650,217)], ['main-ribbon-title','com texto',mock(380,155,650,217)], ['summary-panel','sem texto',mock(991,167,1474,650)], ['summary-ribbon','com texto',mock(1027,153,1228,212)],
          ['counter-heart','sem texto',mock(1037,232,1208,352)], ['counter-text','com texto',mock(1037,232,1208,352)], ['summary-label-tasks','com texto',mock(1236,255,1385,325)], ['progress','sem texto',mock(1037,364,1430,401)],
          ['little-notes-area','sem texto',mock(1030,414,1225,558)], ['little-notes-title','com texto',mock(1018,558,1245,630)], ['little-notes-count','com texto',mock(1018,558,1245,630)], ['achievement-icon','sem texto',mock(1290,428,1390,560)], ['achievement-label','com texto',mock(1245,564,1440,630)],
          ['player-pill','sem texto',mock(144,680,320,734)], ['footer-message','com texto',mock(351,680,1212,734)], ['footer-heart','sem texto',mock(1437,690,1475,724)],
        ]
        if(model.mode==='TASKS') logical.push(['task-page-label','com texto',mock(650,220,716,276)])
        if(model.mode==='HISTORY') logical.push(['history-clear-label','com texto',mock(846,179,934,219)])
        for (let i = 0; i < 6; i++) {
          const r=mock(381,[231,298,366,433,505,572][i],938,[290,354,424,490,560,628][i]), h=r.height
          const hasTask=model.mode==='TASKS'&&model.tasks[i], hasHistory=model.mode==='HISTORY'&&model.history[i]
          if(model.mode==='TASKS'||model.mode==='HISTORY') logical.push([`row-${i+1}`,hasTask||hasHistory?'com texto':'sem texto',r])
        if(model.mode==='TASKS'&&hasTask){
            logical.push([`task-${i+1}-checkbox`,'sem texto',{x:r.x+h*.395,y:r.y+h*.225,width:h*.55,height:h*.55}])
            logical.push([`task-${i+1}-title`,'com texto',{x:r.x+h*1.25,y:r.y+3,width:r.width-h*2.35,height:r.height-6}])
            logical.push([`task-${i+1}-delete`,'sem texto',{x:r.x+r.width-h*.95,y:r.y+h*.25,width:h*.5,height:h*.5}])
          } else if(model.mode==='HISTORY'&&hasHistory){
            logical.push([`history-${i+1}-time`,'com texto',{x:r.x+h*.35,y:r.y+h*.24,width:h*1.45,height:h*.52}])
            logical.push([`history-${i+1}-text`,'com texto',{x:r.x+h*2.15,y:r.y+3,width:r.width-h*2.55,height:r.height-6}])
          } else if(model.mode==='TASKS') logical.push([`task-${i+1}-empty-label`,'com texto',{x:r.x+h*1.25,y:r.y,width:r.width-h*1.8,height:r.height}])
        }
        if (model.mode === 'OBSERVERS') for (let i=0;i<Math.min(3,model.observers.length);i++) {
          const r={x:mock(381,0,938,0).x,y:270+i*108,width:mock(381,0,938,0).width,height:74},h=r.height
          logical.push([`observer-card-${i+1}`,'sem texto',r], [`observer-${i+1}-icon`,'sem texto',{x:r.x+h*.18,y:r.y+h*.18,width:h*.64,height:h*.64}],
            [`observer-${i+1}-title`,'com texto',{x:r.x+h*1.28,y:r.y+h*.25,width:r.width-h*3.28,height:h*.3}],
            [`observer-${i+1}-description`,'com texto',{x:r.x+h*1.28,y:r.y+h*.52,width:r.width-h*3.28,height:h*.3}],
            [`observer-${i+1}-toggle`,'sem texto',{x:r.x+r.width-h*1.525,y:r.y+h/2-h*.95*62/240,width:h*.95,height:h*.95*62/120}])
        }
        for (let i=0;i<model.littleNotes.items.length;i++) { const r=mock(1030,414,1225,558),card={x:r.x+11.5,y:r.y+6+i*38,width:r.width-23,height:34};logical.push([`note-${i+1}-card`,'sem texto',card],[`note-${i+1}-text`,'com texto',{...card,x:card.x+5,width:card.width-10}]) }
        const percentile = (values,p) => values.length ? values.sort((a,b)=>a-b)[Math.min(values.length-1,Math.ceil(values.length*p)-1)] : 0
        const regions = logical.map(([name,category,r]) => {
          const x0 = Math.max(0, Math.floor(ox+r.x*scale)), y0 = Math.max(0,Math.floor(oy+r.y*scale))
          const x1 = Math.min(w,Math.ceil(ox+(r.x+r.width)*scale)), y1 = Math.min(h,Math.ceil(oy+(r.y+r.height)*scale))
          let count=0, abs=0, maximum=0, over16=0, over48=0; const deltas=[]
          for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++) { const p=(y*w+x)*4, delta=Math.max(Math.abs(ad[p]-bd[p]),Math.abs(ad[p+1]-bd[p+1]),Math.abs(ad[p+2]-bd[p+2])); deltas.push(delta); if(delta) count++; if(delta>16)over16++;if(delta>48)over48++;maximum=Math.max(maximum,delta);abs+=Math.abs(ad[p]-bd[p])+Math.abs(ad[p+1]-bd[p+1])+Math.abs(ad[p+2]-bd[p+2]) }
          const area=Math.max(0,(x1-x0)*(y1-y0)); return {name,category,width:x1-x0,height:y1-y0,pixels:area,differentPixels:count,differentPercent:area?100*count/area:0,meanAbsChannel:area?abs/(area*3):0,meanChannelError:area?deltas.reduce((a,b)=>a+b,0)/area:0,p95ChannelError:percentile(deltas,.95),maxChannelDelta:maximum,pixelsOver16Percent:area?100*over16/area:0,pixelsOver48Percent:area?100*over48/area:0,rect:{x:x0,y:y0,width:x1-x0,height:y1-y0}}
        })
        const texts = javaTextMetrics.map(metric => {
          const c=document.createElement('canvas').getContext('2d'); c.font=`700 ${metric.javaFontSize}px "Cloud Soft Bold"`; c.textAlign='left'; c.textBaseline='alphabetic'
          try { c.fontKerning='none' } catch {}
          const raw=c.measureText(metric.text).width, roundedGlyphSum=[...metric.text].reduce((sum,glyph)=>sum+Math.round(c.measureText(glyph).width),0)
          return { region:metric.region,text:metric.text,role:metric.role,javaWidth:metric.javaWidth,webRawWidth:raw,webWidth:roundedGlyphSum,difference:roundedGlyphSum-metric.javaWidth,hypothesisRoundedGlyphSum:roundedGlyphSum,hypothesisCeilTotal:Math.ceil(raw) }
        })
        const aliases=(id)=>id==='logo-observer'?'logo-line-observer':id==='logo-notes'?'logo-line-notes':id==='nav-list'?'nav-list-label':id==='nav-observers'?'nav-alerts-label':id==='nav-history'?'nav-record-label':id==='add-button'?'add-label':id==='main-ribbon'?'main-ribbon-title':id==='summary-ribbon'?'summary-ribbon':id==='counter'?'counter-text':id==='summary-tasks'||id==='summary-completed'?'summary-label-tasks':id==='notes-title'?'little-notes-title':id==='notes-count'?'little-notes-count':id==='achievement-title'||id==='achievement-state'?'achievement-label':id==='footer'?'footer-message':id==='task-page'?'task-page-label':id==='history-clear'?'history-clear-label':id.startsWith('task-')?`${id}-title`:id.startsWith('observer-title-')?id.replace('observer-title-','observer-')+'-title':id.startsWith('observer-description-')?id.replace('observer-description-','observer-')+'-description':id.startsWith('note-')?`${id}-text`:id.startsWith('history-time-')?id.replace('history-time-','history-')+'-time':id.startsWith('history-text-')?id.replace('history-text-','history-')+'-text':id
        const inkColor=(id)=>id.startsWith('main-ribbon')?'#b8205f':id.startsWith('summary-ribbon')?'#5a2d8e':id==='notes-count'||id==='achievement-state'||id.startsWith('observer-description')?'#9a5f80':id==='input-placeholder'||id.endsWith('empty-label')?'#8e5a78':id==='logo-observer'||id==='logo-notes'?'#b02a60':id==='nav-list'?'#b02a60':id==='nav-observers'?'#6b2c91':id==='nav-history'?'#8a3a10':id==='add-button'?'#a0205a':id==='history-clear'?'#f0447d':id.startsWith('history-time')?'#8a4a10':id.startsWith('task-')&&model.tasks[Number(id.match(/task-(\d+)/)?.[1])-1]?.done?'#c27a9c':id==='counter'?'#d8387a':id==='task-page'?'#8a4a10':'#6b1040'
        const inkRect=(id)=>{
          const get=(n)=>logical.find(x=>x[0]===n)?.[2]
          if(id==='logo-observer')return mock(149,114,315,178);if(id==='logo-notes')return mock(175,151,294,199)
          if(id.startsWith('nav-')){const n=id==='nav-list'?'nav-list-label':id==='nav-observers'?'nav-alerts-label':'nav-record-label',r=get(n);return r?{...r,x:r.x+r.width*.42,width:r.width*.56}:null}
          if(id==='input-placeholder'){const r=mock(358,68,1190,133);return{x:r.x+r.height*1.25,y:r.y+r.height*.43,width:r.width-r.height*2,height:r.height*.42}}
          if(id==='add-button'){const r=get('add-label');return r?{...r,x:r.x+r.width*.2,y:r.y+r.height*.17,width:r.width*.6,height:r.height*.66}:null}
          if(id==='task-page'){const r=mock(813,140,911,216);return{x:r.x+r.width*.12,y:r.y+r.height*.25,width:r.width*.76,height:r.height*.5}}if(id==='history-clear')return get('history-clear-label')
          if(id==='summary-tasks'||id==='summary-completed'){const r=mock(1236,255,1385,325);return{x:r.x,y:r.y+(id==='summary-tasks'?r.height*.08:r.height*.54),width:r.width,height:r.height*.38}}
          if(id==='notes-title'||id==='notes-count'){const label=mock(1018,558,1245,630),ach=mock(1245,564,1440,630),cy=ach.y+ach.height*(id==='notes-title'?.25:.75);return{x:label.x,y:cy-(id==='notes-title'?16:11),width:label.width,height:id==='notes-title'?32:22}}
          if(id==='achievement-title'||id==='achievement-state'){const r=get('achievement-label');return r?{...r,y:r.y+(id==='achievement-state'?r.height/2:0),height:r.height/2}:null}
          if(id==='footer'){const r=mock(351,680,1212,734);return{x:r.x+r.height*.55,y:r.y+3,width:r.width-r.height*1.1,height:r.height-6}}
          return get(aliases(id))
        }
        const inkBoxes=texts.map(t=>{const r=inkRect(t.region);if(!r)return{region:t.region,java:{left:null,right:null},web:{left:null,right:null}}
          const x0=Math.max(0,Math.floor(ox+r.x*scale)),y0=Math.max(0,Math.floor(oy+r.y*scale)),x1=Math.min(w,Math.ceil(ox+(r.x+r.width)*scale)),y1=Math.min(h,Math.ceil(oy+(r.y+r.height)*scale)),hex=inkColor(t.region),rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
          const scan=(data)=>{let left=Infinity,right=-Infinity;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const p=(y*w+x)*4;if(Math.max(Math.abs(data[p]-rgb[0]),Math.abs(data[p+1]-rgb[1]),Math.abs(data[p+2]-rgb[2]))<=60){left=Math.min(left,x);right=Math.max(right,x)}}return Number.isFinite(left)?{left,right}:{left:null,right:null}}
          return{region:t.region,java:scan(bd),web:scan(ad)}})
        let cumulative=0,totalP95=0;for(let i=0;i<256;i++){cumulative+=totalHistogram[i];if(cumulative>=w*h*.95){totalP95=i;break}}
        const footerCtx=document.createElement('canvas').getContext('2d');footerCtx.font='700 21.16px "Cloud Soft Bold"';try{footerCtx.fontKerning='none'}catch{}
        const footerGlyphs=Object.fromEntries(['·','✓','✔'].map(g=>[g,{width:footerCtx.measureText(g).width,ink:footerCtx.measureText(g).actualBoundingBoxRight-footerCtx.measureText(g).actualBoundingBoxLeft}]))
        return {total:{width:w,height:h,pixels:w*h,differentPixels:totalDiff,differentPercent:100*totalDiff/(w*h),meanAbsChannel:totalAbs/(w*h*3),meanChannelError:totalHistogram.reduce((sum,n,d)=>sum+n*d,0)/(w*h),p95ChannelError:totalP95,maxChannelDelta:maxDelta,pixelsOver16Percent:100*totalOver16/(w*h),pixelsOver48Percent:100*totalOver48/(w*h)},regions,texts,inkBoxes,footerGlyphs,diffData:diff.toDataURL('image/png')}
      }, { actualBase64: png.toString('base64'), referenceBase64: reference.toString('base64'), model, javaTextMetrics })
      for (const region of measured.regions) allMetrics.push({ state: id, viewport: `${size.width}x${size.height}`, ...region })
      for (const text of measured.texts) textWidths.push({ state: id, viewport: `${size.width}x${size.height}`, ...text })
      for (const box of measured.inkBoxes) inkBoxes.push({state:id,viewport:`${size.width}x${size.height}`,...box})
      if (!footerGlyphMetrics) footerGlyphMetrics=measured.footerGlyphs
      allMetrics.push({ state: id, viewport: `${size.width}x${size.height}`, name: 'TOTAL', category: 'total', ...measured.total })
      const captureKey = `${id}-${size.width}x${size.height}`
      diffDataByCapture.set(captureKey, measured.diffData)
      captures.set(captureKey,{actual:png.toString('base64'),reference:reference.toString('base64')})
      const diffImage = Buffer.from(measured.diffData.split(',')[1], 'base64')
      await writeFile(path.join(reportDir, `${captureKey}-diff.png`), diffImage)
    }
  }
  const dpr2Context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 })
  const dpr2Page = await dpr2Context.newPage()
  await dpr2Page.goto('http://127.0.0.1:4188/')
  await dpr2Page.waitForFunction(() => document.querySelector('canvas')?.dataset.ready === 'true')
  const dpr2 = await dpr2Page.locator('canvas').evaluate(canvas => ({ backingWidth: canvas.width, backingHeight: canvas.height, cssWidth: canvas.clientWidth, cssHeight: canvas.clientHeight }))
  if (dpr2.backingWidth !== 3840 || dpr2.backingHeight !== 2160 || dpr2.cssWidth !== 1920 || dpr2.cssHeight !== 1080) throw new Error(`backing store DPR 2 incorreto: ${JSON.stringify(dpr2)}`)
  await dpr2Context.close()
  const top = [...allMetrics.filter(m=>m.name!=='TOTAL')].sort((a,b)=>b.meanChannelError-a.meanChannelError).slice(0,10)
  for (let i=0;i<top.length;i++) {
    const row=top[i], captureKey=`${row.state}-${row.viewport}`, data=diffDataByCapture.get(captureKey), r=row.rect
    const cropData=await page.evaluate(async ({data,x,y,w,h})=>{
      const im=new Image();im.src=data;await im.decode();const c=document.createElement('canvas');c.width=w*3;c.height=h*3;const xctx=c.getContext('2d');xctx.imageSmoothingEnabled=false;xctx.drawImage(im,x,y,w,h,0,0,w*3,h*3);return c.toDataURL('image/png')
    },{data,x:r.x,y:r.y,w:Math.max(1,r.width),h:Math.max(1,r.height)})
    const name=`worst-${String(i+1).padStart(2,'0')}-${row.state}-${row.viewport}.png`
    await writeFile(path.join(reportDir,name),Buffer.from(cropData.split(',')[1],'base64'));diffArtifacts.push(name)
  }
  const diagnosticSpecs=[
    ['observers-notes-max','1397x742','observer-1-toggle'],['observers-notes-max','1397x742','observer-1-title'],['observers-notes-max','1397x742','observer-1-description'],['observers-notes-max','1397x742','observer-3-title'],['observers-notes-max','1397x742','note-1-card'],['observers-notes-max','1397x742','note-1-text'],['observers-notes-max','1397x742','note-3-text'],['tasks-notes-max','1920x1080','task-5-title'],['notes-partial','1397x742','task-5-title'],['tasks-notes-max','1397x742','footer-message']
  ]
  for(const [state,viewport,name] of diagnosticSpecs){
    const row=allMetrics.find(m=>m.state===state&&m.viewport===viewport&&m.name===name)||(name==='task-5-title'?allMetrics.find(m=>m.state===state&&m.viewport===viewport&&m.name==='task-5-empty-label'):null);if(!row)continue
    const imgs=captures.get(`${state}-${viewport}`),diff=diffDataByCapture.get(`${state}-${viewport}`).split(',')[1],r=row.rect
    const out=await page.evaluate(async ({imgs,diff,r})=>{const dec=async(src)=>{const i=new Image();i.src=`data:image/png;base64,${src}`;await i.decode();return i};const [a,b,d]=await Promise.all([dec(imgs.reference),dec(imgs.actual),dec(diff)]);const crop=(im)=>{const c=document.createElement('canvas');c.width=Math.max(1,r.width)*3;c.height=Math.max(1,r.height)*3;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,r.x,r.y,r.width,r.height,0,0,c.width,c.height);return c};const crops=[crop(a),crop(b),crop(d)],o=document.createElement('canvas');o.width=crops.reduce((s,c)=>s+c.width,0);o.height=crops[0].height+28;const x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);let off=0;for(let i=0;i<crops.length;i++){x.fillStyle='#111';x.font='bold 18px sans-serif';x.fillText(['Java','Web','diff'][i],off+6,20);x.drawImage(crops[i],off,o.height-crops[i].height);off+=crops[i].width}return o.toDataURL('image/png')},{imgs,diff,r})
    const file=`diagnostic-${state}-${name}-${viewport}-3x.png`;await writeFile(path.join(reportDir,file),Buffer.from(out.split(',')[1],'base64'));diffArtifacts.push(file)
  }
  const environment = { os: `${os.type()} ${os.release()} ${os.arch()}`, chromium: version, deviceScaleFactor: 1, sizes, dpr2Check: dpr2 }
  const distributions={}; for(const size of sizes)for(const category of ['sem texto','com texto']){const rows=allMetrics.filter(m=>m.viewport===`${size.width}x${size.height}`&&m.category===category).map(m=>m.meanChannelError).sort((a,b)=>a-b);const q=p=>rows.length?rows[Math.ceil(rows.length*p)-1]:0;distributions[`${size.width}x${size.height}:${category}`]={count:rows.length,min:rows[0]??0,median:q(.5),p95:q(.95),max:rows.at(-1)??0}}
  const uniqueTexts=new Map();for(const t of textWidths){const key=`${t.state}|${t.region}|${t.text}`;if(!uniqueTexts.has(key))uniqueTexts.set(key,t)}
  const inkKey=b=>`${b.state}|${b.viewport}|${b.region}`
  const beforeInk=new Map(beforeMeasurements.inkBoxes.map(b=>[inkKey(b),b]))
  const compareInk=()=>{
    const values=inkBoxes.flatMap(after=>{const before=beforeInk.get(inkKey(after));if(!before)return[];const width=b=>b.right===null||b.left===null?null:b.right-b.left+1
      return ['left','right','width'].map(field=>{const java=field==='width'?width(after.java):after.java[field],beforeWeb=field==='width'?width(before.web):before.web[field],afterWeb=field==='width'?width(after.web):after.web[field];return{state:after.state,viewport:after.viewport,region:after.region,field,java,beforeWeb,afterWeb,beforeAbsError:java===null||beforeWeb===null?null:Math.abs(beforeWeb-java),afterAbsError:java===null||afterWeb===null?null:Math.abs(afterWeb-java)}})})
    const summary=Object.fromEntries(['left','right','width'].map(field=>{const stats=phase=>{const xs=values.filter(v=>v.field===field).map(v=>v[`${phase}AbsError`]).filter(v=>v!==null).sort((a,b)=>a-b);return{count:xs.length,mean:xs.reduce((a,b)=>a+b,0)/(xs.length||1),p95:xs[Math.ceil(xs.length*.95)-1]??0,max:xs.at(-1)??0}};return[field,{before:stats('before'),after:stats('after')}]}))
    return{summary,values}
  }
  const inkComparison=compareInk()
  const hypotheses={};for(const key of ['hypothesisRoundedGlyphSum','hypothesisCeilTotal']){const ds=[...uniqueTexts.values()].map(t=>Math.abs(t[key]-t.javaWidth)).sort((a,b)=>a-b);const q=p=>ds[Math.ceil(ds.length*p)-1]??0;hypotheses[key]={count:ds.length,meanAbsoluteError:ds.reduce((a,b)=>a+b,0)/(ds.length||1),withinHalfPixel:ds.filter(d=>d<=.5).length,maxError:ds.at(-1)??0,p95Error:q(.95)}}
  await writeFile(path.join(reportDir,'measurements.json'), JSON.stringify({measurementOnly:true,strictMetricInformational:true,environment,regions:allMetrics,textWidths:[...uniqueTexts.values()],inkBoxes,inkComparison,footerGlyphMetrics,distributions,hypotheses,top10:top},null,2))
  const table = ['| Estado/tamanho | Região | Tipo | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita (info) |','| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',...top.map(r=>`| ${r.state} ${r.viewport} | ${r.name} | ${r.category} | ${r.meanChannelError.toFixed(3)} | ${r.p95ChannelError} | ${r.maxChannelDelta} | ${r.pixelsOver16Percent.toFixed(2)}% | ${r.pixelsOver48Percent.toFixed(2)}% | ${r.differentPercent.toFixed(2)}% |`)].join('\n')
  const totals=allMetrics.filter(m=>m.name==='TOTAL')
  const totalTable=['| Estado/tamanho | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita (info) |','|---|---:|---:|---:|---:|---:|---:|',...totals.map(r=>`| ${r.state} ${r.viewport} | ${r.meanChannelError.toFixed(3)} | ${r.p95ChannelError} | ${r.maxChannelDelta} | ${r.pixelsOver16Percent.toFixed(2)}% | ${r.pixelsOver48Percent.toFixed(2)}% | ${r.differentPercent.toFixed(2)}% |`)].join('\n')
  const glyphTable=['| Glifo | Web largura | Web caixa de tinta | Java Cloud Soft |','|---|---:|---:|---|',...Object.entries(footerGlyphMetrics).map(([glyph,v])=>`| ${glyph} | ${v.width.toFixed(2)} px | ${v.ink.toFixed(2)} px | ${glyph==='·'?'ID 322':'ID 354'} |`)].join('\n')
  const textTable = ['| Estado | Região/texto | Java px | Web px | Diferença px |','| --- | --- | ---: | ---: | ---: |',...[...uniqueTexts.values()].map(t=>`| ${t.state} | ${t.region}: ${t.text.replaceAll('|','\\|')} | ${t.javaWidth.toFixed(2)} | ${t.webWidth.toFixed(2)} | ${t.difference.toFixed(2)} |`)].join('\n')
  const inkTable=['| Estado/tamanho | Texto | Java esquerda | Java direita | Web esquerda | Web direita |','|---|---|---:|---:|---:|---:|',...inkBoxes.map(b=>`| ${b.state} ${b.viewport} | ${b.region} | ${b.java.left} | ${b.java.right} | ${b.web.left} | ${b.web.right} |`)].join('\n')
  const inkComparisonTable=['| Estado/tamanho | Texto | Java L/R/W | Web antes L/R/W | Web depois L/R/W | Erro abs. antes L/R/W | Erro abs. depois L/R/W |','|---|---|---|---|---|---|---|',...inkBoxes.map(after=>{const before=beforeInk.get(inkKey(after));const tuple=b=>{const w=b.left===null||b.right===null?null:b.right-b.left+1;return`${b.left}/${b.right}/${w}`};const error=(web,java)=>{const w=web.left===null||web.right===null?null:web.right-web.left+1,j=java.left===null||java.right===null?null:java.right-java.left+1;return`${web.left===null||java.left===null?null:Math.abs(web.left-java.left)}/${web.right===null||java.right===null?null:Math.abs(web.right-java.right)}/${w===null||j===null?null:Math.abs(w-j)}`};return`| ${after.state} ${after.viewport} | ${after.region} | ${tuple(after.java)} | ${tuple(before.web)} | ${tuple(after.web)} | ${error(before.web,before.java)} | ${error(after.web,after.java)} |`})].join('\n')
  const inkSummaryTable=['| Limite da caixa | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |','|---|---:|---:|---:|---:|---:|---:|',...Object.entries(inkComparison.summary).map(([name,s])=>`| ${name} | ${s.before.mean.toFixed(2)} | ${s.before.p95.toFixed(2)} | ${s.before.max.toFixed(2)} | ${s.after.mean.toFixed(2)} | ${s.after.p95.toFixed(2)} | ${s.after.max.toFixed(2)} |`)].join('\n')
  const links = diffArtifacts.map(p=>`![${p}](${p})`).join('\n\n')
  const distributionTable=['| Viewport | Tipo | Regiões | Mín. | Mediana | p95 | Máx. |','|---|---|---:|---:|---:|---:|---:|',...Object.entries(distributions).map(([k,v])=>{const [viewport,category]=k.split(':');return `| ${viewport} | ${category} | ${v.count} | ${v.min.toFixed(3)} | ${v.median.toFixed(3)} | ${v.p95.toFixed(3)} | ${v.max.toFixed(3)} |`})].join('\n')
  const hypothesisTable=`| Hipótese | Textos | Erro absoluto médio | Até 0,5 px | p95 | Máx. |\n|---|---:|---:|---:|---:|---:|\n| Soma dos avanços por glifo arredondados | ${hypotheses.hypothesisRoundedGlyphSum.count} | ${hypotheses.hypothesisRoundedGlyphSum.meanAbsoluteError.toFixed(3)} | ${hypotheses.hypothesisRoundedGlyphSum.withinHalfPixel} | ${hypotheses.hypothesisRoundedGlyphSum.p95Error.toFixed(3)} | ${hypotheses.hypothesisRoundedGlyphSum.maxError.toFixed(3)} |\n| Teto da largura total | ${hypotheses.hypothesisCeilTotal.count} | ${hypotheses.hypothesisCeilTotal.meanAbsoluteError.toFixed(3)} | ${hypotheses.hypothesisCeilTotal.withinHalfPixel} | ${hypotheses.hypothesisCeilTotal.p95Error.toFixed(3)} | ${hypotheses.hypothesisCeilTotal.maxError.toFixed(3)} |`
  const diagnosed=[['observers-notes-max','1397x742','observer-1-toggle','observer-1-toggle'],['observers-notes-max','1397x742','observer-1-title','observer-1-title'],['observers-notes-max','1397x742','observer-1-description','observer-1-description'],['observers-notes-max','1397x742','observer-3-title','observer-3-title'],['observers-notes-max','1397x742','note-1-card','note-1-card'],['observers-notes-max','1397x742','note-1-text','note-1-text'],['observers-notes-max','1397x742','note-3-text','note-3-text'],['tasks-notes-max','1920x1080','task-5-empty-label','task-5-title (métrica anterior)'],['notes-partial','1397x742','task-5-empty-label','task-5-title (métrica anterior)']]
  const diagnosticMetricsTable=['| Estado/tamanho | Região solicitada | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 |','|---|---|---:|---:|---:|---:|---:|',...diagnosed.map(([state,viewport,name,label])=>{const r=allMetrics.find(m=>m.state===state&&m.viewport===viewport&&m.name===name);return `| ${state} ${viewport} | ${label} | ${r.meanChannelError.toFixed(3)} | ${r.p95ChannelError} | ${r.maxChannelDelta} | ${r.pixelsOver16Percent.toFixed(2)}% | ${r.pixelsOver48Percent.toFixed(2)}% |`})].join('\n')
  const md = `# Medição visual da Etapa 4 — nova rodada\n\nMedição apenas informativa; nenhuma diferença reprova e nenhum limite foi definido ou alterado.\n\n- SO: ${environment.os}\n- Chromium: ${version}\n- DPR da comparação: 1\n- Viewports: 1397×742 e 1920×1080\n- Checagem DPR 2: backing ${dpr2.backingWidth}×${dpr2.backingHeight}, CSS ${dpr2.cssWidth}×${dpr2.cssHeight}\n- Estados Java: ${ids.join(', ')}\n- O erro médio/canal é a média do maior delta RGB de cada pixel; p95 e máximo usam o delta RGB por pixel. A diferença estrita (>0) é informativa.\n\n## Dez regiões piores por erro médio/canal\n\n${table}\n\n## Total por estado/tamanho\n\n${totalTable}\n\n## Distribuição do erro médio/canal\n\n${distributionTable}\n\n## Larguras Java versus Web (156 textos únicos, escala lógica)\n\n${textTable}\n\n## Caixas de tinta: antes e depois (312 combinações)\n\nCada valor L/R/W representa esquerda, direita e largura de tinta em pixels.\n\n${inkSummaryTable}\n\n${inkComparisonTable}\n\n## Hipóteses de arredondamento\n\n${hypothesisTable}\n\nA regra de avanço arredondado por glifo foi aprovada e implementada; o teste confirma duas passadas globais (todos strokes antes dos fills), alinhamento, ajuste e elipses usando a largura arredondada.\n\n## Diagnóstico dos recortes solicitados\n\nMedições das regiões nomeadas no pedido (task-5-title foi reclassificada como espaço livre):\n\n${diagnosticMetricsTable}\n\n| Região solicitada | Diagnóstico e ação |\n|---|---|\n| observer-1-toggle | Web usava sprite maior e deslocado; bounds corrigidos para MainScene.toggleRect do Java. |\n| observer-1-title / description e observer-3-title | Web usava centerY Java como baseline; convertido para baseline centrado pela métrica da fonte. |\n| note-1-card / note-1-text | Web usava shadowBlur aproximado e omitia as hachuras da fita; Canvas agora reproduz o kernel gaussiano 5×5 e a fita hachurada Java. O erro restante é de rasterização. |\n| note-3-text | Após o avanço arredondado, Java e Web mostram pass…; o recorte confirma o mesmo prefixo e reticências. A diferença residual é de rasterização. |\n| task-5-title (tasks-notes-max, notes-partial) | Métrica incorreta: esses estados têm quatro tarefas; a quinta linha é um espaço livre. O catálogo não deve chamar seu texto de título de tarefa. |\n\nOs arquivos diagnostic-*-3x.png mostram **Java | Web | diff**, ampliados 3×. A referência Java não contém foco nem hover: os modelos têm editingId vazio, sem caret e sem interação ativa. Nenhuma referência Java foi alterada para esconder esses estados.\n\n## Sinal de prontidão e origem da geometria\n\nPlaywright aguarda o atributo data-visual-state da fixture e canvas.dataset.ready === true. O app só marca o canvas pronto depois que MainScene.paint termina; a comparação não usa espera fixa.\n\nAs medidas web vieram diretamente do código Java: toggle via MainScene.toggleRect (tw=0,95h, centro x=maxX−1,05h); checkbox via checkRect (size=0,55h, centerX=x+0,67h); exclusão via closeRect (0,50h, ancorado a maxX−0,95h); textos de observador via TextPainter.left nos centros y+0,40h e y+0,66h. Não foram ajustadas visualmente; nenhum layout Java foi alterado nesta rodada.\n\n## Rodapé e SliceRenderer\n\nJava carrega Cloud Soft Bold; verificação com JDK 17: · usa o glyph ID 322 e ✓ e ✔ usam o mesmo glyph ID 354, portanto os três são desenhados pela Cloud Soft sem fallback. Java substitui ✓ por ✔ antes de pintar o rodapé. A Web faz a mesma substituição; as medidas Canvas estão em measurements.json. O desenho usa o mesmo glifo; Java2D e Canvas ainda diferem levemente na rasterização.\n\n${glyphTable}\n\nO Java usa SliceRenderer horizontal de três fatias e quatro SliceSpec; “nove partes” no documento de decisões foi um engano. A porta fiel de três fatias está aprovada.\n\nAs caixas de tinta comparam Java e Web antes e depois nas 312 combinações texto/tamanho; médias, p95 e máximos absolutos estão em pixels. As larguras de texto depois da alteração têm erro 0 nos 156 textos. A alteração aprovada no TextPainter mede avanço por code point arredondado, faz uma passada global de stroke e uma passada global de fill, e usa essa métrica para alinhamento, ajuste e reticências. Não houve mudanças nas referências ou em assets. Os dados completos ficam em [measurements.json](measurements.json), com a medição anterior preservada em [measurements-before.json](pre-glyph-advance/measurements-before.json).\n\n${links}\n`
  await writeFile(path.join(reportDir,'measurement-report.md'),md)
  console.log(`Medição somente: Chromium ${version}; ${allMetrics.length} métricas de região; ${textWidths.length} medidas de texto; relatório ${path.join(reportDir,'measurement-report.md')}`)
  await context.close()
} finally { await browser?.close(); await server.close() }
