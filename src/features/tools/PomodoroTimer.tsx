import { useEffect, useState } from 'react';
const presets=[{label:'25 / 5',work:25,rest:5},{label:'50 / 10',work:50,rest:10}];
export default function PomodoroTimer(){
 const [work,setWork]=useState(25),[rest,setRest]=useState(5),[isBreak,setIsBreak]=useState(false),[seconds,setSeconds]=useState(1500),[running,setRunning]=useState(false);
 useEffect(()=>{if(!running)return;const id=window.setInterval(()=>setSeconds(v=>{if(v<=1){setRunning(false);setIsBreak(b=>!b);return 0;}return v-1;}),1000);return()=>window.clearInterval(id);},[running]);
 const select=(w:number,r:number)=>{setWork(w);setRest(r);setIsBreak(false);setRunning(false);setSeconds(w*60);};
 const reset=()=>{setRunning(false);setSeconds((isBreak?rest:work)*60);};
 const format=(n:number)=>`${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;
 return <section className="panel" aria-label="Pomodoro timer">
 <div style={{display:'flex',justifyContent:'center',gap:10,flexWrap:'wrap'}}>{presets.map(p=><button className="tool-button secondary" key={p.label} onClick={()=>select(p.work,p.rest)}>{p.label}</button>)}</div>
 <div className="timer-display" role="timer">{format(seconds)}</div><p style={{textAlign:'center',color:'var(--muted)'}}>{isBreak?'Break':'Focus session'} · {work} min focus / {rest} min break</p>
 <div style={{display:'flex',justifyContent:'center',gap:12,flexWrap:'wrap'}}><button className="tool-button" onClick={()=>setRunning(v=>!v)}>{running?'Pause':'Start'}</button><button className="tool-button secondary" onClick={reset}>Reset</button><button className="tool-button secondary" onClick={()=>{setIsBreak(v=>!v);setRunning(false);setSeconds((isBreak?work:rest)*60);}}>Switch phase</button></div>
 <div style={{display:'flex',justifyContent:'center',gap:12,marginTop:24,flexWrap:'wrap'}}>
 <label>Focus minutes <input className="tool-input" type="number" min="1" max="180" value={work} onChange={e=>select(Math.max(1,Math.min(180,Number(e.target.value)||1)),rest)}/></label>
 <label>Break minutes <input className="tool-input" type="number" min="1" max="60" value={rest} onChange={e=>select(work,Math.max(1,Math.min(60,Number(e.target.value)||1)))}/></label></div></section>;
}
