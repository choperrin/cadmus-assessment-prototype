import { useEffect, useRef, type ReactNode } from 'react'
import { X, LibraryBig, ArrowUpRight, ScanLine } from 'lucide-react'
import { criteria } from './model'
export function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}) {
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=ref.current;if(!d)return;const last=document.activeElement as HTMLElement;d.showModal();return()=>{d.close();last?.focus()}},[])
 return <dialog ref={ref} aria-label={title} onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose()}}><div className="modal-head"><h2>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close dialog"><X size={19}/></button></div><div className="modal-body">{children}</div></dialog>
}
export function Rubric(){return <div className="rubric">{criteria.map(c=><div key={c.name}><div className="flex items-center justify-between gap-2"><strong>{c.name}</strong><span>{c.weight}%</span></div><p>{c.guide}</p></div>)}</div>}
export const photoUrl='https://commons.wikimedia.org/wiki/File:Fed_Square,_Melbourne,_west_view_20230219_1.jpg'
export function Brief(){return <><div className="section-label"><LibraryBig size={15}/> ARCHITECTURE & THE CITY</div><h3>How does Federation Square’s design shape the way people use it?</h3><p>Choose one feature of the square. Describe what you observe, explain its effect on public life and support your argument with evidence.</p><h4>Assessment requirements</h4><dl className="facts"><div><dt>Length</dt><dd>1,000 words</dd></div><div><dt>Weighting</dt><dd>30% of the unit</dd></div><div><dt>Referencing</dt><dd>APA</dd></div><div><dt>AI use</dt><dd>Feedback and brainstorming permitted. Write the final response yourself and acknowledge assistance.</dd></div></dl><a className="textlink" href={photoUrl} target="_blank" rel="noreferrer">View the reference photograph <ArrowUpRight size={14}/></a></>}
export function EvidenceIntro(){return <div className="notice"><ScanLine size={18}/><div><strong>What your educator sees</strong><p>Your submitted essay, recorded activity, the criterion you asked the coach about, and any note you choose to share. Time and paste activity alone cannot establish authorship.</p></div></div>}

