import { useState,useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import { Student } from './Student'
import { Educator } from './Educator'
import { Brief,Modal } from './ui'
import { dayKey,initial } from './model'
import './style.css'
import './cadmus.css'
if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type==='reload' && location.hash==='#educator') {
 history.replaceState(null,'','#student')
}
function App(){
 const [d,update]=useState(()=>({...initial})),[role,setRole]=useState(location.hash==='#educator'?'educator':'student'),[modal,setModal]=useState('')
 useEffect(()=>{const sync=()=>{setRole(location.hash==='#educator'?'educator':'student');scrollTo(0,0)};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
 useEffect(()=>{if(role!=='student'||d.submitted)return;const visitDay=dayKey(new Date());update(v=>({...v,sessions:v.sessions+1,dailySessions:{...v.dailySessions,[visitDay]:(v.dailySessions[visitDay]||0)+1}}));let active=0;const timer=setInterval(()=>{if(!document.hidden&&document.hasFocus()){active++;if(active===60){const day=dayKey(new Date());update(v=>({...v,minutes:v.minutes+1,dailyMinutes:{...v.dailyMinutes,[day]:(v.dailyMinutes[day]||0)+1}}));active=0}}},1000);return()=>clearInterval(timer)},[role,d.submitted])
 const student=role==='student'
 return <><main className={student?'student-env':'teacher-env'}>{student?<Student d={d} update={update} educator={()=>{location.hash='educator'}}/>:<Educator d={d.previousFinal||d} update={fn=>update(v=>v.previousFinal?{...v,previousFinal:fn(v.previousFinal)}:fn(v))}/>}</main><footer className="demo-controls"><span>Prototype</span><a href="#student">Student</a><a href="#educator">Educator</a><button onClick={()=>setModal('Start a new attempt?')}>Reset demo</button></footer>{modal&&<Modal title={modal} onClose={()=>setModal('')}>{modal==='Assessment brief'?<Brief/>:<><p>Restart with the sample draft and clear this attempt’s activity and feedback.</p><button className="primary" onClick={()=>{update({...initial});location.hash='student';setModal('');setTimeout(()=>location.reload(),100)}}>Reset to sample draft</button></>}</Modal>}</>
}
createRoot(document.getElementById('root')!).render(<App/>)

