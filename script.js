const $=s=>document.querySelector(s),body=document.body,root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* theme, remembered after refresh */
$('#theme').onclick=()=>{const d=root.classList.toggle('dark');try{localStorage.setItem('theme',d?'dark':'light')}catch(e){}wake()};

/* folder */
const stage=$('#stage'),folder=$('#folder'),tap=matchMedia('(pointer:coarse)').matches?'Tap':'Click';let settle;
$('#act').textContent=tap+' to open';
folder.onclick=()=>{
  const o=stage.classList.toggle('open');
  folder.setAttribute('aria-expanded',o);
  $('#act').textContent=tap+(o?' to close':' to open');
  $('#hint').textContent=o?'Pick a file, or keep scrolling':'Open the folder, or just scroll';
  clearTimeout(settle);stage.classList.remove('settled');stage.classList.toggle('closing',!o);
  settle=setTimeout(()=>o?stage.classList.add('settled'):stage.classList.remove('closing'),o?1250:1500);
  nav();wake();
};
function nav(){body.classList.toggle('scrolled',scrollY>24);body.classList.toggle('show-nav',scrollY>innerHeight*.45||(stage.classList.contains('open')&&innerWidth>900))}
addEventListener('scroll',()=>{nav();wake()},{passive:true});addEventListener('resize',nav);nav();

/* mascot: ducks into the folder, then comes back as a guide */
const guide=$('#guide'),say=$('#say'),lines={work:'These are my latest projects',about:'Hey, that\'s me!',experience:'I\'m at EchoLogyx right now',skills:'Here\'s what I can help with',activity:'Follow along on LinkedIn',contact:'Your turn. Say hi!'};
const frame=n=>{const k=Math.floor(n)%16;return k>8?16-k:k};
let gs=4,stand,lastY=scrollY,upright,hush,said='';
function talk(id){if(id===said||!lines[id])return;said=id;guide.classList.remove('rest');say.textContent=lines[id];guide.classList.add('talk');clearTimeout(hush);hush=setTimeout(()=>{guide.classList.remove('talk');if(id==='contact'&&innerWidth<1480)guide.classList.add('rest')},3000)}
function mascot(){
  const y=scrollY,up=y>innerHeight*.6;
  stage.style.setProperty('--duck',Math.min(1,y/(innerHeight*.45)).toFixed(3));
  guide.classList.toggle('up',up);if(!up){said='';guide.classList.remove('talk','rest')}
  if(!reduce){guide.style.setProperty('--lean',Math.max(-6,Math.min(6,(y-lastY)*-.15)).toFixed(1)+'deg');clearTimeout(upright);upright=setTimeout(()=>guide.style.setProperty('--lean','0deg'),90)}
  gs+=Math.abs(y-lastY)/26;if(!reduce)$('#gw').style.setProperty('--f',frame(gs));clearTimeout(stand);stand=setTimeout(()=>{gs=4;$('#gw').style.setProperty('--f',4)},160);
  lastY=y;
}
addEventListener('scroll',mascot,{passive:true});addEventListener('resize',mascot);mascot();
guide.onclick=()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'});
$('#form').addEventListener('focusin',()=>guide.classList.add('typing'));$('#form').addEventListener('focusout',()=>guide.classList.remove('typing'));

/* current section */
const links=[...document.querySelectorAll('.files a')];
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle('on',l.hash==='#'+e.target.id));talk(e.target.id)}}),{rootMargin:'-40% 0px -55% 0px'});
document.querySelectorAll('section[id]').forEach(s=>spy.observe(s));

/* LinkedIn gallery, filled from posts.js */
POSTS.forEach(p=>{
  const li=document.createElement('li'),a=document.createElement('a'),f=document.createElement('figure'),im=new Image(),b=document.createElement('b'),d=document.createElement('span');
  a.href=p.link;a.target='_blank';a.rel='noopener';im.loading='lazy';im.alt='';im.src=p.image;
  if(p.color){f.className='fit';f.style.background=p.color}
  b.textContent=p.title;d.textContent=p.date;f.append(im);a.append(f,b,d);li.append(a);$('#posts').append(li);
});

/* project strip */
document.querySelectorAll('.arrow[data-dir]').forEach(b=>b.onclick=()=>$('#strip').scrollBy({left:b.dataset.dir*420,behavior:reduce?'auto':'smooth'}));

