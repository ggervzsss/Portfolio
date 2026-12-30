(() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const list = selector => [...document.querySelectorAll(selector)]
  const root = document.documentElement, theme = $('meta[name="theme-color"]')
  const cinema = $('#cinema'), site = $('#site'), stage = $('.stage')
  const rig = $('.rig'), lid = $('.lid'), shade = $('.coverShade')
  const toolbar = $('.tools'), controls = $('#controller'), desk = $('.desk')
  const launch = $('#launch'), mode = $('#mode'), cover = $('#lid'), cue = $('.cue'), back = $('.prev')
  const menu = $('.hamburger'), nav = $('#links'), toast = $('.toast')
  const index = $('#index'), indexKey = $('#index-key')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const clip = (t,lo=0,hi=1) => Math.max(lo,Math.min(hi,t))
  const ease = t => {t=clip(t); return t*t*(3-2*t)}
  const lerp = (a,b,t) => a+(b-a)*t
  const round = v => Math.round(v*1000)/1000
  const rad = degrees => degrees*Math.PI/180
  const mix = (a,b,t) => a.map((v,i)=>lerp(v,b[i],t))
  const pen=$('.pen'), ceiling=desk.cloneNode(true)
  const signoff=$('.signoff'), name=$('.pen-name')
  ceiling.classList.add('shade-top')
  desk.after(ceiling)
  const cards = list('.work-item'), sheet = $('.jobs'), strips = list('.skills > div')
  const sections = ['work','career','skills','education','contact']
  const props = [...cards,sheet,...strips]
  const meter = $('.daylight'), light = ceiling.querySelector('.daylight')
  let active = false, still = false, single, phone
  let w,h,scale,size,closed,openAt,aboutAt,leaveAt,workAt
  let step=-1, pending=0, lastY=-1, toastID=0, metrics
  const position = el => {
    let x=0,y=0
    for(let n=el;n;n=n.offsetParent) {x+=n.offsetLeft; y+=n.offsetTop}
    return {x,y,w:el.offsetWidth,h:el.offsetHeight}
  }
  function jump(top, animate=true) {
    window.scrollTo({top, behavior:animate&&!reduced.matches ? 'smooth':'instant'})
  }
  function updateControls(current) {
    if(step===current)return
    step=current
    const closed=step===0
    $('.finishes').hidden=!closed
    $('.skip-work').hidden=step===2
    $('.inside-resume').hidden=step!==2||still
    back.hidden=closed||still
    $('.prev span').textContent=step===2&&single?'Portrait':'Close'
    const label=closed?'Scroll to open':single&&step===1?'About & education':'Continue to work'
    $('.cue span').textContent=label
    cue.setAttribute('aria-label',closed?'Open the candidate folder':label)
    cover.inert=!closed
  }

  // The fold stays on the left edge of the folder. The rest of the desk never moves with it.
  function pose(y) {
    const pos=y/openAt, a=ease((pos-.015)/.862)
    const pan=single?ease((y-openAt-.14*h)/(.58*h)):0
    const travel=clip((y-leaveAt)/h), out=ease(travel)
    const z=Math.sin(a*Math.PI)
    const width=(1+(scale-1)*(1-ease(pos/.93)))*(1-.18*z)*(1-.22*out)
    const x=single?-.525+1.025*a-1.02*pan:-.531+.505*a-.093*z
    const tilt=(1-a)*(21-5.15*z)+12*out, angle=-8.3*(1-a)-10*out
    // Wait for the free space below the folder to pass before easing it up the desk.
    const freeSpace=(h-size*1.28)*.5
    const slide=v=>(v+Math.hypot(v,h*.064))/2
    const lift=(-1.9*(1-a)+2.6*a+11*z*(1-a))*size/100-slide(travel*h-freeSpace)+slide(-freeSpace)
    stage.style.perspective=a===1&&out===0?'none':'var(--p)'
    rig.style.transformStyle=out>0?'flat':'preserve-3d'
    rig.style.transform='translate3d('+round(-.095*w*out)+'px,'+round(lift)+'px,0) rotateX('+round(tilt)+'deg) rotateZ('+round(angle)+'deg) scale3d('+[width,width,width].map(round).join(',')+') translate3d('+round(x*100)+'em,-64em,0)'
    lid.style.transform='translateZ('+round(1.04-1.49*a)+'em) rotateY('+round(-180*a+31*out)+'deg)'
    rig.style.setProperty('--fan',round(ease((a-.41)/.57)*(1-.6*out)))
    const swing=Math.PI*(a-out*31/180)
    const air=Math.sin(swing), spread=Math.cos(swing)+.34*air
    shade.style.transform='translate3d(0,'+round((1-a)*.5)+'em,-1.03em) skewY('+round(4*air*(spread>=0?1:-1))+'deg) scaleX('+round(spread)+')'
    shade.style.opacity=round(.93-.61*air)
    shade.style.filter=air>.01?'blur('+round(3.75*air)+'em)':'none'
    $('.sheen').style.opacity=round(.025+.15*z)
    $('.joint').style.opacity=round(1-.2*z)
    $('.top').style.filter='brightness('+round(1-.22*z)+')'
    $('.leftSide .veil').style.opacity=round(.41*air)
    $('.rightSide .veil').style.opacity=round(.46*Math.pow(1-a,1.6)+.12*out)
    const fade=round(1-ease((y-leaveAt+.12*h)/(.115*h)))
    controls.style.opacity=fade
    controls.inert=fade===0
    updateControls(a<.59?0:single&&pan<.6?1:2)
    return a
  }

  // Cache the untransformed positions so scrolling only writes composited transforms.
  function record() {
    const sig=position(signoff),paper=position($('.letter'))
    const work=position($('#work'))
    const end=Math.max(0,root.scrollHeight-h)
    const room=clip(h-(sig.y+sig.h-end)-8,Math.min(114,h*.3),h*.48)
    metrics={
      sig,end,room,gutter:work.x,
      papers:props.map(position)
    }
    $('#contact').style.setProperty('--letter-h',paper.h+3+'px')
    lastY=-1
  }
  function measure(preserve) {
    const old=workAt, y=scrollY
    w=root.clientWidth; h=innerHeight
    single=w<760||w/h<.87
    phone=w<=760
    still=reduced.matches
    root.classList.toggle('still',still)
    const margins=h<=600?104:clip(h*.19,144,212)
    size=Math.max(50,Math.floor(Math.min((h-margins)/1.36,w*(single?.844:.409),610)))
    closed=Math.min(h*.55,w*(single?.712:.545),640,Math.max(100,(h-108)/1.45))
    scale=closed/size
    openAt=still?0:Math.round(h*(single?.74:.86))
    aboutAt=openAt+(single&&!still?Math.round(h*.72):0)
    leaveAt=aboutAt+(still?0:Math.round(h*.46))
    workAt=leaveAt+h
    root.style.setProperty('--view',h+'px')
    root.style.setProperty('--story-length',workAt+h+'px')
    root.style.setProperty('--u',size/100+'px')
    root.style.setProperty('--p',Math.max(1100,Math.max(closed,size)*4.15)+'px')
    const edge=toolbar.offsetTop+toolbar.offsetHeight
    ceiling.style.setProperty('--glass-top',edge+'px')
    ceiling.style.setProperty('--glass-end',edge+49+'px')
    step=-1
    if(still) {
      for(const el of [...props,rig,lid,shade]) el.style.transform=''
      controls.style.opacity='1'
      controls.inert=false
      name.style.clipPath='none'
      rig.style.setProperty('--fan',1)
      updateControls(2)
      workAt=position(site).y
      aboutAt=single?position($('.profile-sheet')).y-92:0
    }
    record()
    if(preserve&&old) jump(y>=old?y-old+workAt:y/old*workAt,false)
    draw()
  }

  function paperMotion(y) {
    const {papers}=metrics
    props.forEach((item,i)=>{
      const b=papers[i], top=b.y-y
      const u=1-ease((h-top)/Math.min(h*.59,520))
      const tail=ease((-top-b.h*.45)/(h*.8))
      const direction=i%2===0?-1:1
      let dx=0,dy=0,tilt=0
      if(i<2){
        dx=direction*u*Math.min(w*.06,77)
        dy=u*(i===0?47:88)-tail*(i===0?21:44)
        tilt=direction*(.7+u*5-tail*1.4)
      } else if(i===2){
        dx=u*38; dy=u*42-tail*20; tilt=.45+u*3.6-tail*.9
      } else {
        dx=(u*direction)*Math.min(90,w*.14)
        dy=u*22-tail*5
        tilt=direction*(.33+u*1.34)
      }
      item.style.transform='translate3d('+round(dx)+'px,'+round(dy)+'px,0) rotate('+round(tilt)+'deg)'
    })
  }

  // Trace the typeset name once at load. No handwriting or user-supplied signature is stored.
  // The ink's vertical midpoint guides the nib as the text is revealed from left to right.
  let baseline=[]
  function traceName(){
    const pad=document.createElement('canvas')
    const ctx=pad.getContext('2d',{willReadFrequently:true})
    const face='550 84px "Dancing Script"'
    ctx.font=face
    pad.width=Math.ceil(ctx.measureText(name.textContent).width)+14
    pad.height=113
    ctx.font=face
    ctx.fillText(name.textContent,7,80)
    const pixels=ctx.getImageData(0,0,pad.width,pad.height).data
    const values=[]
    for(let x=0;x<pad.width;x++){
      let sum=0, mass=0
      for(let row=0;row<pad.height;row++){
        const a=pixels[(row*pad.width+x)*4+3]
        sum+=row*a
        mass+=a
      }
      values.push(mass?sum/mass/pad.height:.61)
    }
    baseline=values.map((v,i)=>values.slice(Math.max(0,i-3),i+4).reduce((a,b,_,all)=>a+b/all.length,0))
    lastY=-1
    if(active)draw()
  }
  document.fonts.load('550 84px "Dancing Script"').then(traceName)

  function atCenter(x,y,len,angle) {
    return [x-Math.sin(rad(angle))*len/2,y+Math.cos(rad(angle))*len/2,len,angle]
  }
  function writingInstrument(y,opening) {
    const {sig,end,room,gutter}=metrics
    const free=(w-2*size)/2
    const restY=(h+size*1.28)/2
    const wideSpace=(h-restY)>150
    let onCover,open
    if(single&&wideSpace){
      const l=Math.min(w*.49,h*.30)
      onCover=atCenter(.60*w,h*.82,l,75)
      open=atCenter(.54*w,restY+(h-restY-54)*.52,l,82)
    }else if(single){
      onCover=atCenter(w*.962,.55*h,h*.25,8)
      open=atCenter(w*1.035,h*.57,h*.26,4)
    }else{
      const l=closed*.765
      const x=Math.min(w/2+closed*.839,w-l*.184)
      onCover=atCenter(x,.5*h+closed*.04,l,14)
      const a=clip(free/size*36,5,24)
      const len=Math.min(size*.746,h*.48)
      const maxX=w-Math.sin(rad(a))*len/2-len*.038-10
      const openX=Math.min(w/2+size+Math.min(free*.71,size*.305),maxX)
      open=atCenter(openX,h*.5+size*.08,len,a)
    }
    let loc=mix(onCover,open,opening)
    const t=clip((y-leaveAt)/h)
    const journey=(y-workAt)/h
    const reach=clip(gutter*1.99,133,359)
    const inkStart=room*.90, finishing=Math.min(65,room*.19)
    const approach=clip((inkStart+Math.min(246,h*.32)-(end-y))/Math.min(246,h*.32))
    const ink=clip((inkStart-(end-y))/Math.max(1,inkStart-finishing))
    const finish=ease((finishing-(end-y))/finishing)
    const marginPose=atCenter(w-gutter*(phone?.43:.50),h*(.51+.127*Math.sin(journey*2.7+.5)),reach,(phone?2:8)+(phone?4:12)*Math.cos(journey*2.05))
    loc=mix(loc,marginPose,ease(t*(single?1.85:1.32)))
    const idx=ink*Math.max(0,baseline.length-1)
    const mark=lerp(baseline[Math.floor(idx)]??.56,baseline[Math.ceil(idx)]??.56,idx%1)
    const startX=sig.x+sig.w*ink, startY=sig.y+sig.h*mark-y
    const lengthWriting=clip(w*.20,124,248)
    // Sweep down the right margin first so the barrel clears the email and résumé.
    const reachAcross=ease((approach-.38)/.62)
    loc=[lerp(loc[0],startX,reachAcross),
      lerp(loc[1],startY,ease(approach/.56)),
      lerp(loc[2],lengthWriting,ease(approach)),
      lerp(loc[3],80+Math.sin(ink*6.28)*2,ease((approach-.30)/.66))]
    const signed=atCenter(w-gutter*(phone?1.2:.54),sig.y-y-(phone?4:74),lengthWriting,phone?13:17)
    loc=mix(loc,signed,finish)
    loc[1]-=Math.sin(finish*Math.PI)*10
    // Park the pen beside the card while someone is composing, even when a
    // mobile keyboard or validation message changes the remaining scroll.
    // Done returns focus to the section. Leave the pen where it rested during the flip.
    const resting=document.activeElement===contact&&pen.classList.contains('parked')
    const composing=y>end-h*.69&&(resting||composer.contains(document.activeElement)||contact.matches('.is-away,.is-sending'))
    pen.classList.toggle('parked',composing)
    if(composing)loc=atCenter(w-gutter*(phone?.48:.54),h*.63,lengthWriting,phone?4:17)
    const [px,py,len,angle]=loc
    name.style.clipPath=composing||ink===1?'none':'inset(0 '+round((1-ink)*100)+'% 0 0)'
    const nib=composing?1:ease(approach)
    pen.style.setProperty('--nib',round(nib))
    pen.style.transform='translate3d('+round(px)+'px,'+round(py)+'px,0) rotate('+round(angle)+'deg) scale('+round(len/410)+') translate(-2.25em,'+round(-82-4.1*nib)+'em)'
  }

  function draw() {
    pending=0
    if(!active||!metrics)return
    const y=Math.max(0,scrollY)
    if(y===lastY)return
    const old=lastY
    lastY=y
    const glass=still?1:ease((y-leaveAt)/(.16*h))
    ceiling.style.opacity=round(glass)
    if(still)return
    let opening=1
    if(y<=workAt||old<=workAt) opening=pose(Math.min(workAt,y))
    writingInstrument(y,opening)
    if(y>=leaveAt||old>=leaveAt||old<0)paperMotion(y)
    const lightAngle=round((1-Math.cos(clip((y-leaveAt)/(metrics.end-leaveAt))*Math.PI))*2.5)
    meter.style.transform=light.style.transform='translateY('+lightAngle+'%)'
  }

  function menuState(expanded){
    menu.setAttribute('aria-expanded',String(expanded))
    nav.classList.toggle('expanded',expanded)
  }
  function indexState(expanded) {
    indexKey.setAttribute('aria-expanded',String(expanded))
    $('#index-key use').setAttribute('href',expanded?'#x':'#menu')
    index.hidden=!expanded
    if(expanded){
      const section=locationPart().id
      const current=section==='about'?'background':section
      for(const item of list('#index a')) {
        if(item.hash==='#'+current) item.setAttribute('aria-current','location')
        else item.removeAttribute('aria-current')
      }
    }
  }
  function setMode(on) {
    active=on
    indexState(false)
    menuState(false)
    root.classList.toggle('cinematic',active)
    root.classList.toggle('still',active&&reduced.matches)
    cinema.hidden=!active
    toast.hidden=true
    theme.content=active?'#d9d8d4':'#faf8f3'
    if(on) {
      measure(false)
    } else {
      for(const item of props)item.style.transform=''
      metrics=null
    }
  }
  function locationPart(){
    const y=scrollY, h=innerHeight
    if (y<1)return {id:'cover'}
    if (y+h>=root.scrollHeight-2)return {id:'contact',bottom:true}
    let nearest=active&&y>openAt*.55?'about':'cover'
    for(const id of sections){
      const el=$('#'+id)
      if(!el.offsetHeight)continue
      if(position(el).y<=y+.37*h)nearest=id
    }
    const el=document.getElementById(nearest)
    const r=el&&position(el)
    return {id:nearest,part:r?(y-target(nearest))/r.h:0}
  }
  function target(id) {
    if(!id||id==='top'||id==='cover')return 0
    if(id==='about')return active?(still?0:openAt):0
    if(id==='background')return active?aboutAt:0
    if(id==='work'&&active)return workAt
    if(id==='contact'&&active){
      const top=position($('.letter')).y-toolbar.offsetTop-toolbar.offsetHeight-32
      return Math.min(top,root.scrollHeight-innerHeight)
    }
    if(id==='education'&&active)return aboutAt
    const element=document.getElementById(id)
    return element?position(element).y-(active?98:$('.site-head').offsetHeight+16):0
  }
  function go(id,animate=true){
    if(flight)flight.finish()
    const el=document.getElementById(id)
    if(el&&el.hasAttribute('tabindex'))el.focus({preventScroll:true})
    else if(animate)(active?mode:launch).focus({preventScroll:true})
    jump(target(id),animate)
  }
  function setAddress(on,id) {
    const fragment=(on?'folder':'reading')+(id&&id!=='cover'?'/'+id:'')
    if(location.hash!=='#'+fragment)history.pushState(null,'','#'+fragment)
  }
  function switchView() {
    if(flight)flight.finish()
    const at=locationPart()
    const next=!active
    if(at.id==='education'&&next)at.id='background'
    if(at.id==='about'&&!next)at.id='cover'
    setAddress(next,at.id)
    setMode(next)
    let to=target(at.id)
    const el=document.getElementById(at.id)
    if(at.bottom)to=active?target('contact'):root.scrollHeight
    else if(el&&at.part>0&&at.part<1&&at.id!=='education') {
      const b=position(el)
      to+=b.h*at.part
    }
    jump(to,false)
    if(active)draw()
    const button=active?mode:launch
    button.focus({preventScroll:true})
  }
  function syncMode() {
    const [key,part]=location.hash.slice(1).split('/')
    const on=key!=='reading'
    const id=part||(key==='case'||key==='folder'||key==='reading'?'cover':key)
    if(active!==on)setMode(on)
    go(id,false)
    if(active)draw()
  }
  launch.onclick=mode.onclick=switchView
  $('.home').onclick=()=>{flight?.finish();setAddress(true,'cover');jump(0)}
  cover.onclick=()=>jump(openAt)
  cue.onclick=()=>step===0?jump(openAt):step===1?jump(aboutAt):go('work')
  back.onclick=()=>jump(step===2&&single?openAt:0)
  $('.skip-work').onclick=()=>go('work')
  for(const swatch of list('.swatch')){
    swatch.onclick=()=>{
      root.dataset.color=swatch.dataset.tone
      for(const s of list('.swatch'))s.setAttribute('aria-pressed',String(s===swatch))
    }
  }
  menu.onclick=event=>{
    const expand=!nav.classList.contains('expanded')
    menuState(expand)
    if(expand&&event.detail===0)$('.links a').focus({preventScroll:true})
  }
  indexKey.onclick=event=>{
    const expand=index.hidden
    indexState(expand)
    if(expand&&event.detail===0)$('#index a').focus({preventScroll:true})
  }
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return
    if(!index.hidden){indexState(false);indexKey.focus({preventScroll:true})}
    if(nav.classList.contains('expanded')){menuState(false);menu.focus({preventScroll:true})}
  })
  document.addEventListener('click',e=>{
    if(!e.target.closest('.hamburger'))menuState(false)
    if(!e.target.closest('#index-key'))indexState(false)
    const link=e.target.closest('a[href^="#"]')
    if(!link||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
    e.preventDefault()
    const id=link.hash==='#top'?'cover':link.hash.slice(1)
    setAddress(active,id)
    go(id,id!=='contact')
  })
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.site-head'))menuState(false)
    if(!e.target.closest('.tools'))indexState(false)
  })
  // Keep drafts in memory for this tab. Reloading clears the form.
  const composer=$('.composer'), form=$('#write'), result=$('.letter-result')
  const review=$('.review-note'), receipt=$('.letter-receipt')
  const sender=$('#sender-name'), reply=$('#sender-email'), note=$('#message')
  const fields=[sender,reply,note]
  composer.hidden=false
  function repositionPen(){
    if(active&&!still){lastY=-1;draw()}
  }
  composer.addEventListener('focusin',repositionPen)
  composer.addEventListener('focusout',()=>requestAnimationFrame(repositionPen))
  const fieldCeiling=()=>active?toolbar.offsetTop+toolbar.offsetHeight+30:$('.site-head').offsetHeight+14
  const revealField=(el)=>{
    el.focus({preventScroll:true})
    const rect=el.getBoundingClientRect()
    const ceiling=fieldCeiling()
    if(rect.top<ceiling||rect.bottom>innerHeight-30)
      window.scrollBy({top:rect.top-ceiling-8,behavior:'instant'})
  }
  function validateField(input) {
    const value=input.value.trim()
    let reason=''
    if(!value) reason=input===sender?'Enter your name.':input===reply?'Add an email address for my reply.':'Write a message before continuing.'
    else if(input===reply && (!input.validity.valid||!/^\S+@[^\s@]+\.[^\s@]+$/.test(value)))
      reason='Enter a valid email address.'
    const field=input.closest('.field')
    let error=field.querySelector('.field-error')
    if(reason) {
      if(!error) {
        error=document.createElement('div')
        error.className='field-error'
        error.id=input.id+'-error'
        field.append(error)
      }
      error.textContent=reason
      input.setAttribute('aria-invalid','true')
      input.setAttribute('aria-describedby',error.id)
      input.classList.add('invalid')
    } else {
      if(error) error.remove()
      input.removeAttribute('aria-invalid')
      input.removeAttribute('aria-describedby')
      input.classList.remove('invalid')
    }
    return !reason
  }
  for(const input of fields)input.addEventListener('input',()=>{
    if(input.hasAttribute('aria-invalid')) validateField(input)
    if(input===note) $('.letter-count').textContent=note.value.length>=2700?(3000-note.value.length)+' left':''
  })
  // Fold the submitted sheet along measured creases. The form stays in the
  // document as the accessible draft, and keeps the page at its scroll height.
  const contact=$('#contact'), letter=contact.querySelector('.letter')
  let flight=null
  const face=receipt.querySelector('.receipt-copy')
  const px=value=>round(value)+'px'
  function piece(parent,css,styles={}){
    const el=document.createElement('div')
    el.className=css
    Object.assign(el.style,styles)
    parent.append(el)
    return el
  }
  function paperLayer(distance){
    const layer=piece(contact,'air-layer',{perspective:px(distance)})
    layer.setAttribute('aria-hidden','true')
    layer.inert=true
    if(layer.showPopover){
      layer.setAttribute('popover','manual')
      layer.showPopover()
    }
    return layer
  }
  // Keep one live confirmation. It is the back of the rotating envelope,
  // the accessible controls at rest and the face that takes off on dismissal.
  function attachFace(parent,box,x,y){
    const panel=piece(parent,'air-message',{width:px(box.width),height:px(box.height),left:px(x),top:px(y)})
    panel.append(face)
    return panel
  }
  function receiptScroll(box){
    const ceiling=clip(innerHeight-box.height-12,60,88)
    if(box.top>=ceiling-3&&box.bottom<=innerHeight-12)return 0
    const top=Math.max(ceiling,(innerHeight-box.height)/2)
    return clip(box.top-top,-scrollY,Math.max(0,root.scrollHeight-innerHeight-scrollY))
  }
  const foldEnd=3780, liftOffEnd=930, slideEnd=900
  function makeFold(){
    const rect=letter.getBoundingClientRect()
    const vw=root.clientWidth, vh=innerHeight
    const portrait=rect.height>rect.width
    // Work in paper coordinates. On phones the first two creases are horizontal.
    const length=Math.max(rect.width,rect.height), depth=Math.min(rect.width,rect.height)
    const width=clip((portrait?.69:.65)*depth,length*.34,length*.50)
    const side=(length-width)/2
    const height=clip(width/1.56,depth*.40,depth*.45)
    const upper=(depth-height)*.535, lower=depth-height-upper
    const layer=paperLayer(Math.max(1100,length*2.4))
    const bounds={width:px(length),height:px(depth),marginLeft:px(-length/2),marginTop:px(-depth/2)}
    const shadow=piece(layer,'air-shadow',bounds), plane=piece(layer,'air-sheet',bounds)
    const silhouette=piece(shadow,'air-silhouette')
    const spread=piece(plane,'air-packet')
    function printedFace(x,w,pivot){
      const panel=piece(spread,'air-side',{left:px(x),width:px(w),transformOrigin:pivot+' center'})
      const window=piece(panel,'air-print')
      // All three windows show the same layout, including live field values,
      // a resized textarea and its scroll position. No raster capture or upload.
      const copy=letter.cloneNode(true)
      copy.removeAttribute('inert')
      const idMap=new Map()
      for(const n of copy.querySelectorAll('[id]')){
        const key=n.id
        n.id='air-'+pivot+'-'+key
        idMap.set(key,n.id)
      }
      for(const n of copy.querySelectorAll('[href^="#"],[mask],[fill^="url("]')){
        for(const attr of ['href','mask','fill']){
          const value=n.getAttribute(attr)
          if(value)n.setAttribute(attr,value.replace(/#([\w-]+)/g,(m,k)=>idMap.has(k)?'#'+idMap.get(k):m))
        }
      }
      Object.assign(copy.style,{
        width:px(rect.width),height:px(rect.height),
        left:px((length-rect.width)/2-x),top:px((depth-rect.height)/2),
        transform:portrait?'rotate(90deg)':'none'
      })
      window.append(copy)
      const sources=letter.querySelectorAll('input,textarea,.draft-body')
      copy.querySelectorAll('input,textarea,.draft-body').forEach((n,i)=>{
        const src=sources[i]
        if('value' in src)n.value=src.value
        n.style.height=px(src.getBoundingClientRect().height)
        n.scrollTop=src.scrollTop
        n.scrollLeft=src.scrollLeft
      })
      const shade=piece(window,'air-shade')
      if(pivot==='center')return panel
      const stock=piece(panel,'air-stock')
      return {panel,shade,reverse:piece(stock,'air-shade')}
    }
    const middle=printedFace(side,width,'center')
    const left=printedFace(0,side,'right'), right=printedFace(length-side,side,'left')
    const underLeft=piece(middle,'air-shade',{background:'linear-gradient(to right,#1a2b42a1,transparent 82%)'})
    const underRight=piece(middle,'air-shade',{background:'linear-gradient(to left,#1a2b42a1,transparent 82%)'})

    // Once both ends lie flat, the white reverse of the packet is split into
    // a middle panel and two flaps. Each outer corner turns about its diagonal.
    const packet=piece(plane,'air-packet',{left:px(side),width:px(width)})
    const seamAt=width-side
    const body=piece(packet,'air-base',{top:px(upper-.5),height:px(height+1)})
    const seam={left:px(seamAt)}
    const overlap=piece(body,'air-seam',seam)
    const lowerShade=piece(body,'air-shade',{background:'linear-gradient(to top,#10223a91,transparent 70%)'})
    const upperShade=piece(body,'air-shade',{background:'linear-gradient(#10223a91,transparent 70%)'})
    function lid(top){
      const size=top?upper:lower
      const cut=Math.min(width*.477,size)
      const d=px(cut)
      const sy=top?-1:1
      const face=piece(packet,top?'air-lid air-crown':'air-lid air-belly',{
        top:top?'0':px(depth-size),height:px(size),transformOrigin:top?'50% 100%':'50% 0%'
      })
      const clipTop='polygon(0 '+d+','+d+' 0,calc(100% - '+d+') 0,100% '+d+',100% 100%,0 100%)'
      const clipBottom='polygon(0 0,100% 0,100% calc(100% - '+d+'),calc(100% - '+d+') 100%,'+d+' 100%,0 calc(100% - '+d+'))'
      const inner=piece(face,'air-inner',{clipPath:top?clipTop:clipBottom})
      piece(inner,'air-seam',seam)
      const lining=piece(inner,'air-shade')
      const back=piece(face,'air-fold-back')
      const outer=piece(back,'air-face',{clipPath:top?clipBottom:clipTop})
      const reverse=piece(outer,'air-shade')
      const corner=[-1,1].map(sx=>{
        const x=sx<0?'0':'100%', y=top?'0':'100%'
        const across=sx<0?'100%':'0', end=top?'100%':'0'
        const triangle=(a,b)=>'polygon('+a+' '+y+','+b+' '+y+','+a+' '+end+')'
        const turn=piece(face,'air-turn',{left:sx<0?'0':px(width-cut),top:top?'0':px(size-cut),width:d,height:d})
        const front=piece(turn,'air-tuck',{clipPath:triangle(x,across)})
        const underside=piece(turn,'air-tuck air-tuck-back',{clipPath:triangle(across,x)})
        const shade=piece(front,'air-shade')
        const behind=piece(underside,'air-shade')
        return {turn,shade,behind,sx}
      })
      return {face,lining,reverse,corner,sy,cut}
    }
    const bottom=lid(false), top=lid(true)
    const wax=piece(packet,'air-wax',{fontSize:px(width*.328),left:'50%',top:px(upper*2-2)})
    wax.innerHTML='<span>GM</span><i></i>'

    // The hinge sits halfway between the two horizontal folds. The two
    // faces share their width, pivot and projection as the edge passes us.
    receipt.inert=true
    receipt.hidden=false
    const box=face.getBoundingClientRect()
    receipt.hidden=true
    const goalX=box.left+(box.width-vw)/2
    const goalY=box.top+(box.height-vh)/2-receiptScroll(box)
    const axis=upper+height/2
    const reverse=attachFace(plane,box,(length-box.width)/2,axis-box.height/2)
    reverse.classList.add('air-reverse')
    const edge=piece(plane,'air-edge')
    function turnOver(ms){
      const turn=ease((ms-2790)/915)
      const land=ease((ms-2760)/(foldEnd-2760))
      const arch=Math.sin(Math.PI*turn)
      const pitch=2+178*turn
      const back=pitch>=90
      const faceW=back?box.width:width, faceH=back?box.height:height
      const span=lerp(envelopeSize*width,box.width,land)
      const scale=span/faceW
      const x=goalX*land-arch*margin*14
      const y=lerp(-9+Math.sin(2760*.0037)*5+(axis-depth/2)*envelopeSize,goalY,land)-arch*Math.min(39,vh*.044)
      const roll=-3*(1-land)-arch*5
      const yaw=land-1+arch*8
      const rise=arch*Math.min(80,vw*.075)
      packet.hidden=back
      reverse.hidden=!back
      edge.hidden=false
      // Turn the whole folded sheet; never mirror the printed type.
      plane.style.transform='translate3d('+px(x)+','+px(y)+','+px(rise)+') rotateZ('+round(roll)+'deg) rotateY('+round(yaw)+'deg) rotateX('+round(pitch)+'deg) scale3d('+[scale,scale,scale].map(round)+') translateY('+px(depth/2-axis)+')'
      edge.style.transform='translate3d('+px((length-faceW)/2)+','+px(axis+faceH/2-1)+',0) rotateX(-90deg)'
      edge.style.width=px(faceW)
      edge.style.opacity=round(arch)
      if(back){
        reverse.style.setProperty('--shade',round(arch*.26))
        const stamp=ease((ms-3410)/310)
        reverse.style.setProperty('--stamp-opacity',round(ease((ms-3410)/160)))
        reverse.style.setProperty('--stamp-pose','rotate('+round(8+(1-stamp)*10)+'deg) scale('+round(1+.38*(1-stamp)-.095*Math.sin(Math.PI*stamp))+')')
      }
      const projected=Math.max(.095,Math.abs(Math.cos(pitch*Math.PI/180)))
      shadow.style.transform='translate3d('+px(x+10+arch*14)+','+px(y+23+arch*42)+',0) rotate('+round(roll)+'deg) scale('+round(span/length)+','+round(projected*scale*faceH/depth)+')'
      shadow.style.opacity=round((.36-arch*.095)*(1-ease((ms-3350)/390)))
      silhouette.style.clipPath='none'
    }
    edge.hidden=reverse.hidden=true

    function wing(part,p,sign,occlusion){
      const rise=Math.sin(p*Math.PI)
      part.panel.style.transform='translateZ('+px(p*(sign===1?1:2))+') rotateY('+round(sign*180*p)+'deg)'
      part.shade.style.opacity=round(.35*rise)
      part.reverse.style.opacity=round(.29*rise)
      occlusion.style.opacity=round(.62*rise)
    }
    function crease(part,p,c){
      const rise=Math.sin(p*Math.PI), sign=part.sy
      part.face.style.transform='translateZ('+px(p*(sign===1?1.5:3.4))+') rotateX('+round(sign*p*180)+'deg)'
      part.lining.style.opacity=round(rise*.35)
      part.reverse.style.opacity=round(rise*(sign===1?.21:.36))
      for(const {turn,shade,behind,sx} of part.corner){
        // The diagonal bisects a right angle. A half turn reflects the
        // corner into the paper and leaves a clean trapezoid for the lid.
        turn.style.transform='translateZ('+px(c*.55)+') rotate3d('+sign+','+(-sx)+',0,'+round(c*180)+'deg)'
        shade.style.opacity=round(.38*Math.sin(c*Math.PI))
        behind.style.opacity=round(.28*Math.sin(c*Math.PI)+.08*rise)
      }
    }

    const fit=portrait?Math.min(1,vw*.75/depth,vh*.8/length):Math.min(1,vw*.82/length,vh*.76/depth)
    const midSize=Math.min(1.09,vw*.805/Math.hypot(width,depth),vh*.77/depth)
    const envelopeSize=Math.min(525,vw*(portrait?.716:.42),vh*.48*width/height)/width
    const x0=rect.left+rect.width/2-vw/2,y0=rect.top+rect.height/2-vh/2
    const hand=portrait?-90:0
    const margin=Math.min(1,vw/850)
    let sealed=false
    function frame(ms){
      if(sealed){turnOver(ms);return}
      const step=(from,to)=>ease((ms-from)/(to-from))
      const lift=step(0,360), rotate=step(920,1870), zoom=step(1540,2440)
      const l=step(245,882), r=step(576,1140), folded=r===1
      const lowCut=step(1150,1635),highCut=step(1210,1695)
      const low=step(1570,2080),high=step(1870,2410)
      const sealing=step(2405,2610)
      const press=Math.sin(Math.PI*step(2570,2760))
      const pitch=lift*(6-10*rotate+6*zoom)
      const yaw=(r-l)*8+6*rotate-7*zoom
      const angle=hand-lift*3+rotate*(7-hand)-zoom*10
      const scale=(lerp(1,fit,lift)+(midSize-fit)*rotate+(envelopeSize-midSize)*zoom)*(1-.037*press)
      const x=(1-lift)*x0+margin*(-12*lift+20*rotate-8*zoom)
      const y=(1-lift)*y0+lift*(-9+Math.sin(ms*.0037)*5)+press*4
      plane.style.transform='translate3d('+px(x)+','+px(y)+',0) rotateZ('+round(angle)+'deg) rotateX('+round(pitch)+'deg) rotateY('+round(yaw)+'deg) scale3d('+[scale,scale,scale].map(round)+')'
      spread.hidden=folded
      packet.hidden=!folded
      if(!folded){
        wing(left,l,1,underLeft)
        wing(right,r,-1,underRight)
      }else{
        crease(bottom,low,lowCut)
        crease(top,high,highCut)
        overlap.style.opacity=round(1-.97*low)
        lowerShade.style.opacity=round(Math.sin(low*Math.PI)*.63)
        upperShade.style.opacity=round(Math.sin(high*Math.PI)*.74)
        wax.style.opacity=round(step(2405,2505))
        wax.style.transform='translate3d(-50%,-50%,'+px(5+(1-sealing)*90)+') rotate('+round(19*(1-sealing)-3)+'deg) scale('+round(.5+(1-sealing)*.36-press*.05)+')'
      }
      if(ms>=2760){sealed=true;turnOver(ms);return}
      // Cast onto the table from the footprint that remains as each edge turns.
      const eaten=p=>1-Math.max(0,Math.cos(p*Math.PI))
      const leftLoss=side*eaten(l),rightLoss=side*eaten(r)
      const topLoss=upper*eaten(high),bottomLoss=lower*eaten(low)
      const sx=scale*(length-leftLoss-rightLoss)/length
      const sy=scale*(depth-topLoss-bottomLoss)/depth
      // Cut away the diagonal corners until the flap hinges pass vertical.
      if(folded){
        const projected=depth-topLoss-bottomLoss
        const pct=n=>round(100*n)+'%'
        const t=top.cut*eaten(highCut),b=bottom.cut*eaten(lowCut)
        const ty=pct(t*(1-eaten(high))/projected)
        const by=pct(1-b*(1-eaten(low))/projected)
        const points=[pct(t/width)+' 0',pct(1-t/width)+' 0','100% '+ty,'100% '+by,
          pct(1-b/width)+' 100%',pct(b/width)+' 100%','0 '+by,'0 '+ty]
        silhouette.style.clipPath='polygon('+points.join(',')+')'
      }
      shadow.style.opacity=round(.16+.20*lift)
      shadow.style.transform='translate3d('+px(x+lift*10)+','+px(y+lift*23)+',0) rotate('+round(angle)+'deg) translate('+px((leftLoss-rightLoss)*scale*.5)+','+px((topLoss-bottomLoss)*scale*.5)+') scale('+round(sx)+','+round(sy)+')'
    }
    return {layer,frame}
  }

  // This motion is only started by one of the two confirmation buttons.
  function makeDeparture(){
    const box=face.getBoundingClientRect()
    const vw=root.clientWidth, vh=innerHeight
    const layer=paperLayer(Math.max(1100,box.width*2.85))
    const shadow=piece(layer,'air-cast',{left:px(box.left),top:px(box.top),width:px(box.width),height:px(box.height)})
    const outgoing=attachFace(layer,box,box.left,box.top)
    receipt.hidden=true
    function frame(ms){
      const windup=ease(ms/290)
      const t=clip((ms-230)/(liftOffEnd-230))
      const travel=t*t, bank=Math.sin(t*Math.PI)
      const dx=-Math.min(38,vw*.05)*windup+travel*(vw-box.left+box.width*.7)-bank*vw*.03
      const dy=22*windup-travel*(box.bottom+box.height*.49)-bank*vh*.09
      const angle=windup*5-bank*20+travel*3
      const scale=1-.035*windup+.07*bank-.19*travel
      outgoing.style.transform='translate3d('+px(dx)+','+px(dy)+','+px(bank*74)+') rotateZ('+round(angle)+'deg) rotateX('+round(-5*windup+bank*29)+'deg) rotateY('+round(bank*21)+'deg) scale('+round(scale)+')'
      shadow.style.opacity=round((.28-.09*bank)*windup*(1-ease((t-.18)/.68)))
      shadow.style.transform='translate3d('+px(dx+windup*10-t*vw*.135)+','+px(dy+windup*22+bank*52+t*vh*.12)+',0) rotate('+round(angle)+'deg) scale('+round(scale)+')'
    }
    frame(0)
    return {layer,frame}
  }

  function prepareEditor(){
    form.inert=false
    result.hidden=review.hidden=true
  }
  function restoreDesk(focus=false,field=note){
    flight?.cancel()
    receipt.hidden=true
    receipt.inert=false
    letter.inert=false
    contact.classList.remove('is-away')
    prepareEditor()
    if(active)record()
    if(focus)revealField(field)
    if(active)draw()
  }
  // Outbound progress is local to this prototype. No request or mail client
  // is involved. Connect the success state to the mail service before launch.
  function setSending(sending){
    contact.classList.toggle('is-sending',sending)
    composer.setAttribute('aria-busy',String(sending))
    $('.send-status').textContent=sending?'Sending message…':''
    repositionPen()
  }
  function showReceipt(focus){
    receipt.inert=false
    receipt.hidden=false
    if(!focus)return
    face.querySelector('h3').focus({preventScroll:true})
    const shift=receiptScroll(face.getBoundingClientRect())
    if(shift)window.scrollBy({top:shift,behavior:'instant'})
  }
  function slidePaper(){
    const sheet=letter.getBoundingClientRect()
    const travel=sheet.right+sheet.height*.06+44
    const drift=Math.min(sheet.width*.056,49)
    const nudge=Math.min(sheet.width*.014,11)
    return {
      frame(progress){
        // A brief pause after takeoff, a glide, then a gentle stop.
        const glide=clip((progress-.085)/.69)
        const remaining=(1-glide)**2*(1+.78*glide)
        const settle=1-ease((progress-.775)/.225)
        const over=(1-remaining)*settle
        const lag=Math.sin(glide*Math.PI)*nudge
        if(!active)contact.style.setProperty('--page-shadow',round(settle))
        contact.style.setProperty('--page-x',round(-travel*remaining+nudge*over)+'px')
        contact.style.setProperty('--page-y',round(drift*remaining-3*over)+'px')
        contact.style.setProperty('--page-turn',round(-5.2*remaining+.48*over)+'deg')
        contact.style.setProperty('--page-lag',round(lag)+'px')
      },
      remove(){
        for(const key of ['--page-x','--page-y','--page-turn','--page-lag','--page-shadow'])contact.style.removeProperty(key)
      }
    }
  }
  function moveLetter(action){
    if(flight)return
    const sending=action==='send', writeAgain=action==='new'
    const animate=!reduced.matches&&CSS.supports('transform-style','preserve-3d')
    if(sending){
      const firstName=sender.value.trim().split(/\s+/)[0]
      $('.recipient-name').textContent=firstName.length<=24?', '+firstName:''
      $('.reply-address').textContent=reply.value.trim()
      setSending(true)
    }else{
      receipt.inert=true
    }
    contact.focus({preventScroll:true})
    letter.inert=true
    const delay=sending?450:0
    const duration=sending?foldEnd:liftOffEnd+slideEnd
    const viewWidth=root.clientWidth
    let fromY=scrollY, raf,start,rig,slide
    if(!sending&&animate)rig=makeDeparture()

    function putDown(){
      if(!rig)return
      receipt.append(face)
      rig.layer.remove()
      rig=null
    }
    function resetPaper(position){
      receipt.hidden=true
      form.reset()
      face.querySelector('.recipient-name').textContent=''
      face.querySelector('.reply-address').textContent=''
      note.style.removeProperty('height')
      startMessage('')
      prepareEditor()
      if(!position)return
      // Fit the fresh sheet below the toolbar before it starts sliding.
      const top=letter.getBoundingClientRect().top
      const field=sender.getBoundingClientRect()
      const ceiling=fieldCeiling()
      const shift=clip(Math.max(0,ceiling-top),ceiling-field.top,innerHeight-32-field.bottom)
      if(Math.abs(shift)>1)window.scrollBy({top:-shift,behavior:'instant'})
      fromY=scrollY
    }
    function remove(){
      cancelAnimationFrame(raf)
      putDown()
      slide?.remove()
      contact.classList.remove('is-folding','is-sliding')
      flight=null
      if(sending)setSending(false)
    }
    function finish(focus=document.activeElement===contact){
      if(sending)contact.classList.add('is-away')
      remove()
      if(sending){
        showReceipt(focus)
      }else{
        if(!slide)resetPaper(focus)
        restoreDesk(focus&&writeAgain,sender)
      }
    }
    function advance(now){
      if(Math.abs(scrollY-fromY)>80||Math.abs(root.clientWidth-viewWidth)>8){
        finish(false)
        return
      }
      start??=now
      const elapsed=now-start-delay
      if(elapsed>=duration||(!animate&&elapsed>=0)){finish();return}
      if(sending&&elapsed>=0){
        if(!rig){
          rig=makeFold()
          contact.classList.add('is-away','is-folding')
        }
        rig.frame(elapsed)
      }else if(!sending){
        if(elapsed<liftOffEnd){
          rig.frame(elapsed)
        }else{
          if(!slide){
            putDown()
            resetPaper(true)
            slide=slidePaper()
            contact.classList.add('is-sliding')
          }
          slide.frame((elapsed-liftOffEnd)/slideEnd)
        }
      }
      raf=requestAnimationFrame(advance)
    }
    flight={cancel:remove,finish}
    if(!sending&&!animate){finish();return}
    raf=requestAnimationFrame(advance)
  }
  // Clear the old preview when starting a new note or project inquiry.
  function startMessage(text){
    note.value=text
    note.scrollTop=0
    note.dispatchEvent(new Event('input'))
    $('.draft-body').textContent=''
    $('.draft-from').textContent=''
  }
  receipt.querySelector('.new-note').onclick=()=>moveLetter('new')
  receipt.querySelector('.done-note').onclick=()=>moveLetter('done')
  document.addEventListener('keydown',e=>{
    if(flight&&e.key==='Escape'){e.preventDefault();flight.finish()}
  })
  reduced.addEventListener('change',()=>flight?.finish())
  function showNote(mode) {
    if(flight)return
    if(mode==='edit'){restoreDesk(true);return}
    const invalid=fields.filter(input=>!validateField(input))
    if(invalid.length){revealField(invalid[0]);return}
    if(mode==='send'){moveLetter('send');return}
    $('.draft-from').textContent=sender.value.trim()+' · '+reply.value.trim()
    $('.draft-body').textContent=note.value.trim()
    $('.draft-body').scrollTop=0
    form.inert=true
    result.hidden=review.hidden=false
    if(active){record();draw()}
    review.querySelector('h3').focus({preventScroll:true})
    const rect=review.getBoundingClientRect()
    if(rect.top<95||rect.bottom>innerHeight-18)
      window.scrollBy({top:rect.top-Math.max(98,(innerHeight-rect.height)/2),behavior:'instant'})
  }
  form.onsubmit=e=>{e.preventDefault();showNote('send')}
  $('.preview-note').onclick=()=>showNote('review')
  $('.review-note .send').onclick=()=>showNote('send')
  review.querySelector('.edit-note').onclick=()=>showNote('edit')
  // Project links never replace a draft the visitor has started.
  for(const link of list('.project-question')){
    link.hidden=false
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
      const project=link.closest('article').querySelector('h3').textContent
      if(contact.matches('.is-away,.is-sending')||!note.value.trim()){
        startMessage('Hi Gervy, I’d love to learn more about '+project+'.\n')
      }
      restoreDesk()
    })
  }
  function feedback(label){
    toast.textContent=label
    toast.hidden=false
    clearTimeout(toastID)
    toastID=setTimeout(()=>{toast.hidden=true},2300)
  }
  async function copyText(text,label,source) {
    try {
      await navigator.clipboard.writeText(text)
      feedback(label+' copied')
    } catch {
      const selection=getSelection()
      const range=document.createRange()
      range.selectNodeContents(source)
      selection.removeAllRanges()
      selection.addRange(range)
      let ok=false
      try{ok=document.execCommand('copy')}catch{}
      if(ok)selection.removeAllRanges()
      feedback(ok?label+' copied':label+' selected. Use Copy to save it.')
    }
  }
  const addressRow=$('[data-public-address]'), address=addressRow.dataset.publicAddress.trim()
  if(address){
    $('.mail').textContent=address
    $('.mail').href='mailto:'+address
    addressRow.hidden=$('.copy').hidden=false
  }
  $('.copy').onclick=()=>copyText($('.mail').textContent,'Email',$('.mail'))
  window.addEventListener('scroll',()=>{
    if(active&&!pending)pending=requestAnimationFrame(draw)
  },{passive:true})
  window.addEventListener('resize',()=>{
    if(!active || (root.clientWidth===w && matchMedia('(pointer:coarse)').matches && Math.abs(innerHeight-h)<146))return
    measure(true)
  })
  const watcher=new ResizeObserver(()=>{
    if(active){record();draw()}
  })
  watcher.observe(site)
  watcher.observe($('.letter'))
  window.addEventListener('popstate',syncMode)
  window.addEventListener('hashchange',syncMode)
  reduced.addEventListener('change',()=>{if(active)measure(true)})
  root.classList.add('enhanced')
  root.classList.remove('arriving')
  $('#launch span').textContent='Folder view'
  launch.hidden=menu.hidden=false
  history.scrollRestoration='manual'
  syncMode()
  document.fonts.ready.then(()=>{
    if(active)measure(true)
    if(location.hash&&scrollY<1)syncMode()
  })
})()
