import { ProcessMetrics } from './ProcessMetrics'
import { ReleasedResult } from './ReleasedResult'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Send, FileCheck, Fingerprint, Pencil, ArrowRight } from 'lucide-react'
import { Modal, Rubric } from './ui'
import { sampleSimilarity, clock, words, type RecordData } from './model'

function receiptDate(timestamp:string){
 const date=new Date(timestamp), day=date.getDate()
 const suffix=day>=11&&day<=13?'th':({1:'st',2:'nd',3:'rd'} as Record<number,string>)[day%10]||'th'
 return day+suffix+' '+date.toLocaleDateString('en-AU',{month:'long'})
}
function Essay({d}:{d:RecordData}){return <article className="final-essay"><h1>Melbourne architecture essay</h1><small>BY MAYA PATEL</small><p className="prose">{d.essay}</p>{d.references&&<><h2>References</h2><p className="prose">{d.references}</p></>}</article>}
export function SubmissionReview({d,note,setNote,cancel,submit}:{d:RecordData;note:string;setNote:(s:string)=>void;cancel:()=>void;submit:()=>void}){
 const [academic,setAcademic]=useState(false),[ai,setAI]=useState(false),[info,setInfo]=useState('')
 const [typingNote,setTypingNote]=useState(()=>Boolean(d.revisionCoach&&!note))
 const sampleNote='I asked Europa for feedback on my paragraph about the steps. I rewrote it to show how people sit and walk through the square.'
 const noteField=useRef<HTMLTextAreaElement>(null)
 const noteMirror=useRef<HTMLDivElement>(null)
 const noteCaret=useRef<HTMLSpanElement>(null)
 useLayoutEffect(()=>{
  const field=noteField.current,mirror=noteMirror.current,caret=noteCaret.current
  if(!typingNote||!field||!mirror||!caret)return
  const style=getComputedStyle(field)
  mirror.style.font=style.font
  mirror.style.lineHeight=style.lineHeight
  mirror.style.padding=style.padding
  mirror.style.width=field.clientWidth+'px'
  mirror.style.left=field.clientLeft+'px'
  field.scrollTop=field.scrollHeight
  mirror.style.top=(field.clientTop-field.scrollTop)+'px'
  caret.classList.toggle('label-after',caret.getBoundingClientRect().left-field.getBoundingClientRect().left<85)
 },[note,typingNote])
 const noteIndex=useRef(0)
 useEffect(()=>{
  if(!typingNote)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const timer=setInterval(()=>{
   noteIndex.current=reduced?sampleNote.length:noteIndex.current+1
   setNote(sampleNote.slice(0,noteIndex.current))
   if(noteIndex.current>=sampleNote.length)setTypingNote(false)
  },reduced?0:26)
  return ()=>clearInterval(timer)
 },[typingNote,setNote])
 return <div className="final-review"><Essay d={d}/><section className="declaration-panel"><h1>Submit your work as final</h1><div className="final-rule">Final</div><img src={import.meta.env.BASE_URL + 'review-final.png'} alt=""/><p className="resubmit-copy">You may resubmit a final as many times as you like before the final due date.</p>
  <ProcessMetrics title="What your educator sees" minutes={d.minutes} sessions={d.sessions} requests={d.events.filter(e=>e.kind==='Coach').length} pasted={d.pasted}/>
 <p className="coverage">Your educator also sees your submission, your optional note and the passages you shared with Europa. A paste shows when text entered Cadmus.</p>
 <section className="coach-activity"><h3 className="evidence-heading">Marking rubric</h3><Rubric/></section>
 <label className="note-label" htmlFor="final-note">Note for your educator <span>(optional)</span></label><div className="note-typing-area"><textarea ref={noteField} className="input" id="final-note" value={note} onFocus={()=>setTypingNote(false)} onChange={e=>{setTypingNote(false);setNote(e.target.value)}} placeholder="For example, I drafted my opening paragraph in Word."/>{typingNote&&<div ref={noteMirror} className="draft-mirror" aria-hidden="true">{note}<span ref={noteCaret} className="student-caret"><b>Maya · Student</b></span></div>}</div>
 
 <div className="rule-label">Academic integrity agreement</div><div className="agreement"><input id="academic" type="checkbox" checked={academic} onChange={e=>setAcademic(e.target.checked)}/><div><label htmlFor="academic">I declare that this assessment is my own work and that I have acknowledged my sources in accordance with the </label><button className="permission-link" onClick={()=>setInfo('Submission declaration')}>submission declaration</button>.</div></div>
 <div className="rule-label">Generative AI agreement</div><div className="agreement"><input id="ai-agreement" type="checkbox" checked={ai} onChange={e=>setAI(e.target.checked)}/><div><label htmlFor="ai-agreement">I confirm that my use and acknowledgement of generative AI follows the </label><button className="permission-link" onClick={()=>setInfo('Assessment AI guidelines')}>assessment guidelines</button>.</div></div>
 <div className="review-buttons"><button className="secondary" onClick={cancel}>Cancel</button><button className="primary" disabled={typingNote||!academic||!ai||words(d.essay)<20} onClick={submit}>Submit your work as final <Send size={15}/></button></div>{words(d.essay)<20&&<p>Write at least 20 words to submit.</p>}
 {info&&<Modal title={info} onClose={()=>setInfo('')}><p>{info==='Submission declaration'?'Submit your own work and acknowledge quotations, sources and assistance.':'Feedback and brainstorming are permitted for this essay. Write the final response yourself and acknowledge assistance.'}</p></Modal>}</section></div>
}
export function FinalPage({d,educator,resume}:{d:RecordData;educator:()=>void;resume:()=>void}){
 const [tab,setTab]=useState('Final'),[rating,setRating]=useState(0)
 return <><div className="final-nav"><img src={import.meta.env.BASE_URL + 'cadmus-feather.png'} width="18" alt="Cadmus"/>{['Instructions','Notes','Files','Final'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}{!d.released&&<button className="resume-final" onClick={resume}>Continue editing <Pencil size={13}/></button>}</div><div className="final-layout"><div className="final-left">{tab==='Final'?<>{!d.released&&<div className="rating"><div><strong>How was your experience using Cadmus in this assignment?</strong><div>{['☹','◔','○','◕','☺'].map((icon,i)=><button key={i} aria-label={'Rate '+(i+1)+' out of 5'} aria-pressed={rating===i+1} onClick={()=>setRating(i+1)}>{icon}</button>)}</div></div><img src={import.meta.env.BASE_URL + 'receipt-rating.png'} alt=""/></div>}{d.released&&<ReleasedResult grade={d.grade} scores={d.rubricScores} feedback={d.feedback} reason={d.evidenceReason} visibility={d.visibility}/>}<Essay d={d}/></>:tab==='Instructions'?<><h2>Marking rubric</h2><Rubric/></>:tab==='Notes'?<p>{d.notes||'No private notes.'}</p>:<a href={import.meta.env.BASE_URL + 'federation-square.jpg'}>Federation Square reference photograph</a>}</div>
 <aside className="final-status"><img src={import.meta.env.BASE_URL + 'receipt-skater.png'} alt=""/><h1>You successfully submitted a final</h1><p>You submitted a final on <strong>{receiptDate(d.submitted)} at {clock(d.submitted)}</strong>. We emailed confirmation of your submission to <a className="receipt-email" href="mailto:maya.patel@cadmus.io">maya.patel@cadmus.io</a>.</p><small>Demo receipt · no email sent</small><div className="result-pair"><div><FileCheck/><b>{d.released&&d.visibility!=='Comments only'?d.grade+'/100':'—'}</b>Grade</div><div><Fingerprint/><b>{sampleSimilarity}%</b>Similarity score <small>Sample report</small></div></div>{d.question&&<blockquote><strong>Dr. Shah asks</strong><p>{d.question}</p></blockquote>}<button className="secondary" onClick={educator}>Continue as educator <ArrowRight size={15}/></button></aside></div></>
}

