export const initialEssay = `Federation Square brings people together in the centre of Melbourne. Its open plaza offers a place to pause between the station, the city streets and the river.

The stepped edge of the square changes how people use it. It encourages visitors to gather, although the relationship between the steps and the activity of the crowd deserves a closer look.

The contrast between moving through the plaza and staying in one spot is central to my argument. I will use a specific observation from the photograph to explain that contrast.`
export const criteria = [
  { name: 'Architectural analysis', weight: 40, guide: 'Connect a particular design feature to how people use the square.' },
  { name: 'Use of evidence', weight: 40, guide: 'Support your interpretation with a precise observation or an attributed source.' },
  { name: 'Clarity and structure', weight: 20, guide: 'Build a clear argument across paragraphs and distinguish observation from interpretation.' },
]
export type Event = { kind: 'Coach' | 'Revision' | 'Paste' | 'Submission'; time: string; detail: string }
export type ChatTurn = { question:string; passage:string; criterion:number; answer:string }
export type RecordData = { previousFinal?:RecordData; rubricScores?:Record<string,number>; visibility?:import('./ReleasedResult').Visibility; evidenceReason?:string; revisionCoach?:string; chat?: ChatTurn[]; essay: string; notes?:string; references?:string; events: Event[]; note: string; submitted: string; grade: string; feedback: string; question: string; released: boolean; minutes: number; dailyMinutes: Record<string,number>; dailySessions: Record<string,number>; sessions: number; pasted: number }
export function dayKey(date:Date){return date.toLocaleDateString('en-CA')}
export function sampleMinutes(end:Date,values:number[]){
 const days:Record<string,number>={}
 values.forEach((value,index)=>{const date=new Date(end);date.setDate(date.getDate()-values.length+1+index);days[dayKey(date)]=value})
 return days
}
export const initial: RecordData = { essay: initialEssay, events: [{kind:'Paste',time:new Date(Date.now()-86400000).toISOString(),detail:'76 words pasted from a previous draft. Source not observed.'}], note: '', submitted: '', grade: '', feedback: '', question: '', released: false, minutes: 27, dailyMinutes:sampleMinutes(new Date(),[0,4,0,8,0,15,0]), sessions: 3, dailySessions:sampleMinutes(new Date(),[0,1,0,1,0,1,0]), pasted: 76 }
export const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
export const clock = (s: string) => new Date(s).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})
export function event(kind: Event['kind'],detail:string): Event { return {kind,detail,time:new Date().toISOString()} }
export const classmates = Array.from({length:199},(_,i)=>{
 const first=['Alex','Daniel','Alice','Grace','Emma','Luca','Oliver','Amira','Noah','Chloe','Leo','Jules','Isla','Ben','Nina','Eli','Ava','Zoe','Sam','Kai']
 const last=['Bennett','Tran','Williams','Rahman','Ng','Chen','Martin','Silva','Clark','Wilson']
 return { id:i+1,name:first[i%20]+' '+last[Math.floor(i/20)],assurance:i%59===0?'Unclear':i%4===0?'Moderate':'High',grade:i%3===0?'':String(65+i%30),similarity:(i*7)%22 }
})


// Illustrative report value shared across the prototype.
export const sampleSimilarity = 12
