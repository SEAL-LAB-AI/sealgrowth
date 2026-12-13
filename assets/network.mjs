import atlas from './atlas.mjs'
import {clamp} from './engine.mjs'

// Use the Atlantic seam to keep the Pacific routes together. All geometry stays local.
const {scale,translate}=atlas.transform
const arcs=atlas.arcs.map(arc=>{
  let x=0,y=0
  return arc.map(([dx,dy])=>[(x+=dx)*scale[0]+translate[0], (y+=dy)*scale[1]+translate[1]])
})
const project=([lon,lat])=>[((lon+27+360)%360)/360,(83-lat)/360]
const unproject=([x,y])=>[((x*360+153)%360+360)%360-180,83-y*360]
const land=[]
const centers={}
for (const [id,polygons] of atlas.regions) {
  if(id==='AQ') continue
  for (const polygon of polygons) {
    const path=new Path2D()
    let low=1,high=0,top=1,bottom=0
    for(const ring of polygon){
      let last
      for(const index of ring) {
        const coordinates=index<0 ? arcs[~index].slice().reverse() : arcs[index]
        for(const coord of coordinates){
          let [x,y]=project(coord)
          if(last!=null) x+=Math.round(last-x)
          if(last==null) path.moveTo(x,y)
          else path.lineTo(x,y)
          last=x
          low=Math.min(low,x);high=Math.max(high,x)
          top=Math.min(top,y);bottom=Math.max(bottom,y)
        }
      }
      path.closePath()
    }
    const size=(high-low)*(bottom-top)
    if(!centers[id] || size>centers[id].size) centers[id]={size,point:unproject([(low+high)/2,(top+bottom)/2])}
    for(const shift of [0,-1,1]) {
      if(high+shift<0 || low+shift>1) continue
      const shape=new Path2D()
      shape.addPath(path,new DOMMatrix().translate(shift,0))
      land.push({id,shape,low:low+shift,high:high+shift,top,bottom})
    }
  }
}
export const locations=Object.keys(centers)
export const center=id=>centers[id].point
const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const mid=([x,y],[a,b])=>[(x+a)/2,(y+b)/2]
function dot(ctx,x,y,r,fill,stroke) {
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  if(fill) {ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}
}
function stroke(c,path,color,width=1,dash=[]){
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash)
  c.stroke(path);c.setLineDash([])
}
function segment(a,b,kind) {
  const [x,y]=a,[u,v]=b
  const p=new Path2D()
  p.moveTo(x,y)
  if(kind==='arch'){
    const rise=Math.min(190,22+Math.abs(u-x)*.29)
    p.quadraticCurveTo((x+u)/2,Math.min(y,v)-rise,u,v)
  } else if(kind==='vertical') p.bezierCurveTo(x,(y+v)/2,u,(y+v)/2,u,v)
  else if(kind==='lane') p.bezierCurveTo((x+u)/2,y,(x+u)/2,v,u,v)
  else p.lineTo(u,v)
  return p
}
function dots(size,r,color) {
  const tile=document.createElement('canvas')
  tile.width=tile.height=size*2
  const c=tile.getContext('2d')
  c.scale(2,2)
  dot(c,size/2,size/2,r,color)
  return c.createPattern(tile,'repeat')
}
const print=dots(4,1.15,'#a3a3a3')
export function network(surface,onPlace,onPick,onZoom) {
  const canvas=surface.querySelector('canvas')
  const layer=surface.querySelector('#nodes')
  const ctx=canvas.getContext('2d')
  let w=0,h=0,ratio=1,spec=null,hover='',frame=0
  const states=new Map(),touches=new Map()
  let camera,drag=null,pair=null,blockClick=false
  const state=()=>({k:1,x:0,y:0,positions:{},auto:true})
  const zoomSize=()=>Math.max(w*.98,Math.min(h*2.1,w*(w<580 ? 1.39 : 1.12)))
  const origin=()=>[w/2+camera.x,h/2+camera.y]
  const viewport=([x,y])=>[w/2+camera.x+x*camera.k,h/2+camera.y+y*camera.k]
  const relative=([x,y])=>[(x-w/2-camera.x)/camera.k,(y-h/2-camera.y)/camera.k]
  const world=point=>{
    const [x,y]=project(point), z=zoomSize()
    return [(x-(w<580?.435:.5))*z,(y-.19)*z]
  }
  const pixel=event=>{
    const r=surface.getBoundingClientRect()
    return [event.clientX-r.left,event.clientY-r.top]
  }
  function region(p){
    const [a,b]=relative(p),z=zoomSize()
    const x=a/z+(w<580?.435:.5),y=b/z+.19
    if (x<0 || x>1) return null
    const area=land.find(q=>x>=q.low && x<=q.high && y>=q.top && y<=q.bottom &&
      ctx.isPointInPath(q.shape,x,y,'evenodd'))
    if(!area) return null
    const [lon,lat]=unproject([x,y])
    return {code:area.id,lon,lat}
  }
  function map(){
    const z=zoomSize()*camera.k
    const [a,b]=origin()
    const l=a-z*(w<580?.435:.5),top=b-z*.19
    ctx.save()
    ctx.translate(l,top)
    ctx.scale(z,z)
    ctx.beginPath();ctx.rect(0,-.08,1,.6);ctx.clip()
    const lines=new Path2D()
    for(let i=0;i<=24;i++){lines.moveTo(i/24,-.08);lines.lineTo(i/24,.6)}
    for(let j=-1;j<=14;j++){lines.moveTo(0,j/24);lines.lineTo(1,j/24)}
    stroke(ctx,lines,'#e5e5e5',.75/z)
    const pattern=print
    pattern.setTransform(new DOMMatrix().scale(1/(2*z)))
    for(const q of land) {
      const sel=q.id===spec.code, over=q.id===hover
      if ((q.high*z+l)<0 || q.low*z+l>w || q.top*z+top>h || q.bottom*z+top<0) continue
      ctx.fillStyle=sel?'#818181':over?'#b6b6b6':'#dfdfdf'
      ctx.fill(q.shape,'evenodd')
      if(!sel && !over) {ctx.fillStyle=pattern;ctx.fill(q.shape,'evenodd')}
      stroke(ctx,q.shape,sel || over?'#5b5b5b':'#ababab',(sel?1:.85)/z)
    }
    ctx.restore()
  }
  function layout() {
    const positions={}, boxes=[], anchors={}
    const mapMode=spec.kind==='map'
    const d=spec.items
    const mobile=w<580
    const upright=spec.kind==='lines' && mobile
    surface.classList.toggle('upright',upright)
    const scale=clamp(camera.k,.76,1.18)*(spec.kind==='lines' && mobile?.89:1)
    const order=mapMode?[...d].sort((a,b)=>Number(b.selected)-Number(a.selected)):d
    for (const item of order) {
      const el=item.el
      const width=el.offsetWidth*scale, height=el.offsetHeight*scale
      let local=item.xy
      if(mapMode) {
        const pt=world(local)
        const anchor=viewport(pt)
        anchors[item.id]=anchor
        const [x,y]=anchor
        const [sx,sy]=item.dir || [1,-1]
        const gap=mobile?9:16
        const choices=[[sx,sy],[-sx,sy],[sx,-sy],[-sx,-sy],[0,1],[0,-1],[1,0],[-1,0]]
        const candidates=choices.map(([i,j])=>[x+i*(width/2+gap),y+j*(height/2+gap)])
        const [cx,cy]=candidates.find(([m,n])=> m>=width/2+4 && m<=w-width/2-4 && n>height/2+5 && n<h-height/2-4 &&
          !boxes.some(([i,j,u,v])=>Math.abs(i-m)<(width+u)/2+6 && Math.abs(j-n)<(height+v)/2+4)) || candidates[0]
        local=relative([cx,cy])
      } else if(spec.kind==='people'){
        const [x,y]=local
        local=[x*Math.min(w*.33,300),y*Math.min(h*.32,180)]
      } else {
        const [x,y]=local
        const step=Math.max(60,Math.min(108,(h-72)/Math.max(1,spec.count)))
        local=upright ? [y*Math.min(103,Math.max(59,(w-16)/spec.count)), x*(h-112)-17] : [x*Math.max(w-136,660),y*step]
      }
      let p=viewport(camera.positions[item.id] || local)
      if(mapMode && !camera.positions[item.id] && mobile && camera.k===1 && camera.x===0 && camera.y===0){
        p=[clamp(p[0],width/2+6,w-width/2-6),clamp(p[1],height/2+6,h-height/2-6)]
      }
      boxes.push([...p,width,height])
      positions[item.id]=p
      el.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${scale})`
    }
    return {positions,anchors}
  }
  function paint() {
    frame=0
    if(!spec || !w || !h) return
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    if(spec.kind==='map') map()
    else {
      const gap=24*clamp(camera.k,.6,2)
      for(let x=camera.x%gap;x<w;x+=gap)
        for(let y=camera.y%gap;y<h;y+=gap) dot(ctx,x,y,.85,'#d9d9d9')
    }
    const {positions,anchors}=layout()
    const points=spec.kind==='map'?anchors:positions
    for (const edge of spec.edges) {
      const a=points[edge.a],b=points[edge.b]
      if (!a || !b) continue
      const curve=segment(a,b,edge.kind==='lane' && w<580?'vertical':edge.kind)
      if(edge.kind==='arch') stroke(ctx,curve,'#ffffffc7',3)
      stroke(ctx,curve,edge.strong?'#181818':edge.kind==='arch'?'#606060':'#808080',
        edge.strong?1.7:1.15,edge.strong?[]:[4,5])
    }
    if(spec.kind==='map') {
      for(const item of spec.items) {
        const a=anchors[item.id],b=positions[item.id]
        stroke(ctx,segment(a,b),'#494949',.9)
      }
      for(const item of [...spec.items].sort((a,b)=>Number(a.selected)-Number(b.selected))) {
        const [x,y]=anchors[item.id]
        if(item.selected){
          dot(ctx,x,y,24,'#1111110c','#36363685')
          dot(ctx,x,y,15,'#ffffff9c','#202020')
        }
        dot(ctx,x,y,item.selected?7:5,'#fff','#202020')
        dot(ctx,x,y,item.selected?4:2.6,'#202020')
      }
    }
    ctx.resetTransform()
  }
  function schedule(){ if(!frame) frame=requestAnimationFrame(paint) }
  function size(){
    w=surface.clientWidth;h=surface.clientHeight
    ratio=Math.min(3,devicePixelRatio||1)
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    if(w && h && spec && camera?.auto) autoScale()
    schedule()
  }
  new ResizeObserver(size).observe(surface)
  size()
  function zoom(factor, at=[w/2,h/2], from=at){
    if(!spec) return
    camera.auto=false
    const point=relative(from)
    camera.k=clamp(camera.k*factor,.4,7)
    camera.x=at[0]-w/2-point[0]*camera.k
    camera.y=at[1]-h/2-point[1]*camera.k
    onZoom(camera.k)
    schedule()
  }
  function fit(){
    if(!spec) return
    Object.assign(camera,state())
    autoScale()
  }
  function autoScale(){
    camera.k=1
    if(spec.kind==='lines') {
      camera.k=Math.min(1,(w-10)/Math.max(w-10,788),(h-20)/(spec.count*60))
      if(w<580) camera.k=Math.min(1,(w-8)/(spec.count*59))
    }
    onZoom(camera.k);schedule()
  }
  function focus(key){
    const item=spec.items.find(i=>i.id===key)
    const [x,y]=world(item?.xy||key)
    camera.auto=false
    camera.k=Math.max(1.8,camera.k)
    camera.x=-x*camera.k;camera.y=-y*camera.k
    onZoom(camera.k);schedule()
  }
  surface.addEventListener('wheel',event=>{
    if(!spec) return
    event.preventDefault()
    zoom(Math.exp(-clamp(event.deltaY*(event.deltaMode===1?18:1),-220,220)*.002),pixel(event))
  },{passive:false})
  surface.addEventListener('pointerdown',e=>{
    if(!spec || e.button!==0) return
    const el=e.target.closest('[data-node]'),p=pixel(e)
    ;(el || surface).setPointerCapture(e.pointerId)
    touches.set(e.pointerId,p)
    blockClick=false
    if(touches.size===2){ pair=[...touches.values()];drag=null;blockClick=true;return }
    const box=el?.getBoundingClientRect(),r=surface.getBoundingClientRect()
    const original=el ? relative([box.x+box.width/2-r.x,box.y+box.height/2-r.y]) : [camera.x,camera.y]
    drag={el,p,original,moved:false}
  })
  surface.addEventListener('pointermove',e=>{
    if(!spec) return
    const p=pixel(e)
    if(!touches.has(e.pointerId)){
      if(spec.kind==='map' && e.pointerType==='mouse'){
        const area=e.target.closest('button')?null:region(p)
        if((area?.code || '')!==hover) {
          hover=area?.code || ''
          canvas.title=area?spec.regionName(area.code):''
          canvas.style.cursor=area?'pointer':'grab'
          schedule()
        }
      }
      return
    }
    touches.set(e.pointerId,p)
    if(pair && touches.size===2){
      const now=[...touches.values()]
      zoom(dist(...now)/Math.max(1,dist(...pair)),mid(...now),mid(...pair))
      pair=now
    } else if(drag && (drag.moved || dist(p,drag.p)>4)){
      camera.auto=false
      blockClick=drag.moved=true
      const [dx,dy]=p.map((v,i)=>v-drag.p[i])
      const [a,b]=drag.original
      if(drag.el) camera.positions[drag.el.dataset.node]=[a+dx/camera.k,b+dy/camera.k]
      else {camera.x=a+dx;camera.y=b+dy}
      surface.classList.add('grabbing')
      schedule()
    }
  })
  function release(e){
    if(drag && !drag.moved && !drag.el && spec?.kind==='map' && e.type==='pointerup'){
      const p=pixel(e)
      const pin=spec.items.find(i=>dist(viewport(world(i.xy)),p)<(e.pointerType==='touch'?15:10))
      if(pin) onPick(pin.id)
      else {
        const area=region(p)
        if(area) onPlace(area)
      }
    }
    touches.delete(e.pointerId)
    surface.classList.remove('grabbing')
    pair=drag=null
  }
  surface.addEventListener('pointerup',release)
  surface.addEventListener('pointercancel',release)
  surface.addEventListener('pointerleave',()=>{hover='';schedule()})
  surface.addEventListener('click',e=>{
    const el=e.target.closest('[data-node]')
    if(el && (!blockClick || !e.detail)) onPick(el.dataset.node)
    blockClick=false
  })
  surface.addEventListener('keydown',e=>{
    if(e.key==='+'||e.key==='=') zoom(1.25)
    else if(e.key==='-') zoom(.8)
    else if(e.key==='0') fit()
    else if(e.key.startsWith('Arrow')){
      camera.auto=false
      const n=40
      camera.x+=(e.key==='ArrowRight'?-n:e.key==='ArrowLeft'?n:0)
      camera.y+=(e.key==='ArrowDown'?-n:e.key==='ArrowUp'?n:0)
      schedule()
    } else return
    e.preventDefault()
  })
  return {zoom,fit,focus,show(value){
    spec=value
    hover=''
    canvas.title='';canvas.style.cursor='grab'
    layer.replaceChildren()
    if(!spec) return
    const fresh=!states.has(spec.key)
    if(fresh) states.set(spec.key,state())
    camera=states.get(spec.key)
    for(const item of spec.items) {
      const el=document.createElement('button')
      el.className='node '+item.type+(item.selected?' selected':'')
      el.dataset.node=item.id
      el.innerHTML=item.html
      el.title=item.title || el.textContent
      if(item.title) el.setAttribute('aria-label',item.title)
      item.el=el
      layer.append(el)
    }
    size()
    if(fresh) fit()
    else onZoom(camera.k)
    schedule()
  }}
}
