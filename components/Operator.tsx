'use client'
import { useEffect, useRef } from 'react'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { poseAt, type Action } from '@/lib/pose'

type Gesture = { action:Action; tick:number }
type Props = { motion:Gesture; reduced:boolean; visible:boolean }

// The reference is built on a square voxel grid. Leave the centre of the face
// flat so its two ink eyes and tiny smile still read at the smallest breakpoint.
function figure(){
  const root=new T.Group()
  const geometries=new Set<T.BufferGeometry>()
  const materials=new Set<T.Material>()
  const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.025})
  materials.add(enamel)

  // Bake stationary blocks together on each bone, keeping the head, lids and
  // individual arm joints independent without a draw call for every hair tile.
  const pieces=new Map<T.Group,T.BufferGeometry[]>()
  function joint(parent:T.Group,x=0,y=0,z=0){
    const part=new T.Group()
    part.position.set(x,y,z);parent.add(part)
    return part
  }
  function paint(parent:T.Group,shape:T.BufferGeometry,color:number,x:number,y:number,z:number,angle=0){
    const geo=shape.index?shape.toNonIndexed():shape
    if(geo!==shape)shape.dispose()
    geo.deleteAttribute('uv')
    const tone=new T.Color(color)
    const colors=new Float32Array(geo.getAttribute('position').count*3)
    for(let i=0;i<colors.length;i+=3)tone.toArray(colors,i)
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    geo.rotateZ(angle);geo.translate(x,y,z)
    if(!pieces.has(parent))pieces.set(parent,[])
    pieces.get(parent)!.push(geo)
  }
  function block(parent:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=.009,angle=0){
    const shape=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):new T.BoxGeometry(w,h,d)
    paint(parent,shape,c,x,y,z,angle)
  }

  const skin=0xffc887, palm=0xffbf7b, neck=0xdf975a
  const cobalt=0x003981, seam=0x031d45, lapel=0x004fa9, navy=0x031e43
  const white=0xfffcf2, stitch=0xe5e7e5, hair=0x261913
  const hips=joint(root,-.253,-1.125)
  hips.rotation.y=.19
  for(const side of [-1,1]){
    const leg=joint(hips,side*.222,0)
    leg.rotation.y=side*.06
    block(leg,0x61432e,0,-.191,0,.422,.442,.46,.014)
    block(leg,0x3a2820,0,-.403,.06,.436,.165,.592,.022)
    block(leg,0x201b1d,0,-.483,.06,.443,.052,.605)
  }
  const body=joint(hips)
  // The open jacket sits over a warm-white crew neck, with stepped lapels
  // and the same small white CB monogram as the first studio illustration.
  block(body,cobalt,0,.533,-.048,1.023,1.1,.566,.018)
  block(body,white,0,.634,.256,.458,1.076,.12,.012)
  block(body,neck,0,1.216,0,.361,.268,.4,.016)
  block(body,stitch,0,1.055,.302,.363,.14,.07,.008)
  block(body,white,0,1.127,.337,.393,.102,.068)
  for(const s of [-1,1]){
    block(body,cobalt,s*.317,.506,.266,.402,1.137,.183,.014)
    block(body,navy,s*.125,.425,.347,.026,.917,.028,.004)
    block(body,cobalt,s*.332,1.061,.035,.374,.14,.561)
    block(body,lapel,s*.298,1.15,.141,.19,.188,.336)
    block(body,lapel,s*.241,1.08,.311,.142,.184,.142)
    block(body,seam,s*.196,.963,.344,.143,.136,.095)
    block(body,lapel,s*.182,.986,.355,.136,.122,.089)
    block(body,navy,s*.327,.532,.37,.278,.301,.024,.008)
    block(body,cobalt,s*.327,.531,.39,.254,.27,.022,.004)
    block(body,lapel,s*.327,.661,.4,.257,.04,.03,.005)
    block(body,seam,s*.319,.002,.362,.377,.024,.019,.003)
  }
  // The lettering is modelled so that it turns and catches the light with the shirt.
  const badge=joint(body,.33,.666,.427)
  block(badge,navy,0,0,-.014,.246,.222,.025,.018)
  const letters=['111101110','100001001','100001001','100001110','100001001','100001001','111101110']
  letters.forEach((row,j)=>[...row].forEach((v,i)=>{
    if(v==='1')block(badge,white,(i-4)*.024,(3-j)*.025,0,.0246,.0257,.012,.001)
  }))

  const head=joint(body,-.059,1.842,.01)
  block(head,skin,0,.004,.015,1.006,.995,.936,.024)
  for(const s of [-1,1]){
    block(head,skin,s*.569,-.226,.106,.251,.303,.197,.015)
    block(head,0xf4ad72,s*.685,-.209,.109,.034,.162,.11,.005)
  }
  // Flat rectangular eyes, low, soft brows, and a small closed smile. No
  // projecting nose, jaw piece, beard, or outline around the chin.
  const eyes:T.Group[]=[],brows:T.Group[]=[]
  for(const side of [-1,1]){
    const eye=joint(head,side*.22,-.014,.488)
    block(eye,0x090603,0,0,0,.118,.23,.018,.004)
    eyes.push(eye)
    const brow=joint(head,side*.229,.196,.489)
    block(brow,0x352016,0,0,0, .156,.063,.018,.004,-side*.067)
    brows.push(brow)
  }
  const smile=new T.Shape()
  smile.moveTo(-.129,.017)
  smile.quadraticCurveTo(0,-.027,.129,.017)
  smile.lineTo(.129,-.007)
  smile.quadraticCurveTo(0,-.066,-.129,-.007)
  smile.closePath()
  paint(head,new T.ExtrudeGeometry(smile,{depth:.009,bevelEnabled:false,curveSegments:7}),0x66331f,0,-.267,.488)

  // A stepped, side-swept hairline. The cutout over the right brow and the
  // longer temple on the left give the three-quarter view its silhouette.
  const espresso=[0x211712,0x271a15,0x302019,0x251a14,0x2d1e17]
  block(head,hair,0,.037,-.322,1.218,.933,.525,.016)
  block(head,hair,0,.475,-.079,1.309,.301,1.038,.013)
  for(const s of [-1,1]){
    block(head,espresso[3],s*.583,.081,-.169,.148,.675,.598)
    block(head,espresso[0],s*.515,.026,.281,.116,.259,.202)
    block(head,espresso[2],s*.584,.229,.232,.158,.294,.25)
  }
  type Row=[x:number,y:number,z:number,w:number,h:number,d:number]
  const locks:Row[]=[
    [-.472,.597,-.195,.389,.192,.656],[-.123,.622,-.235,.306,.211,.57],
    [.219,.617,-.119,.377,.222,.848],[.514,.52,-.042,.236,.206,.914],
    [-.334,.739,-.076,.339,.163,.738],[-.021,.74,-.058,.272,.168,.766],
    [.228,.726,-.045,.239,.168,.736],[-.126,.787,-.059,.568,.071,.561],
    [-.611,.43,.223,.236,.219,.548],[-.709,.27,.129,.158,.186,.746],
    [-.612,.134,.266,.192,.154,.432],[-.674,.166,-.254,.169,.246,.331],
    [-.66,.433,-.281,.148,.135,.28],[-.413,.48,.493,.299,.226,.213],
    [-.218,.588,.49,.267,.211,.287],[.017,.614,.493,.214,.219,.28],
    [.226,.581,.467,.239,.195,.267],[.444,.494,.415,.235,.211,.302],
    [.593,.387,.308,.157,.232,.436],[.662,.253,.207,.126,.167,.393],
    [-.58,.306,.442,.212,.178,.283],[-.409,.342,.519,.213,.188,.187],
    [-.254,.382,.533,.156,.173,.153],[-.091,.456,.529,.208,.102,.164],
    [.131,.514,.521,.193,.109,.147],[.362,.424,.512,.208,.147,.149],
    [.514,.285,.359,.158,.204,.223],[-.499,.177,.361,.124,.166,.195],
  ]
  locks.forEach(([x,y,z,w,h,d],i)=>block(head,espresso[(i*3+1)%5],x,y,z,w,h,d,.015))

  function arm(side:number){
    const upper=joint(body,side*.555,1.026,.001)
    block(upper,cobalt,0,-.116,0,.294,.487,.45,.015)
    block(upper,lapel,0,.087,.005,.289,.065,.445,.008)
    block(upper,0x004196,0,-.31,.009,.313,.216,.435)
    const elbow=joint(upper,0,side===1?-.47:-.388,.01)
    block(elbow,0x053e88,0,.014,.001,.284,.299,.381,.026)
    block(elbow,cobalt,0,-.189,.004,.324,.463,.439,.012)
    block(elbow,seam,0,-.356,0,.34,.105,.458)
    block(elbow,lapel,0,-.428,.004,.375,.163,.48,.012)
    const hand=joint(elbow,0,-.51,.021)
    if(side===1)hand.scale.setScalar(1.115)
    block(hand,palm,0,-.137,0,.35,.269,.224,.012)
    block(hand,palm,.191,-.151,.09,.104,.159,.152,.009,.168)
    const fingers:T.Group[]=[]
    for(let i=0;i<4;i++){
      const length=[.162,.208,.185,.138][i]
      const finger=joint(hand,side*(i-1.5)*.091,-.236,0)
      block(finger,palm,0,-length*.49,0,.086,length,.196,.01)
      fingers.push(finger)
    }
    return {upper,elbow,hand,fingers}
  }
  // A fixed brass handrail sits in front of the little platform, so its
  // perspective stays tied to the cabinet while the operator leans and waves.
  const brass=new T.MeshStandardMaterial({color:0xf3ae52,roughness:.202,metalness:.74})
  materials.add(brass)
  const rail=joint(root,-.394,-.936,.698)
  rail.rotation.z=-.057
  function fitting(geo:T.BufferGeometry,x:number,y:number,z:number,rotation=0){
    const part=new T.Mesh(geo,brass)
    part.position.set(x,y,z);part.rotation.z=rotation
    rail.add(part);geometries.add(geo)
  }
  fitting(new T.CylinderGeometry(.046,.046,1.758,16),0,0,0,Math.PI/2)
  for(const side of [-1,1]){
    const x=side*.858
    fitting(new T.CylinderGeometry(.046,.05,.604,16),x,-.31,0)
    fitting(new T.CylinderGeometry(.101,.117,.036,20),x,-.618,0)
    fitting(new T.CylinderGeometry(.063,.082,.073,16),x,-.573,0)
    fitting(new T.SphereGeometry(.087,16,12),x,0,0)
  }

  const left=arm(-1),right=arm(1)
  for(const [parent,blocks] of pieces){
    const geo=mergeGeometries(blocks)
    const mesh=new T.Mesh(geo,enamel)
    mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);geometries.add(geo)
    blocks.forEach(b=>b.dispose())
  }
  pieces.clear()

  function draw(action:Action,seconds:number,blink:number,working:boolean){
    const pose=poseAt(action,seconds)
    const weight=pose.done?0:Math.min(1,seconds*5,Math.max(0,((action==='hello'?2:action==='print'?1.5:action==='point'?1.7:1.8)-seconds)*3))
    const mix=(a:number,b:number)=>a+(b-a)*weight
    const wave=action==='hello'||action==='cheer'
    const pointing=action==='point'
    hips.position.y=-1.125+pose.hop*1.7
    body.rotation.z=.012+pose.lean*.45
    body.rotation.x=.032*pose.nod
    head.rotation.set(.028+pose.nod*.59,.357+pose.gaze*.73,.078+pose.lean*.47,'YXZ')
    for(const eye of eyes)eye.scale.y=1-.92*blink
    brows.forEach((b,i)=>b.position.y=.196+.021*weight+(i ? .009 : 0))
    // Fold the off hand forward on the hop to clear the flywheel and the
    // edge of the transparent canvas, including partway through the gesture.
    const cheer=action==='cheer'?weight*(pose.lift-.2)/2:0
    left.upper.rotation.set(-.158,.89*Math.sin(cheer*2.14)-.01,-.328-cheer*1.52)
    left.elbow.rotation.set(-.18,0,.282-cheer*1.12)
    right.upper.rotation.set(-.124,0,wave?2.143-(pose.lift-.2)*.034:mix(2.143,pose.lift))
    right.elbow.rotation.set(-.092,0,wave ? .677+.071*pose.bend : mix(.677,pose.bend))
    right.hand.rotation.z=wave ? .061+pose.swing*.73 : .061+pose.swing*.63
    // After greeting the visitor, reach over to the paper feed. Pause
    // between runs to look up, then check the roller with the right hand.
    if(working){
      const amount=Math.min(1,Math.max(0,(seconds-1.7)*1.65))
      const look=Math.pow(Math.max(0,Math.sin(seconds*1.16)),4)
      const reach=amount*(1-.85*look)
      const turn=Math.sin(seconds*5.5+1.3*Math.sin(seconds*2))
      const press=Math.sin(seconds*10.2)
      head.rotation.x+=reach*(.26+.072*turn)
      head.rotation.y+=reach*.41
      head.rotation.z-=reach*.12
      body.rotation.z-=reach*(.065+.02*turn)
      right.upper.rotation.z+=amount*(-.18*look)+reach*(-1.43+.134*turn)
      right.upper.rotation.x-=reach*.35
      right.elbow.rotation.z-=reach*(.52+.15*press)
      right.hand.rotation.z-=reach*(.24+.14*turn)
      left.upper.rotation.x-=reach*(.35-.08*turn)
      left.elbow.rotation.x-=reach*.43
    }
    right.fingers.forEach((finger,i)=>{
      const curl=pointing&&i!==0?weight:0
      finger.rotation.x=-curl*1.5
      finger.position.y=-.236+(i===0&&pointing?-.09*weight:0)
    })
  }
  return {root,draw,dispose(){materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose())}}
}

