// A fixed seed keeps the point cloud still when a visitor changes a task.
// Only the foreground curves represent matches.
function randomSequence() {
  let state = 24173
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function surface(canvas) {
  const { width, height } = canvas.getBoundingClientRect()
  const density = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * density)
  canvas.height = Math.round(height * density)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(density, 0, 0, density, width / 2 * density, height / 2 * density)
  return { ctx, width, height, radius: Math.min(width * .437, height * .44) }
}

function point(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI * 2)
  ctx.fill()
}

// Draw a tilted globe made of thin, slightly off-axis field lines. Project
// points from both hemispheres and vary their weight with distance.
function drawGlobe(canvas) {
  const { ctx, radius } = surface(canvas)
  if (radius < 1) return
  const random = randomSequence()
  const turn = 2 * Math.PI
  const scale = Math.min(1.2, Math.max(.52, radius / 310))
  const pigment = '#2454ee'
  const cloud = ctx.createRadialGradient(radius*.22,-radius*.34,radius*.03,0,0,radius*1.12)
  cloud.addColorStop(0, '#fdfefd')
  cloud.addColorStop(.52, '#e7effe')
  cloud.addColorStop(.8, '#dce8ff')
  cloud.addColorStop(1, '#e0eaff00')
  ctx.fillStyle = cloud
  point(ctx,0,0,radius*1.12)
  ctx.save()
  ctx.rotate(-.54)
  ctx.strokeStyle = pigment
  ctx.fillStyle = pigment
  const layers = [
    { count: 106, slope: .19, rise: .64, width: .64, color: '#3059ee' },
    { count: 98, slope: -1.2, rise: -.32, width: .57, color: '#2c6ff9' },
    { count: 46, slope: .6, rise: -.25, width: .6, color: '#082d9d' }
  ]
  for (const layer of layers) {
    ctx.save()
    ctx.rotate(layer.slope)
    ctx.strokeStyle = layer.color
    ctx.fillStyle = layer.color
    for (let lane = 0; lane < layer.count; lane++) {
      const offset = lane / layer.count
      const angle = offset*turn + random()*.035
      const size = radius*(.985 + random()*.034)
      const tilt = layer.rise + .45*Math.sin(2*angle)
      const dots = []
      ctx.lineWidth = layer.width*scale
      ctx.globalAlpha = .075 + random()*.16
      ctx.beginPath()
      for (let j = 0; j <= 176; j++) {
        const t = j/176*turn
        const lon = angle + .6*Math.sin(t + .5) + .09*Math.sin(t*3 + angle*2)
        const x = Math.cos(t)*Math.cos(lon)
        const z = Math.cos(t)*Math.sin(lon)
        const y = Math.sin(t) * Math.cos(tilt) - z * Math.sin(tilt)
        const depth = z * Math.cos(tilt) + Math.sin(t) * Math.sin(tilt)
        if (!j) ctx.moveTo(x*size,y*size)
        else ctx.lineTo(x*size,y*size)
        if (random() < .069) dots.push({ x:x*size, y:y*size, depth })
      }
      ctx.stroke()
      for (const dot of dots) {
        ctx.globalAlpha = .26 + .35*(dot.depth+1)
        point(ctx,dot.x,dot.y,scale*(.28+random()**2*1.6))
      }
    }
    ctx.restore()
  }
  // Short triangulated filaments carry the point cloud out past the rim.
  const bands = []
  for (let band = 0; band < 15; band++) {
    const points=[]
    const count=94
    for (let i=0; i<count; i++) {
      const angle=turn*(i+random()*.68+band*.41)/count
      const distance=radius*(.76+band*.023+.069*(random()-.5))
      points.push({x:distance*Math.cos(angle),y:distance*Math.sin(angle)})
    }
    bands.push(points)
    ctx.lineWidth=.75*scale
    ctx.globalAlpha=(1-band/18)*.28
    ctx.beginPath()
    points.forEach(({x,y},i)=>{
      const next=points[(i+1)%count]
      ctx.moveTo(x,y)
      ctx.lineTo(next.x,next.y)
      if (band>0) {
        const prior=bands[band-1][i]
        ctx.lineTo(prior.x,prior.y)
        ctx.lineTo(x,y)
      }
    })
    ctx.stroke()
    for (const {x,y} of points) {
      ctx.globalAlpha=.14+random()*.57
      point(ctx,x,y,scale*(.42+random()**5*1.9))
    }
  }
  for (let i=0; i<1650; i++) {
    const angle=turn*random()
    const distance=radius*(.98 + (random()**3)*.29)
    ctx.globalAlpha=.11 + random()*.61
    point(ctx,Math.cos(angle)*distance,Math.sin(angle)*distance,scale*(.34+random()**4*1.15))
  }
  ctx.restore()
}

const layouts = {
  2: [[.67,-.47],[-.64,.49]],
  3: [[.67,-.38],[-.61,-.49],[-.06,.69]],
  4: [[.64,-.42],[-.65,-.29],[.48,.64],[-.45,.6]]
}

export function network(onSelect) {
  const holder = document.querySelector('.visual')
  const points = document.querySelector('#people')
  const canvas = document.querySelector('#paths')
  const behind = document.querySelector('#fibres')
  let nodes = []
  let current
  let matches = new Set()

  function drawLinks() {
    const {ctx, radius} = surface(canvas)
    for (const node of nodes) {
      const {x, y, id, element} = node
      const active = id === current
      element.style.left = 'calc(50% + ' + x * radius + 'px)'
      element.style.top = 'calc(50% + ' + y * radius + 'px)'
      element.classList.toggle('hit',matches.has(id))
      element.setAttribute('aria-pressed',String(active))
      if (!matches.has(id)) continue
      const dx = x*radius, dy=y*radius
      ctx.beginPath()
      ctx.moveTo(0,0)
      ctx.quadraticCurveTo(dx*.5+dy*.34,dy*.5-dx*.34,dx,dy)
      ctx.strokeStyle = '#ffffffcc'
      ctx.lineWidth = active ? 6 : 4
      ctx.stroke()
      ctx.strokeStyle = active ? '#073de0' : '#416dff'
      ctx.lineWidth = active ? 3 : 1.8
      ctx.stroke()
    }
  }

  new ResizeObserver(() => {
    drawGlobe(behind)
    drawLinks()
  }).observe(holder)

  return (profiles,selected,found) => {
    current = selected
    matches = new Set(found)
    if (nodes.map(n=>n.id).join() !== profiles.map(n=>n.id).join()) {
      points.replaceChildren()
      nodes = profiles.map(({id,name},i)=>{
        const [x,y] = layouts[profiles.length][i]
        const element = document.createElement('button')
        element.className = y < 0 ? 'node upper' : 'node'
        const tag = document.createElement('span')
        tag.className = 'tag'
        tag.textContent = name
        const pin = document.createElement('span')
        pin.className = 'pin'
        element.append(pin,tag)
        element.addEventListener('click',()=>onSelect(id))
        points.append(element)
        return {element,id,x,y}
      })
    }
    drawLinks()
  }
}
