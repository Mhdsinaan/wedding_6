import { useEffect, useRef, useState } from 'react';

export const weddingDate = new Date('2027-02-20T10:30:00+05:30');

function heart(c,w,h) {
  c.beginPath(); c.moveTo(w*.5,h*.2);
  c.bezierCurveTo(w*.28,-h*.01,w*.04,h*.07,w*.04,h*.4);
  c.bezierCurveTo(w*.04,h*.67,w*.28,h*.88,w*.5,h*.98);
  c.bezierCurveTo(w*.72,h*.88,w*.96,h*.67,w*.96,h*.4);
  c.bezierCurveTo(w*.96,h*.07,w*.72,-h*.01,w*.5,h*.2);
  c.closePath();
}
export function ScratchDate() {
  const canvas = useRef(null);
  const down = useRef(false);
  const moves = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [sparkles, setSparkles] = useState([]);
  const timer = useRef(null);
  useEffect(() => {
    const c = canvas.current, ctx = c.getContext('2d',{willReadFrequently:true}), w=c.width,h=c.height;
    const g=ctx.createLinearGradient(40,20,w-40,h);
    g.addColorStop(0,'#b79860');g.addColorStop(.47,'#e2cf9e');g.addColorStop(1,'#9a7942');
    heart(ctx,w,h);ctx.fillStyle=g;ctx.fill();
    ctx.save();ctx.clip();
    for(let i=0;i<2400;i++){
      const a=Math.sin(i*191.4)*10000,b=Math.sin(i*391.1)*10000;
      ctx.fillStyle=i%3===0?'#faf0d566':'#664f3433';
      ctx.fillRect((a-Math.floor(a))*w,(b-Math.floor(b))*h,1.4,1.4);
    }
    ctx.restore();ctx.textAlign='center';ctx.font='italic 43px Georgia';ctx.fillStyle='#4c3c26';ctx.fillText('Scratch Me',w/2,h*.52);
    return () => clearTimeout(timer.current);
  },[]);
  function reveal() {
    if(revealed)return;
    setRevealed(true);
    setSparkles(Array.from({length:22},(_,i)=>({
      char:i%3===0?'♡':'✦',
      style:{'--tx':Math.cos(i/22*Math.PI*2)*(65+Math.random()*130)+'px','--ty':Math.sin(i/22*Math.PI*2)*(65+Math.random()*160)+'px','--delay':Math.random()*.15+'s'}
    })));
    timer.current=setTimeout(()=>setSparkles([]),1500);
  }
  function scratchAt(e) {
    if(revealed)return;
    const c=canvas.current,ctx=c.getContext('2d'),w=c.width,h=c.height,rect=c.getBoundingClientRect();
    const x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height;
    ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(x,y,48,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation='source-over';
    if(++moves.current%7===0){
      const px=ctx.getImageData(0,0,w,h).data;let solid=0;
      for(let i=3;i<px.length;i+=16)if(px[i]>20)solid++;
      if(solid/(w*h/4)<.39)reveal();
    }
  }
  return <>
    <div className={'scratch-wrap'+(revealed?' revealed':'')} id="scratchWrap">
      <div className="reveal-text"><span>OUR FOREVER BEGINS</span><strong>20</strong>February 2027</div>
      <canvas id="scratch" ref={canvas} width={600} height={520} aria-hidden="true"
        onPointerDown={e=>{down.current=true;e.currentTarget.setPointerCapture(e.pointerId);scratchAt(e)}}
        onPointerMove={e=>{if(down.current)scratchAt(e)}}
        onPointerUp={()=>{down.current=false}}
        onPointerCancel={()=>{down.current=false}}/>
    </div>
    {!revealed&&<button className="text-btn" id="revealButton" onClick={reveal}>Tap to reveal instead</button>}
    <div id="sparkles" aria-hidden="true">{sparkles.map((s,i)=><span className="spark" key={i} style={s.style}>{s.char}</span>)}</div>
  </>;
}
function timeLeft(){
  const n=Math.max(0,Math.floor((weddingDate-Date.now())/1000));
  return [Math.floor(n/86400),Math.floor(n%86400/3600),Math.floor(n%3600/60),n%60];
}
export function Countdown(){
  const [time,setTime]=useState(timeLeft);
  useEffect(()=>{const interval=setInterval(()=>setTime(timeLeft()),1000);return()=>clearInterval(interval)},[]);
  return <div className="countdown" aria-label="Countdown to wedding">{['DAYS','HRS','MIN','SEC'].map((label,i)=><div key={label}><strong id={['days','hours','minutes','seconds'][i]}>{String(time[i]).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>;
}
export function saveCalendar(){
  const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Zynex//Royal Demo//EN','BEGIN:VEVENT','UID:daniel-anna-demo-20270220@zynex-demo','DTSTAMP:20261223T000000Z','DTSTART:20270220T050000Z','DTEND:20270220T090000Z','SUMMARY:Daniel & Anna - Sample Wedding','DESCRIPTION:Illustrative wedding invitation demo.','LOCATION:Sample venue, Kochi, Kerala','END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n';
  const u=URL.createObjectURL(new Blob([data],{type:'text/calendar'}));
  const a=document.createElement('a');a.href=u;a.download='Daniel-Anna-Sample-Wedding.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);
}
export function ShareButton(){
  const [label,setLabel]=useState('Share Invitation');
  async function share(){
    try{
      if(navigator.share){await navigator.share({title:'Daniel & Anna – Wedding Invitation Demo',url:location.href});return}
      await navigator.clipboard.writeText(location.href);setLabel('Link copied');
    }catch(e){if(e.name!=='AbortError')setLabel('Copy this page URL')}
  }
  return <button id="share" className="pill" onClick={share}>{label}</button>;
}
const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,659.25,493.88,587.33,698.46,587.33];
export function MusicButton(){
  const audio=useRef(null),timer=useRef(null),playing=useRef(false);
  const [active,setActive]=useState(false);
  function tune(){
    if(!playing.current)return;
    const c=audio.current,now=c.currentTime;
    melody.forEach((freq,i)=>{
      const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=freq;
      const t=now+i*.48;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.028,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+.65);
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.7);
    });
    timer.current=setTimeout(tune,melody.length*.48*1000);
  }
  async function toggle(){
    if(!playing.current){
      try{audio.current??=new (window.AudioContext||window.webkitAudioContext)();await audio.current.resume();playing.current=true;setActive(true);tune()}catch{setActive(false)}
    }else{playing.current=false;clearTimeout(timer.current);await audio.current.suspend();setActive(false)}
  }
  useEffect(()=>()=>{playing.current=false;clearTimeout(timer.current);audio.current?.close()},[]);
  return <button id="music" aria-label={active?'Pause music':'Play music'} className="floating music" type="button" aria-pressed={active} onClick={toggle}>{active?'Ⅱ':'♫'}</button>;
}

import photo1 from './assets/couple-1.jpg';
import photo2 from './assets/couple-2.jpg';
import photo3 from './assets/couple-3.jpg';
import photo4 from './assets/couple-4.jpg';
import photo5 from './assets/couple-5.jpg';
import photo6 from './assets/couple-6.jpg';
const photos=[
  {src:photo1,caption:'Garden Portrait',alt:'Daniel and Anna holding hands in a lush Kerala garden'},
  {src:photo2,caption:'A Quiet Moment',alt:'Daniel and Anna smiling together in warm light'},
  {src:photo3,caption:'Church Wedding',alt:'The couple outside a traditional Kerala church'},
  {src:photo4,caption:'Golden Hour',alt:'The couple walking among palms'},
  {src:photo5,caption:'Our Promise',alt:'The bride and groom beneath an ivory floral arch'},
  {src:photo6,caption:'Together Always',alt:'The couple on a Kerala heritage veranda'},
];
export function Gallery() {
  const dialog=useRef(null);
  const [selected,setSelected]=useState(null);
  useEffect(()=>{if(selected&&!dialog.current.open)dialog.current.showModal()},[selected]);
  const close=()=>dialog.current.close();
  return <section className="section gallery-section" id="gallery">
    <div className="orn"><span>❦</span></div><p className="kicker">OUR LOVE STORY</p>
    <h2>Beautiful Moments</h2><p className="body-copy">A little glimpse of our journey together.</p>
    <div className="photo-grid">{photos.map(photo=><button type="button" key={photo.src} className="gallery-photo" data-tilt aria-label={'View '+photo.caption} onClick={()=>setSelected(photo)}><img src={photo.src} alt={photo.alt} width={600} height={600} loading="lazy"/><span>{photo.caption}</span></button>)}</div>
    <small className="gallery-note">Illustrative AI-generated couple photos for this demo.</small>
    <dialog className="photo-dialog" ref={dialog} aria-label="Wedding gallery image" onClose={()=>setSelected(null)} onClick={e=>{if(e.target===dialog.current)close()}}>
      <button type="button" className="photo-close" aria-label="Close photo" onClick={close}>×</button>
      {selected&&<><img src={selected.src} alt={selected.alt}/><p>{selected.caption}</p></>}
    </dialog>
  </section>;
}
