import { useEffect, useRef, useState } from 'react'
import { ArrowUp, PenLine } from 'lucide-react'
import { criteria, type ChatTurn } from './model'

import { ProcessMetrics } from './ProcessMetrics'

export function EveAvatar(){return <img className="eve-avatar" src={import.meta.env.BASE_URL + 'eve-pink-scribe.png'} alt="" width="32" height="32"/>}

function EveMessage({children}:{children:import('react').ReactNode}){
 return <article className="eve-message" aria-label="Message from Europa"><div className="coach-turn">{children}</div></article>
}

function TypingIndicator(){
 return <div className="europa-typing" role="status" aria-label="Europa is typing"><i/><i/><i/></div>
}

export function WritingCoach({minutes,sessions,requests,pasted,revision,input,setInput,essay,selected,turns,onTurn,onRevise,onHighlight}:{
 minutes:number; sessions:number; requests:number; pasted:number; revision?:string; input:string; setInput:(value:string)=>void; essay:string; selected:string; turns:ChatTurn[]; onTurn:(turn:ChatTurn)=>void
 onHighlight:(text:string)=>void; onRevise:(text:string)=>void
}){

 const [opening]=useState(()=>essay.split(/\n\s*\n/).filter(p=>p.trim())[1]||essay.trim())
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
 const [stage,setStage]=useState(()=>turns.length||revision||reducedMotion?3:0)
 const latestTurn=turns[turns.length-1]
 useEffect(()=>{
  onHighlight(stage===3&&!revision?(latestTurn?.passage||opening):'')
  return ()=>onHighlight('')
 },[stage,revision,latestTurn,opening,onHighlight])
 const followUp='What about now?'
 const reply='That’s clearer. I can picture someone sitting on the step while others walk below. That detail supports your point about sharing the square.'
 const [demoInput,setDemoInput]=useState('')
 const [waiting,setWaiting]=useState(false)
 const handled=useRef(revision)
 const onTurnRef=useRef(onTurn)
 onTurnRef.current=onTurn
 useEffect(()=>{
  if(stage>=3)return
  const timer=setTimeout(()=>setStage(stage+1),stage===0?1200:2000)
  return ()=>clearTimeout(timer)
 },[stage])
 useEffect(()=>{
  if(!revision||handled.current===revision||input)return
  document.querySelector<HTMLInputElement>('.composer input')?.scrollIntoView({block:'nearest'})
  const delays:ReturnType<typeof setTimeout>[]=[]
  for(let i=1;i<=followUp.length;i++){
   delays.push(setTimeout(()=>setDemoInput(followUp.slice(0,i)),reducedMotion?0:350+i*85))
  }
  delays.push(setTimeout(()=>{
   handled.current=revision
   setDemoInput('')
   setWaiting(true)
   onTurnRef.current({question:followUp,passage:revision,criterion:0,answer:reply})
  },reducedMotion?20:1850))
  return ()=>delays.forEach(clearTimeout)
 },[revision,input,reducedMotion])
 useEffect(()=>{
  if(!waiting)return
  const timer=setTimeout(()=>setWaiting(false),reducedMotion?0:1500)
  return ()=>clearTimeout(timer)
 },[waiting,reducedMotion])
 const thread=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(!thread.current)return
  if(turns.length||revision)thread.current.scrollTop=thread.current.scrollHeight
  else if(stage>0){
   const messages=thread.current.querySelectorAll<HTMLElement>('.eve-message')
   const newest=messages[messages.length-1]
   if(newest)thread.current.scrollTop+=newest.getBoundingClientRect().top-thread.current.getBoundingClientRect().top-12
  }
 },[stage,turns.length,revision,waiting])
 function send(question:string){
  if(!question.trim())return
  setStage(3)
  const passage=selected&&essay.includes(selected)?selected:opening&&essay.includes(opening)?opening:essay.split(/\n\s*\n/)[0]
  let criterion=2
  let answer='For clarity, give this paragraph one job. What do you want the reader to understand about Federation Square by its final sentence?'
  if(/evidence|reference|source|photo|cite/i.test(question)){criterion=1;answer='Choose one detail you can point to in the photograph. Describe it first, then explain what it suggests about how people use the square. Credit the photograph if you rely on it.'}
  else if(/claim|argument|design|architect/i.test(question)){criterion=0;answer='What connection are you making between the design and public life? Name one feature and explain how it might affect someone walking through or stopping there.'}
  else if(/structure|clear|clarity|organis|organiz/i.test(question)){answer='Try this order for the passage: your observation, its effect on a visitor, then how that supports your main argument. Which sentence would you move first?'}
  else if(/allowed|permitted|\bai\b/i.test(question)){answer='This assessment permits feedback and brainstorming. Write the final essay yourself and acknowledge the assistance when you submit.'}
  else {answer='This simulated coach can help with the claim, evidence or structure of your passage. Which part of your question would you like to explore through one of those criteria?'}
  onTurn({question:question.trim(),passage,criterion,answer});setInput('')
 }
 function revise(text:string){return text&&<button className="revise" disabled={!essay.includes(text)} onClick={()=>onRevise(text)}><PenLine size={14}/>{essay.includes(text)?'Revise passage':'Passage edited'}</button>}
 function feedback(answer:string, passage:string, criterion:number){
  return <EveMessage><small className="feedback-label">Feedback</small><p className="coaching-advice">{answer}</p><div className="criterion">Rubric criterion · {criteria[criterion].name}</div>{revise(passage)}</EveMessage>
 }
 return <section className="chat-coach" aria-label="AI writing coach"><header><EveAvatar/><div><h2>Europa</h2><p>AI writing coach</p></div></header><div className="chat-thread" ref={thread} role="log" aria-label="Conversation">
 {stage>=1&&<EveMessage><p>Hi, I’m Europa, your AI writing coach. Show me a passage or ask about the rubric, and we’ll work through it together.</p></EveMessage>}
 {stage>=2&&<EveMessage><p>I’ll keep your activity here as you work. Your educator sees these same figures when they review your submission.</p><ProcessMetrics minutes={minutes} sessions={sessions} requests={requests} pasted={pasted}/></EveMessage>}
 {stage>=3&&feedback(opening?(opening.includes('stepped edge')?'You mention that people gather at the stepped edge. One detail would help me picture it. What do you see people doing there?':'Describe one detail you can see. How does it shape the way people use the square?'):'Try writing a few sentences, then show me a passage you’d like to work on.',opening,0)}
 {stage<3&&<TypingIndicator/>}{turns.map((turn,i)=><div key={i}><p className="user-turn">{turn.question}</p>{turn.question===followUp&&turn.answer===reply?(waiting&&i===turns.length-1?<TypingIndicator/>:<EveMessage><p>{reply}</p></EveMessage>):feedback(turn.answer,turn.passage,turn.criterion)}</div>)}</div><form className="composer" onSubmit={e=>{e.preventDefault();send(input)}}><div className="prompt-chips">{['Strengthen my evidence','Clarify my claim'].map(q=><button type="button" key={q} onClick={()=>send(q)}>{q}</button>)}</div><div className="message-box"><input aria-label="Message Europa" placeholder="Message Europa…" value={demoInput||input} onChange={e=>{handled.current=revision;setDemoInput('');setInput(e.target.value)}}/><button aria-label="Send message" disabled={!input.trim()}><ArrowUp size={17}/></button></div></form></section>
}
