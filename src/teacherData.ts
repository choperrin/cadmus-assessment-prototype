import { cohortHistory } from "./cohortHistory"
import { classmates, initialEssay, sampleSimilarity, type RecordData } from './model'

const fixtureTime = new Date(2026,11,9,16,32).getTime()
export const formatSubmission = (iso:string) => new Date(iso).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
export const groups = ['Ungrouped','Group A','Group B','Group C']
export function submissions(d:RecordData){
 const students=[{id:0,name:'Maya Patel',grade:d.grade,similarity:sampleSimilarity,assurance:'Moderate'},...classmates]
 return students.map(s=>{
  const maya=s.id===0, live=maya&&Boolean(d.submitted)
  const submitted=live?d.submitted:new Date(fixtureTime-s.id*137000).toISOString()
  const sampleEvents=[
   {kind:'Paste',days:3,detail:'24 words pasted. Source and authorship were not observed.'},
   {kind:'Paste',days:1,detail:'52 words pasted. Source and authorship were not observed.'},
   {kind:'Coach',days:1,detail:'Requested feedback on the stepped-edge paragraph.'},
   {kind:'Submission',days:0,detail:'Submitted the final assessment.'}
  ]
  const history=maya?{
   essay:live?d.essay:initialEssay,process:'Mixed',minutes:live?d.minutes:27,sessions:live?d.sessions:4,
   requests:live?d.events.filter(e=>e.kind==='Coach').length:1,pasted:live?d.pasted:76,
   note:live?d.note:'I drafted my opening in Word and revised the paragraph about the steps in Cadmus.',
   events:live?d.events:sampleEvents.map((e,i)=>({kind:e.kind,detail:e.detail,time:new Date(Date.parse(submitted)-e.days*86400000-(3-i)*60000).toISOString()}))
  }:cohortHistory(s.id,submitted)
  return {...s,...history,live,submitted,
   similarity:maya?sampleSimilarity:s.id*17%98,group:groups[s.id%4],location:live?'No record':maya||s.id%7?'Australia':'New Zealand',
   tag:s.id%9===1?'Follow up':'Untagged',extension:'',
   identifier:'S'+String(100001+s.id), email:s.name.toLowerCase().replace(' ','.')+'@example.edu'
  }
 })
}
export type Submission=ReturnType<typeof submissions>[number]
export const filters:Record<string,string[]>={
 'Marking group':groups,'Submission status':['Submitted','Has extension'],'Similarity':['0–24%','25–49%','50–74%','75–100%'],
 'Grade':['Unmarked','Marked'],'Tags':['Follow up','Untagged'],'Assurance':['High','Moderate','Unclear'],
 'Progress':['Ungraded','Graded','Has extension'],'At risk':['Flagged','Unflagged'],'Access':['Australia','New Zealand','No record'],'Operating system':['Windows','macOS','No record'],'Browser':['Chrome','Safari','No record'],'Paste source':['Microsoft Word','Google Docs','Unknown'],'Transcription':['Recorded','No record'],'Process':['In Cadmus','Mixed','External'],'Engagement':['Under 30 minutes','30+ minutes'],'Sessions':['One session','Multiple sessions'],'Pasting':['Recorded','None recorded'],'Resources accessed':['Academic integrity','Gen AI','No record']
}
export function filterValue(row:Submission,key:string){
 switch(key){
  case 'Marking group':return row.group
  case 'Submission status':return row.extension?'Has extension':'Submitted'
  case 'Similarity':return filters.Similarity[Math.min(3,Math.floor(row.similarity/25))]
  case 'Grade':return row.grade?'Marked':'Unmarked'
  case 'Tags':return row.tag
  case 'Assurance':return row.assurance
  case 'Progress':return row.extension?'Has extension':row.grade?'Graded':'Ungraded'
  case 'At risk':return row.id%19===3?'Flagged':'Unflagged'
  case 'Operating system':return row.live?'No record':filters[key][row.id%2]
  case 'Browser':return row.live?'No record':filters[key][row.id%2]
  case 'Paste source':return row.live||!row.pasted?'Unknown':filters[key][row.id%3]
  case 'Transcription':return !row.live&&row.id%13===2?'Recorded':'No record'
  case 'Access':return row.location
  case 'Process':return row.process
  case 'Sessions':return filters.Sessions[Number(row.sessions>1)]
  case 'Pasting':return row.pasted?'Recorded':'None recorded'
  case 'Resources accessed':return row.live?'No record':filters['Resources accessed'][row.id%3]
  case 'Engagement':return filters.Engagement[Number(row.minutes>=30)]
 }
}