export default function Operator({motion,reduced,visible}:Props){
  const el=useRef<HTMLCanvasElement>(null)
  const play=useRef<((props:Props)=>void)|null>(null)
  useEffect(()=>{
    const canvas=el.current!
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
    if(!gl)return
    const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
    renderer.setClearColor(0,0)
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    const scene=new T.Scene()
    const camera=new T.OrthographicCamera(-1.86,1.86,1.86,-1.86,.1,20)
    camera.position.set(0,.33,6);camera.lookAt(0,.028,0)
    const actor=figure()
    // A pair of softbox reflections gives the small bevels and brass their
    // highlights. The procedural panorama is local and never visible as a backdrop.
    const width=256,height=128
    const pixels=new Float32Array(width*height*4)
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const u=(x+.5)/width,v=(y+.5)/height
      const strip=(cx:number,cy:number,w:number,h:number)=>
        Math.exp(-Math.pow((u-cx)/w,8)-Math.pow((v-cy)/h,6))
      const key=strip(.895,.72,.052,.146)
      const ceiling=strip(.51,.92,.49,.034)
      const edge=strip(.24,.59,.053,.24)
      const rim=strip(.575,.69,.028,.11)
      const gain=key*1.66+ceiling*.96+edge*2.1+rim*1.85+.02
      pixels.set([gain*1.07,gain,gain*.89,1],(x+y*width)*4)
    }
    const environment=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.FloatType)
    environment.mapping=T.EquirectangularReflectionMapping
    environment.needsUpdate=true
    scene.environment=environment
    scene.environmentIntensity=.64
    scene.add(actor.root,new T.HemisphereLight(0xfff7ef,0xe6c4ab,.69))
    const light=(color:number,intensity:number,x:number,y:number,z:number)=>{
      const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);return l
    }
    const key=light(0xfff2e6,2.92,-4.5,5,3.7)
    key.castShadow=true
    key.shadow.mapSize.set(512,512)
    Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.5,far:14})
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.bias=-.00022;key.shadow.normalBias=.01;key.shadow.radius=3
    light(0xfff9f1,1.77,4,1.74,5)
    light(0xffdbb7,3.2,2,4,-3)
    light(0xd6edff,2.25,-4,3,-2.7)
    const lamp=new T.PointLight(0xffbd64,0,5.8,1.6)
    lamp.position.set(.3,2.2,1.6)
    scene.add(lamp)
    let night=false
    function relight(){
      night=document.documentElement.dataset.theme==='dark'
      lamp.intensity=night?5.8:0
      key.intensity=night?1.52:2.92
      resume()
    }
    const lighting=new MutationObserver(relight)
    lighting.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
    let frame=0,timer=0,start=0
    let state:Props|undefined
    function stop(){cancelAnimationFrame(frame);clearTimeout(timer)}
    function render(now:number){
      if(!state||!state.visible||document.hidden||gl!.isContextLost())return
      const elapsed=state.reduced?3:Math.max(0,(now-start)/1000)
      const phase=(elapsed+1.31)%4.83
      const blink=state.reduced?0:Math.max(0,1-Math.abs(phase-.105)/.095)
      actor.draw(state.motion.action,elapsed,blink,night)
      renderer.render(scene,camera)
      canvas.dataset.ready='true'
      if(state.reduced)return
      if(elapsed<2.1||phase<.23)frame=requestAnimationFrame(render)
      else timer=window.setTimeout(()=>{frame=requestAnimationFrame(render)},night?30:(4.83-phase)*1000)
    }
    function resume(){stop();render(performance.now())}
    function resize(){
      const size=Math.max(160,Math.min(768,Math.round(canvas.getBoundingClientRect().width*Math.max(2,devicePixelRatio))))
      if(canvas.width!==size||canvas.height!==size)renderer.setSize(size,size,false)
      resume()
    }
    play.current=next=>{if(next.motion!==state?.motion)start=performance.now();state=next;resume()}
    const observer=new ResizeObserver(resize)
    relight();resize();observer.observe(canvas)
    function lost(){stop();delete canvas.dataset.ready}
    document.addEventListener('visibilitychange',resume)
    canvas.addEventListener('webglcontextlost',lost)
    canvas.addEventListener('webglcontextrestored',resume)
    return ()=>{
      stop();observer.disconnect();lighting.disconnect()
      document.removeEventListener('visibilitychange',resume)
      canvas.removeEventListener('webglcontextlost',lost)
      canvas.removeEventListener('webglcontextrestored',resume)
      play.current=null;actor.dispose();key.shadow.dispose();environment.dispose();renderer.dispose()
    }
  },[])
  useEffect(()=>{play.current?.({motion,reduced,visible})},[motion,reduced,visible])
  return <canvas aria-hidden="true" ref={el}/>
}
