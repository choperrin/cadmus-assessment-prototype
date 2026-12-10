import type { Submission } from './teacherData'
import { filterValue,formatSubmission } from './teacherData'

export function Confidence({value}:{value:string}){return <span className="assurance-badge" data-level={value}>{value}</span>}
export function Similarity({value}:{value:number}){return <span className="similarity-value"><i style={{background:['#48aa80','#e2ae42','#e98646','#da6271'][Math.min(3,Math.floor(value/25))]}}/>{value}%</span>}
const eventTypes=[
 {kind:'Paste',label:'Paste',color:'#0062D6'},
 {kind:'Coach',label:'AI coach request',color:'#C84C00'},
 {kind:'Revision',label:'Revision',color:'#00805B'},
 {kind:'Submission',label:'Submission',color:'#A01776'},
]
function WritingHistory({row}:{row:Submission}){
 const events=[...row.events].sort((a,b)=>a.time.localeCompare(b.time))
 const end=new Date(row.submitted)
 const start=new Date(end)
 start.setDate(start.getDate()-6)
 const first=events[0]&&new Date(events[0].time)
 if(first&&first<start)start.setTime(first.getTime())
 const ordinal=(d:Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
 const span=ordinal(end)-ordinal(start)+1
 const short=(d:Date)=>d.toLocaleDateString('en-AU',{day:'numeric',month:'short'})
 const bins=Array.from({length:7},(_,i)=>{
  const bucketStart=Math.ceil(span*i/7),bucketEnd=Math.ceil(span*(i+1)/7)-1
  const date=new Date(start);date.setDate(date.getDate()+bucketStart)
  const last=new Date(start);last.setDate(last.getDate()+bucketEnd)
  const items=events.filter(e=>{const n=ordinal(new Date(e.time))-ordinal(start);return n>=bucketStart&&n<=bucketEnd})
  return {label:bucketEnd===bucketStart?short(date):short(date)+'–'+short(last),items}
 })
 const max=Math.max(1,...bins.map(b=>b.items.length))
 return <><p className="coverage">Recorded in Cadmus. This assessment permits drafting elsewhere and using AI for feedback.</p>
 <figure className="interaction-chart"><figcaption>Recorded interactions</figcaption><div className="interaction-bars">{bins.map(bin=>{
  const counts=eventTypes.map(t=>({...t,count:bin.items.filter(e=>e.kind===t.kind).length}))
  const description=bin.label+' · '+(counts.filter(t=>t.count).map(t=>t.label+' × '+t.count).join(', ')||'No recorded interactions')
  return <div key={bin.label} role="img" title={description} aria-label={description}><small>{bin.items.length||'–'}</small>{counts.filter(t=>t.count).map(t=><i key={t.kind} data-event={t.kind} style={{height:(t.count/max*35)+'px',backgroundColor:t.color}}/>)}<time>{bin.label}</time></div>
 })}</div><div className="event-key">{eventTypes.filter(t=>events.some(e=>e.kind===t.kind)).map(t=><span key={t.kind}><i data-event={t.kind} style={{backgroundColor:t.color}}/>{t.label}</span>)}</div></figure>
 <ol className="event-timeline">{events.map((e,i)=>{const type=eventTypes.find(t=>t.kind===e.kind);return <li key={i} style={{borderColor:type?.color}}><strong>{type?.label||e.kind}</strong><time dateTime={e.time}>{formatSubmission(e.time)}</time><p>{e.detail}</p></li>})}</ol></>
}
export function Assurance({row,collapsibleHistory=false}:{row:Submission;collapsibleHistory?:boolean}){
 const resource=filterValue(row,'Resources accessed')
 const resourceStatus=row.live?'Unknown':resource==='Academic integrity'?'Yes':'No'
 return <section className="assurance-summary"><header><h3 className="evidence-heading">Learning assurance</h3><Confidence value={row.assurance}/></header>
 <dl>{[['Similarity',<Similarity value={row.similarity}/>],['Working process',row.process],['Time in Cadmus',row.minutes+' min'],['Sessions',row.sessions],['AI coach requests',row.requests],['Words pasted',row.pasted],['Access location',row.location],['Academic integrity resource viewed',<span className={resourceStatus==='No'?'resource-no':''}>{resourceStatus}</span>]].map(([label,value])=><div key={String(label)}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
 {collapsibleHistory?<details className="writing-history marker-history"><summary className="evidence-heading">Writing history</summary><WritingHistory row={row}/></details>:<section className="writing-history"><h3 className="evidence-heading">Writing history</h3><WritingHistory row={row}/></section>}
 </section>
}