/* the string: tied to the folder while it is on screen, trailing the cursor after that */
const cv=$('#string'),cx=cv.getContext('2d'),N=30,P=Array.from({length:N},()=>({x:0,y:0,px:0,py:0}));
let W,H,raf=0,still=0,started=false,ptr=null;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);wake()}
function anchor(){const r=$('#eyelet').getBoundingClientRect();return r.bottom>0&&r.top<H?{x:r.left+r.width/2,y:r.top+r.height/2}:null}
function step(){
  const a=anchor();
  if(!started){const s=a||ptr;if(!s){raf=0;return}P.forEach((p,i)=>{p.x=p.px=s.x+i*2;p.y=p.py=s.y+i*4});started=true}
  let seg=a?(ptr?5.5:3.4):6.5;
  if(a&&ptr)seg=Math.max(seg,Math.hypot(ptr.x-a.x,ptr.y-a.y)*1.12/(N-1));
  let move=0;
  for(const p of P){const vx=(p.x-p.px)*.93,vy=(p.y-p.py)*.93;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.42;}
  const pin=()=>{if(ptr){P[0].x=ptr.x;P[0].y=ptr.y}if(a){P[N-1].x=a.x;P[N-1].y=a.y}};
  for(let k=0;k<22;k++){pin();for(let i=0;i<N-1;i++){const p=P[i],q=P[i+1],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||.01;if(d<=seg)continue;const f=(d-seg)/d*.5;p.x+=dx*f;p.y+=dy*f;q.x-=dx*f;q.y-=dy*f}}
  pin();
  if(!a&&ptr)for(let i=1;i<N;i++){const p=P[i-1],q=P[i],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>seg){q.x=p.x+dx/d*seg;q.y=p.y+dy/d*seg}}
  for(const p of P)move=Math.max(move,Math.abs(p.x-p.px)+Math.abs(p.y-p.py));
  cx.clearRect(0,0,W,H);
  if(a||ptr){
    const c=getComputedStyle(root).getPropertyValue('--string');
    cx.strokeStyle=cx.fillStyle=c;cx.lineWidth=2.5;cx.lineCap=cx.lineJoin='round';
    cx.beginPath();cx.moveTo(P[0].x,P[0].y);
    for(let i=1;i<N-1;i++)cx.quadraticCurveTo(P[i].x,P[i].y,(P[i].x+P[i+1].x)/2,(P[i].y+P[i+1].y)/2);
    cx.lineTo(P[N-1].x,P[N-1].y);cx.stroke();
    cx.beginPath();cx.arc(P[0].x,P[0].y,5,0,7);cx.fill();
  }
  still=move<.06?still+1:0;
  raf=still>40?0:requestAnimationFrame(step);
}
function wake(){still=0;if(!raf&&!reduce)raf=requestAnimationFrame(step)}
if(!reduce){
  addEventListener('resize',size);size();
  addEventListener('pointermove',e=>{if(!e.clientX&&!e.clientY)return;ptr={x:e.clientX,y:e.clientY};wake()},{passive:true});
  const drop=e=>{if(e.pointerType!=='mouse'){ptr=null;wake()}};
  addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
  document.documentElement.addEventListener('mouseleave',()=>{ptr=null;wake()});
  stage.addEventListener('transitionrun',wake);stage.addEventListener('transitionend',wake);
  if(document.fonts)document.fonts.ready.then(wake);
}

