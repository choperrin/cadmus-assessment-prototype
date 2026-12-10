import { useState } from 'react'
import { ChevronLeft,ChevronRight,Grid3X3,Info,MessagesSquare,Globe,Tag } from 'lucide-react'
import { Assurance,Similarity } from './TeacherEvidence'
import { criteria,words } from './model'
import { type Submission } from './teacherData'

const performanceLevels=[['Fail',0],['Pass',.5],['Credit',.65],['Distinction',.75],['High distinction',1]] as const

function SubmissionTime({iso}:{iso:string}){
 const date=new Date(iso)
 const zone=Intl.DateTimeFormat('en-AU',{timeZoneName:'shortOffset'}).formatToParts(date).find(part=>part.type==='timeZoneName')?.value
 const day=date.toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'})
 const time=date.toLocaleTimeString('en-AU',{hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase()
 return <time dateTime={iso}>{day} {time}<br/>{zone}</time>
}
export type MarkDraft={grade:string;feedback:string;reason:string;scores:Record<string,number>}
type Props={row:Submission;rows:Submission[];select:(id:number)=>void;back:()=>void;draft:MarkDraft;change:(fields:Partial<MarkDraft>)=>void;done:()=>void;references:string}
export function CadmusMarker({row,rows,select,back,draft,change,done,references}:Props){
 const [tab,setTab]=useState('Marking')
 const index=rows.findIndex(r=>r.id===row.id)
 function navigate(id:number){select(id)}
 function rate(name:string,value:number){
  const scores={...draft.scores,[name]:value}
  change({scores,grade:String(Object.values(scores).reduce((sum,n)=>sum+n,0))})
 }
 return <section className="classic-marker"><header className="marker-top">
 <button className="edu-back" onClick={back} aria-label="Back to submissions"><ChevronLeft size={17}/><img src={import.meta.env.BASE_URL + 'cadmus-feather.png'} alt=""/></button>
 <h1>Melbourne architecture essay</h1>
 <select aria-label="Select student" value={row.id} onChange={e=>navigate(Number(e.target.value))}>{rows.map(r=><option key={r.id} value={r.id}>{r.group} – {r.name}</option>)}</select>
 <button aria-label="Previous student" disabled={index<1} onClick={()=>navigate(rows[index-1].id)}><ChevronLeft size={16}/></button><small>{index+1}/{rows.length}</small>
 <button aria-label="Next student" disabled={index>=rows.length-1} onClick={()=>navigate(rows[index+1].id)}><ChevronRight size={16}/></button>
 <button className="next-student" disabled={index>=rows.length-1} onClick={()=>navigate(rows[index+1].id)}>Next student</button><span className="universal"><Globe size={14}/> Universal view</span></header>
 <div className="marker-body"><div className="marker-document"><div className="award-strip"><span>Latest Final Submission</span><span className="strip-similarity"><Similarity value={row.similarity}/> Similarity score</span><small>{criteria.length-Object.keys(draft.scores).length} criteria unmarked</small><label>Awarded points <input aria-label="Mark out of 100" type="number" min="0" max="100" value={draft.grade} placeholder="—" onChange={e=>change({grade:e.target.value})}/> / 100</label></div>
 <article className="marker-paper"><h2>Federation Square and public life</h2><small>{row.name}</small>{row.essay.split(/\n\s*\n/).map((p,i)=><p key={i}>{p}</p>)}{references&&<><h3>References</h3><p>{references}</p></>}</article></div>
 <aside className="marker-rail"><nav aria-label="Marker tools">{[['Information',Info],['Marking',Grid3X3],['Feedback',MessagesSquare]].map(([name,Icon])=>{const TabIcon=Icon as typeof Info;return <button key={String(name)} aria-pressed={tab===name} onClick={()=>{setTab(String(name))}}><TabIcon size={17}/>{String(name)}</button>})}</nav>
 <div className="rail-content">
 {tab==='Marking'&&<Assurance row={row} collapsibleHistory/>}
 {tab==='Information'&&<section className="submission-info" aria-label="Submission details">

  <dl>
   <div><dt>Submitted on</dt><dd><SubmissionTime iso={row.submitted}/></dd></div>
   <div><dt>Word count</dt><dd>Total - {words(row.essay)} words</dd></div>
   {row.extension&&<div><dt>Extension date</dt><dd>{row.extension}</dd></div>}
   <div className="info-tags"><dt>Tags</dt><dd><Tag size={16} aria-hidden="true"/>{row.tag==='Untagged'?<span className="sr-only">No tags</span>:row.tag}</dd></div>
  </dl>
 </section>}
 {tab==='Marking'&&<section className="marker-rubric" aria-labelledby="rubric-heading"><h3 id="rubric-heading" className="criteria-heading">Rubric criteria</h3>
 {criteria.map(c=><section className="rubric-criterion" key={c.name}><header><strong>{c.name}</strong><b>{draft.scores[c.name]??'—'} / {c.weight}</b></header><p>{c.guide}</p><div className="rating-scale">{performanceLevels.map(([level,fraction])=>{const value=Math.round(c.weight*fraction);return <button key={level} title={level+' · '+value+' points'} aria-pressed={draft.scores[c.name]===value} onClick={()=>rate(c.name,value)}><i/>{level}</button>})}</div><button className="edu-btn" onClick={()=>{setTab('Feedback');}}>+ Add comment</button></section>)}</section>}
 {tab==='Feedback'&&<div className="feedback-form"><label>Feedback<textarea className="input" value={draft.feedback} onChange={e=>change({feedback:e.target.value})}/></label><label>Process evidence used (optional)<textarea className="input" value={draft.reason} onChange={e=>change({reason:e.target.value})}/></label></div>}
 </div>{tab!=='Information'&&<footer className="mark-finish"><small>{Object.keys(draft.scores).length} of {criteria.length} criteria scored</small><button className="primary" disabled={Object.keys(draft.scores).length!==criteria.length||!draft.grade.trim()||Number(draft.grade)<0||Number(draft.grade)>100} onClick={done}>Done marking</button></footer>}</aside></div></section>
}

