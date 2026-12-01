import { useEffect,useState } from 'react';
export function SleepPlanner(){
 const [wake,setWake]=useState('07:00'),[latency,setLatency]=useState(15);
 const values=[9,8.5,8,7.5,7].map(hours=>{const [h,m]=wake.split(':').map(Number);const n=(h*60+m-Math.round(hours*60)-latency+2880)%1440;return {hours,time:`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`};});
 return <section className="panel"><label>Target wake-up <input className="tool-input" type="time" value={wake} onChange={e=>setWake(e.target.value)}/></label> <label>Time to fall asleep (minutes) <input className="tool-input" type="number" min="0" max="120" value={latency} onChange={e=>setLatency(Math.max(0,Math.min(120,Number(e.target.value)||0)))}/></label><h2>Suggested bedtimes by duration</h2><div className="card-grid">{values.map(v=><div className="product-card" key={v.hours}><strong style={{fontSize:28}}>{v.time}</strong><p>{v.hours} hours in bed</p></div>)}</div><p className="copy">Duration estimates only. Sleep needs vary; this planner does not assume fixed 90-minute cycles.</p></section>;
}
export function BreathingPacer(){
 const modes=[{name:'Box breathing',phases:[['Inhale',4],['Hold',4],['Exhale',4],['Hold',4]]},{name:'Slow breathing',phases:[['Inhale',5.5],['Exhale',5.5]]},{name:'4–7–8 breathing',phases:[['Inhale',4],['Hold',7],['Exhale',8]]}] as const;
 const [mode,setMode]=useState(0),[phase,setPhase]=useState(0),[left,setLeft]=useState(4),[active,setActive]=useState(false),pattern=modes[mode];
 useEffect(()=>{setActive(false);setPhase(0);setLeft(pattern.phases[0][1]);},[mode]);
 useEffect(()=>{if(!active)return;const id=window.setInterval(()=>setLeft(v=>{if(v<=0.1){const next=(phase+1)%pattern.phases.length;setPhase(next);return pattern.phases[next][1];}return Math.round((v-.1)*10)/10;}),100);return()=>window.clearInterval(id);},[active,phase,pattern]);
 return <section className="panel" style={{textAlign:'center'}}><label>Pattern <select className="tool-input" value={mode} onChange={e=>setMode(Number(e.target.value))}>{modes.map((p,i)=><option value={i} key={p.name}>{p.name}</option>)}</select></label><div className="timer-display" style={{fontSize:48}}>{pattern.phases[phase][0]} · {Math.ceil(left)}s</div><button className="tool-button" onClick={()=>setActive(v=>!v)}>{active?'Pause':'Start breathing'}</button> <button className="tool-button secondary" onClick={()=>{setActive(false);setPhase(0);setLeft(pattern.phases[0][1]);}}>Reset</button><p className="copy">Keep the pace comfortable. Stop if you feel dizzy or uncomfortable.</p></section>;
}
export function MeditationTimer(){
 const [minutes,setMinutes]=useState(10),[left,setLeft]=useState(600),[active,setActive]=useState(false);
 useEffect(()=>{if(!active)return;const id=window.setInterval(()=>setLeft(v=>{if(v<=1){setActive(false);return 0;}return v-1;}),1000);return()=>window.clearInterval(id);},[active]);
 const choose=(n:number)=>{setMinutes(n);setLeft(n*60);setActive(false);};
 return <section className="panel"><div style={{display:'flex',justifyContent:'center',gap:10,flexWrap:'wrap'}}>{[5,10,15,20,30,45].map(n=><button className="tool-button secondary" key={n} onClick={()=>choose(n)}>{n} min</button>)}</div><div className="timer-display">{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</div><div style={{textAlign:'center'}}><button className="tool-button" onClick={()=>{if(left===0)setLeft(minutes*60);setActive(v=>!v);}}>{active?'Pause':left===0?'Restart':'Start session'}</button> <button className="tool-button secondary" onClick={()=>{setActive(false);setLeft(minutes*60);}}>Reset</button></div></section>;
}