/* footer office: walk the mascot around */
{
  const O=$('#office'),worlds=O.querySelectorAll('.world'),world=$('#world'),upper=$('#upper'),cab=$('#cab'),cabf=$('#cabf'),LIFT=2210,man=$('#man'),mw=$('#mw'),box=$('#box'),WW=2400;
  const st=[...world.querySelectorAll('.st')],info=[
    ['This is my desk. It\'s where the screens happen.','See my work','#work'],
    ['Problem first, then pixels.','How I work','#about'],
    ['Coffee before wireframes. Join me?','Say hi','#contact'],
    ['I like learning new things.','See my certificates','#certificates'],
    ['Going up to LinkedIn?'],
    ['Welcome to my LinkedIn floor. Let\'s connect!'],['Back down to the office?'],['Going up!'],['Going down!']];
  let x=60,goal=330,vw=O.clientWidth,cam=0,ph=4,id=0,last=0,key=0,held=null,seen=false,vis=false,cur=-2,used=false,level=0,riding=false,left=true;
  const wait=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const camAt=v=>vw>=WW?-(vw-WW)/2:clamp(v-vw/2,0,WW-vw);
  function speak(i){
    if(i===cur)return;cur=i;st.forEach((g,k)=>g.classList.toggle('near',k===i));
    if(!riding)cabf.classList.toggle('open',i===4||i===6);
    box.hidden=i<0&&used;box.textContent=i<0?'Take me for a walk!':info[i][0];
    if(i>=0&&info[i][1]){const a=document.createElement('a');a.textContent=info[i][1];a.href=info[i][2];box.append(a)}
  }
  function draw(){
    cam=camAt(x);[...worlds,cab,cabf].forEach(w=>w.style.transform=`translateX(${-cam}px)`);
    man.style.transform=`translateX(${x-cam}px)`;
    const w=box.offsetWidth,m=x-cam,side=man.offsetWidth/2+6;box.style.transform=`translateX(${vw<=900?clamp(m-w/2,12,vw-w-12):m+side+w<vw-12?m+side:m-side-w}px)`;
  }
  function tick(t){
    const dt=Math.min(.05,(t-last)/1000||.016);last=t;
    if(held!=null)goal=clamp(held+cam,50,WW-50);
    else if(key)goal=clamp(x+key*60,50,WW-50);
    const gap=goal-x,max=(held!=null?620:300)*dt,step=reduce&&held==null&&!key?gap:clamp(gap,-max,max);
    x+=step;
    if(Math.abs(step)>.3){man.classList.toggle('right',step>0);if(!reduce){ph+=Math.min(1,Math.abs(step)/11);mw.style.setProperty('--f',frame(ph))}}
    else{ph=4;mw.style.setProperty('--f',4)}
    const by=Math.abs(LIFT-x);
    if(!riding){if(by>130)left=true;speak(level?(by<120?6:5):st.findIndex(g=>Math.abs(g.dataset.x-x)<120))}
    draw();
    id=vis&&(held!=null||key||Math.abs(goal-x)>.5)?requestAnimationFrame(tick):0;
    if(!id){ph=4;mw.style.setProperty('--f',4);if(vis&&!riding&&left&&by<120)ride()}
  }
  /* step into the lift, travel one floor, step out */
  async function ride(){
    riding=true;O.classList.add('riding');left=false;key=0;held=null;man.classList.remove('held');cabf.classList.add('open');goal=LIFT;go();
    while(Math.abs(x-LIFT)>1){await new Promise(r=>setTimeout(r,60));if(!vis)x=LIFT;go()}
    await wait(450);man.classList.add('in');await wait(620);
    cabf.classList.remove('open');speak(level?8:7);await wait(800);
    level=1-level;O.classList.toggle('upstairs',!!level);upper.inert=!level;await wait(2500);
    cabf.classList.add('open');await wait(700);man.classList.remove('in');await wait(560);
    goal=LIFT-(vw<=900?210:330);riding=false;O.classList.remove('riding');cur=-2;go();
  }
  const go=()=>{if(!id){last=performance.now();id=requestAnimationFrame(tick)}};
  const px=e=>e.clientX-O.getBoundingClientRect().left;
  man.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(riding)return;used=true;held=px(e);man.setPointerCapture(e.pointerId);man.classList.add('held');go()});
  man.addEventListener('pointermove',e=>{if(held!=null){held=px(e);go()}});
  const free=()=>{if(held==null)return;held=null;goal=x;man.classList.remove('held')};
  man.addEventListener('pointerup',free);man.addEventListener('pointercancel',free);
  O.addEventListener('click',e=>{if(riding||e.target.closest('a,button,.man,.talk-box'))return;used=true;goal=clamp(px(e)+cam,50,WW-50);go()});
  const halt=()=>{if(key){key=0;goal=x}};
  document.querySelectorAll('[data-walk]').forEach(b=>{const d=+b.dataset.walk;
    b.addEventListener('pointerdown',()=>{if(riding)return;used=true;key=d;go()});['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,halt));
    b.addEventListener('click',e=>{if(e.detail===0&&!riding){used=true;goal=clamp(x+d*160,50,WW-50);go()}})});
  addEventListener('keydown',e=>{if(!vis||!/^Arrow(Left|Right)$/.test(e.key)||e.target.closest('input,textarea'))return;e.preventDefault();if(riding)return;used=true;key=e.key==='ArrowLeft'?-1:1;go()});
  addEventListener('keyup',e=>{if(/^Arrow/.test(e.key))halt()});addEventListener('blur',halt);
  addEventListener('resize',()=>{vw=O.clientWidth;draw()});
  new IntersectionObserver(([e])=>{vis=e.isIntersecting;guide.classList.toggle('off',e.isIntersecting);if(vis)go()},{threshold:.35}).observe(O);
  speak(-1);draw();
}

/* contact form (EmailJS) */
const EJ={key:'aT7XNkika4wBXUWdv',service:'service_oiapt7g',template:'template_lq6fwse'};
{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';s.async=true;s.onload=()=>emailjs.init({publicKey:EJ.key});document.head.append(s)}
$('#form').onsubmit=async e=>{
  e.preventDefault();
  const f=e.target,v=Object.fromEntries(new FormData(f)),b=f.querySelector('button'),n=$('#note');
  const m={name:v.name,email:v.email,company:v.company||'Not given',message:v.message,from_name:v.name,from_email:v.email,reply_to:v.email,title:'Portfolio contact from '+v.name+(v.company?' ('+v.company+')':'')};
  if(!window.emailjs){location.href='mailto:showrovghoshroy@gmail.com?subject='+encodeURIComponent(m.title)+'&body='+encodeURIComponent(`Name: ${m.name}\nEmail: ${m.email}\nCompany: ${m.company}\n\n${m.message}`);return}
  b.disabled=true;b.textContent='Sending…';n.className='full';n.textContent='';
  try{await emailjs.send(EJ.service,EJ.template,m);f.reset();n.classList.add('ok');n.textContent='Message sent. I usually reply within a day.'}
  catch(err){console.error(err);n.classList.add('bad');n.textContent='Message not sent. Email showrovghoshroy@gmail.com instead.'}
  b.disabled=false;b.textContent='Send message';
};
