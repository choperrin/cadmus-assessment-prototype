import { ReleasedResult,type Visibility } from './ReleasedResult'
import { useEffect,useLayoutEffect,useRef,useState,type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { ChevronLeft,ChevronRight,MoreHorizontal,Search,Filter,X } from 'lucide-react'
import { Assurance,Confidence,Similarity } from './TeacherEvidence'
import { CadmusMarker,type MarkDraft } from './CadmusMarker'
import { submissions,filterValue,filters,groups,formatSubmission,type Submission } from './teacherData'
import type { RecordData } from './model'
import './educator.css'

type Props={d:RecordData;update:(fn:(d:RecordData)=>RecordData)=>void}
type Changes=Partial<Pick<Submission,'group'|'extension'|'grade'>>&{question?:string;released?:boolean}
type Action='Overview'|'Writing history'|'Contact student'|'Manage extension'|'Change marking group'
export function Educator({d,update}:Props){
 const [search,setSearch]=useState(''),[chosen,setChosen]=useState<Record<string,string>>({}),[sort,setSort]=useState(''),[page,setPage]=useState(0)
 const [id,setId]=useState<number|null>(null),[mark,setMark]=useState(false),[action,setAction]=useState<Action>('Overview')
 const [changes,setChanges]=useState<Record<number,Changes>>({}),[drafts,setDrafts]=useState<Record<number,MarkDraft>>({})
 const [menu,setMenu]=useState<{id:number;x:number;y:number}|null>(null),[input,setInput]=useState(''),[message,setMessage]=useState('')
 const [moderation,setModeration]=useState<'overview'|'review'|'released'|'student'|null>(null)
 const [visibility,setVisibility]=useState<Visibility>('Marks and comments')
 const [more,setMore]=useState(false)
 useEffect(()=>{
  if(!menu)return
  const close=()=>setMenu(null)
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')close()}
  window.addEventListener('click',close);window.addEventListener('keydown',escape)
  window.addEventListener('resize',close)
  return ()=>{window.removeEventListener('click',close);window.removeEventListener('keydown',escape);window.removeEventListener('resize',close)}
 },[menu])
 const rows=submissions(d).map(row=>({...row,...changes[row.id]}))
 const found=rows.filter(r=>[r.name,r.identifier,r.email].some(v=>v.toLowerCase().includes(search.toLowerCase()))&&Object.entries(chosen).every(([k,v])=>!v||filterValue(r,k)===v||(k==='Submission status'&&v==='Submitted')))
 if(sort)found.sort((a,b)=>sort==='Student'?a.name.localeCompare(b.name):sort==='Similarity'?b.similarity-a.similarity:sort==='Grade'?Number(b.grade)-Number(a.grade):b.submitted.localeCompare(a.submitted))
 const currentPage=Math.min(page,Math.max(0,Math.ceil(found.length/10)-1))
 const row=rows.find(r=>r.id===id)
 const lastReviewedId=useRef<number|null>(null)
 useLayoutEffect(()=>{if(id!==null)lastReviewedId.current=id},[id])
 const dockRow=row??rows.find(r=>r.id===lastReviewedId.current)
 const dockOpen=Boolean(row&&!moderation)
 function closeReview(){
  document.getElementById('student-name-'+id)?.focus({preventScroll:true})
  setId(null)
 }
 const marked=rows.filter(r=>r.grade).length
 function filter(key:string,value:string){setChosen(old=>({...old,[key]:value}));setPage(0);setId(null)}
 function select(r:Submission,next:Action='Overview'){
  setId(r.id);setAction(next);setMessage('');setMenu(null)
  setInput(next==='Manage extension'?r.extension:next==='Change marking group'?r.group:changes[r.id]?.question??(r.live?d.question:''))
 }
 function patch(fields:Changes){if(row)setChanges(old=>({...old,[row.id]:{...old[row.id],...fields}}))}
 const pendingRowFocus=useRef<number|null>(null)
 useLayoutEffect(()=>{
  if(pendingRowFocus.current===null)return
  document.getElementById('student-name-'+pendingRowFocus.current)?.focus()
  pendingRowFocus.current=null
 },[id,page])
 function navigateStudents(e:ReactKeyboardEvent<HTMLElement>){
  if(menu||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowUp','ArrowDown'].includes(e.key))return
  const target=e.target as HTMLElement
  if(target.closest('input,textarea,select,[contenteditable=true]'))return
  const tableRow=target.closest<HTMLElement>('tr[data-student]')
  if(!tableRow&&!target.closest('.student-dock'))return
  const position=found.findIndex(r=>r.id===(tableRow?Number(tableRow.dataset.student):id))
  if(position<0)return
  e.preventDefault()
  const index=position+(e.key==='ArrowDown'?1:-1)
  if(!found[index])return
  pendingRowFocus.current=found[index].id
  select(found[index])
  setPage(Math.floor(index/10))
 }
 function openMarker(r:Submission){select(r);setMark(true)}
 function control(key:string){return <select key={key} aria-label={key} value={chosen[key]||''} onChange={e=>filter(key,e.target.value)}><option value="">{key}</option>{filters[key].map(v=><option key={v}>{v}</option>)}</select>}
 const graded=rows.filter(r=>r.grade!=='')
 const released=(r:Submission)=>Boolean(changes[r.id]?.released||(r.live&&d.released))
 function backToList(){setModeration(null);setMark(false)}
 const draft=row ? drafts[row.id]??{grade:row.grade,feedback:row.live?d.feedback:'',reason:row.live?d.evidenceReason||'':'',scores:row.live?d.rubricScores||{}:{}} : undefined
 if(mark&&row&&draft){
  return <CadmusMarker row={row} rows={found.length?found:rows} select={setId} back={()=>{setMark(false);setAction('Overview');setMessage('');const pos=found.findIndex(r=>r.id===id);if(pos>=0)setPage(Math.floor(pos/10))}}
   draft={draft} change={fields=>setDrafts(old=>({...old,[row.id]:{...draft,...fields}}))}
   references={row.live?d.references||'':''} done={()=>{patch({grade:draft.grade});setMark(false);setVisibility('Marks and comments');setModeration('overview');setSearch('')}}/>
 }
 return <div className="educator-page"><header className="workbar educator-workbar"><nav aria-label="Educator workspace"><img className="cadmus-feather" src={import.meta.env.BASE_URL + 'cadmus-feather.png'} alt="Cadmus" width="21" height="21"/><a href="#educator" aria-current="page" onClick={()=>setId(null)}>Assessments</a></nav></header><section onKeyDown={navigateStudents} className={'teacher-home merged-home review-layout'+(row&&!moderation?' is-docked':'')}><div className="cohort-workspace"><div className="cohort-content"><header className="teacher-title">Melbourne architecture essay</header>
 <div className="teacher-tabs">{['Instructions','Progress','Drafts','Marking','Moderation','Insights'].map(t=><span key={t} aria-current={t===(moderation?'Moderation':'Marking')?'page':undefined}>{['Marking','Moderation'].includes(t)?<button onClick={()=>{setMenu(null);setModeration(t==='Moderation'?'overview':null)}}>{t}</button>:t}</span>)}</div>
 {moderation?<><div className="stats"><div><b>{graded.length?(graded.reduce((sum,r)=>sum+Number(r.grade),0)/graded.length).toFixed(1):'—'}</b><small>Average score / 100</small></div><div><b>{graded.length?Math.max(...graded.map(r=>Number(r.grade))):'—'}</b><small>Highest score / 100</small></div><div><b>{graded.length?Math.min(...graded.map(r=>Number(r.grade))):'—'}</b><small>Lowest score / 100</small></div><div><b>{graded.filter(released).length}/{graded.length}</b><small>Feedback released</small></div></div>
 <div className="class-list"><h2>Student marks</h2><div className="edu-controls"><label className="edu-search"><Search size={14}/><input aria-label="Search marked students" placeholder="Name, ID or email" value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
 <div className="edu-table-scroll"><table><thead><tr>{['Student','Marking group','Final score','Final feedback',''].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{graded.filter(r=>[r.name,r.identifier,r.email].some(v=>v.toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>Number(b.id===id)-Number(a.id===id)).map(r=><tr key={r.id} data-selected={r.id===id}><td>{r.name}</td><td>{r.group}</td><td>{r.grade}/100</td><td>{released(r)?'Released':'Ready for release'}</td><td><button className="edu-btn" onClick={()=>{select(r);setVisibility(r.live&&d.visibility?d.visibility:'Marks and comments');setModeration(released(r)?'released':'review')}}>{released(r)?'View release':'Release feedback'}</button></td></tr>)}</tbody></table></div>{!graded.length&&<p>Marked submissions will appear here.</p>}</div>
 {row&&draft&&moderation!=='overview'&&<dialog className="release-dialog" ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>setModeration('overview')}><button className="edu-btn" onClick={()=>setModeration('overview')}>Close</button><article className="moderation-card">
   {moderation==='review'?<><h2>Review for release</h2><p>Marking complete for {row.name}. Review the result before sharing it.</p><strong>{draft.grade} / 100</strong>{draft.feedback&&<p>{draft.feedback}</p>}{draft.reason&&<p>{draft.reason}</p>}
   <label>What the student will see<select value={visibility} onChange={e=>setVisibility(e.target.value as Visibility)}>{['Marks and comments','Marks only','Comments only'].map(v=><option key={v}>{v}</option>)}</select></label>
   <div><button className="secondary" onClick={()=>{setModeration(null);setMark(true)}}>Back to marking</button><button className="primary" onClick={()=>{patch({grade:draft.grade,released:true});if(row.live)update(v=>({...v,grade:draft.grade,feedback:draft.feedback,evidenceReason:draft.reason,rubricScores:draft.scores,visibility,released:true}));setModeration('released')}}>Release final feedback</button></div></>:
   moderation==='released'?<><h2>Feedback released</h2><p>{row.name} can now open the assessment to see the result.</p><div><button className="primary" onClick={()=>{if(row.live){location.hash='student'}else setModeration('student')}}>View as {row.name.split(' ')[0]}</button><button className="secondary" onClick={backToList}>Back to submissions</button></div></>:
   <><small>Student view · {row.name}</small><ReleasedResult grade={draft.grade} scores={draft.scores} feedback={draft.feedback} reason={draft.reason} visibility={visibility}/><button className="secondary" onClick={backToList}>Back to submissions</button></>}
   </article></dialog>}</>:<>
 <div className="stats"><div><b>100%</b><small>Submission rate</small></div><div><b>{marked}</b><small>Marked submissions</small></div><div><b>{rows.length-marked}</b><small>Yet to be marked submissions</small></div><button onClick={()=>{setChosen({Assurance:'Unclear'});setPage(0);setSearch('');setId(null)}}><b>{rows.filter(r=>r.assurance==='Unclear').length}</b><small>Submissions with unclear assurance →</small></button></div>
 <div className="class-list"><h2>{rows.length-marked} submissions are unmarked</h2>
 <div className="edu-controls"><Filter size={15}/>{['Marking group','Submission status','Similarity','Grade','Tags','Assurance'].map(control)}<button className="edu-btn" aria-expanded={more} onClick={()=>setMore(!more)}>More filters</button>
 <label className="edu-search"><Search size={14}/><input aria-label="Search students" placeholder="Name, ID or email" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);setId(null)}}/></label></div>
 {more&&<div className="edu-controls">{['Access','Process','Engagement','Sessions','Pasting','Resources accessed','Progress','At risk','Operating system','Browser','Paste source','Transcription'].map(control)}<select aria-label="Sort submissions" value={sort} onChange={e=>{setSort(e.target.value);setPage(0)}}><option value="">Sort by</option>{['Student','Final submission','Similarity','Grade'].map(s=><option key={s}>{s}</option>)}</select></div>}
 {Object.values(chosen).some(Boolean)&&<button className="edu-link" onClick={()=>{setChosen({});setPage(0)}}>Clear filters</button>}
 <div className="edu-table-scroll"><table><thead><tr>{['Student','Final submission','Learning assurance','Similarity',...(chosen['Marking group']?['Marking group']:[]),'Grade',''].map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>
 {found.slice(currentPage*10,currentPage*10+10).map(r=><tr key={r.id} data-student={r.id} data-selected={r.id===id} onClick={e=>{
  if((e.target as HTMLElement).closest('button,a,input,select'))return
  select(r)
  document.getElementById('student-name-'+r.id)?.focus({preventScroll:true})
 }}><td><button id={'student-name-'+r.id} aria-pressed={r.id===id} aria-keyshortcuts="ArrowUp ArrowDown" className="student-name" onClick={()=>select(r)}>{r.name}</button></td><td>{formatSubmission(r.submitted)}{r.extension&&<small className="extension">Extension</small>}</td><td><button aria-label={'Review '+r.name+' assurance'} onClick={()=>select(r)}><Confidence value={r.assurance}/></button></td><td><Similarity value={r.similarity}/></td>{chosen['Marking group']&&<td>{r.group}</td>}<td><button className="grade-action" onClick={()=>openMarker(r)}>{r.grade?r.grade+'/100':'Mark'}</button></td><td><button className="edu-ellipsis" aria-label={'Actions for '+r.name} aria-expanded={menu?.id===r.id} onClick={e=>{e.stopPropagation();const rect=e.currentTarget.getBoundingClientRect();setMenu(menu?.id===r.id?null:{id:r.id,x:Math.max(4,Math.min(innerWidth-189,rect.right-185)),y:Math.max(4,Math.min(innerHeight-190,rect.bottom+3))})}}><MoreHorizontal size={15}/></button></td></tr>)}</tbody></table></div>
 <div className="pager"><span>{found.length?currentPage*10+1+'–'+Math.min(found.length,currentPage*10+10)+' of '+found.length:'No matching submissions'}</span><button aria-label="Previous page" disabled={!currentPage} onClick={()=>setPage(currentPage-1)}><ChevronLeft/></button><button aria-label="Next page" disabled={(currentPage+1)*10>=found.length} onClick={()=>setPage(currentPage+1)}><ChevronRight/></button></div></div></>}
 </div>
 </div><aside className="student-dock" aria-label="Student review" inert={!dockOpen} aria-hidden={!dockOpen} onKeyDown={e=>{if(e.key==='Escape')closeReview()}}>{dockRow&&<div key={dockRow.id} className="student-review-content"><header><div><small>Final submission</small><h2>{dockRow.name}</h2><p>{formatSubmission(dockRow.submitted)}</p></div><div className="dock-head-actions"><button aria-label="Close student review" onClick={closeReview}><X size={17}/></button><button className="primary" onClick={()=>openMarker(dockRow)}>Mark <span aria-hidden="true">→</span></button></div></header>
 
 <Assurance row={dockRow}/>
 {action==='Manage extension'||action==='Change marking group'?<form onSubmit={e=>{e.preventDefault();patch(action==='Manage extension'?{extension:input}:{group:input});select(dockRow);setMessage('Updated for '+dockRow.name+'.')}}><label>{action}{action==='Manage extension'?<input className="input" type="date" value={input} onChange={e=>setInput(e.target.value)}/>:<select value={input} onChange={e=>setInput(e.target.value)}>{groups.map(g=><option key={g}>{g}</option>)}</select>}</label><button className="edu-btn">Save</button></form>:<>
 <section className="student-note"><h3>Notes from student</h3><p>{dockRow.note||'No note added.'}</p></section>
 <section className="student-question"><label htmlFor="followup">Ask student a question</label><textarea autoFocus={action==='Contact student'} className="input" id="followup" value={input} onChange={e=>setInput(e.target.value)} placeholder="What would you like to clarify?"/>
 <div className="dock-actions"><button className="primary" disabled={!input.trim()} onClick={()=>{patch({question:input.trim()});if(dockRow.live)update(v=>({...v,question:input.trim()}));setMessage('Question shared with '+dockRow.name+'.')}}>Send question</button></div></section></>}
 <p role="status">{message}</p></div>}</aside>
 {menu&&<div className="edu-menu" style={{left:menu.x,top:menu.y}}>{(['Download PDF','Contact student','Manage extension','Change marking group','Writing history'] as const).map(label=><button key={label} onClick={async()=>{const target=rows[menu.id];if(label==='Download PDF'){setMenu(null);const {downloadSubmission}=await import('./downloadSubmission');downloadSubmission(target,target.live?d.references||'':'')}else select(target,label)}}>{label}</button>)}</div>}
 </section></div>
}

