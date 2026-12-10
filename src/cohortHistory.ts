import { type Event,words } from './model'

const features=[
 ['the steps','People sit along the steps while pedestrians move along the level path below. A small change in height lets people linger without blocking the route.'],
 ['the paving','The paving continues across the plaza, but its diagonal seams cut across the most direct route. A walker can follow the crowd rather than a single prescribed path.'],
 ['the screen','People watching the screen turn in the same direction. For a moment a collection of strangers has a shared front row, even as other visitors walk through it.'],
 ['the glazed atrium','The glass makes the interior visible from the approach. Someone deciding whether to enter can see where other people have stopped before crossing the threshold.'],
 ['the sloping plaza','From the higher ground, a visitor can look over the gathering below. The slope gives someone on the edge a view without requiring them to join the crowd.'],
 ['the station approach','The crossing brings people into the square in bursts. Just beyond the entrance, the route opens out and a pair of visitors can step aside to meet.'],
 ['the edge of the buildings','The building line gives a waiting visitor a place to stand with their back protected. The same position leaves the middle of the square open for movement.'],
 ['the angular façades','Two façades meet at a sharp angle that is easy to recognise from across the square. A distinctive corner can become a meeting point without a sign.'],
]
const openings=[
 'I read Federation Square first as a place to wait. From that perspective, one feature stands out:',
 'How does a route through the city become somewhere to stay? I approach that question through',
 'My reading starts at walking pace. The feature that makes the relationship between movement and gathering clearest is',
 'A plan can show the shape of a square, but it is harder to see how people share it. Consider',
 'The photograph suggests a more ordinary use of public space than a large organised event. The detail I want to examine is',
]
const endings=[
 'A single photograph captures a moment. Observing the site at a quieter hour would help test whether this pattern persists.',
 'This matters because a public square has to accommodate people who arrive with quite different intentions.',
 'The design offers a choice about participation. Being present does not require taking part in the same activity as everyone else.',
 'I would compare this view with the same position during an event. A larger crowd could change which parts of the square remain available to passers-by.',
 'Seen this way, the value of the design lies in a small everyday negotiation over who can move, watch or pause.',
]
export function cohortHistory(id:number,submitted:string){
 const n=id-1, [feature,observation]=features[n%features.length]
 const essay=openings[Math.floor(n/8)%5]+' '+feature+'.\n\n'+observation+'\n\n'+endings[Math.floor(n/40)%5]
 let seed=id*2654435761>>>0
 function pick(limit:number){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*limit)}
 const events:Event[]=[]
 const end=new Date(submitted).getTime()
 function record(kind:Event['kind'],detail:string,day:number,minute:number){
  events.push({kind,detail,time:new Date(end-day*86400000-minute*60000).toISOString()})
 }
 const workflows=['External','In Cadmus','Mixed','In Cadmus','Mixed','External']
 const process=workflows[n%workflows.length]
 const sessions=process==='External'?1+pick(2):2+pick(5)
 const minutes=sessions*(4+pick(12))+pick(6)
 const requests=n%6===0?0:n%3
 let pasted=0
 const revisions=['Reworked the opening claim','Added a detail from the photograph','Revised the link to public life','Tightened the conclusion']
 for(let i=0;i<sessions;i++){
  const day=sessions===1?0:Math.round((sessions-1-i)*(2+id%5)/(sessions-1))
  if((process!=='In Cadmus'&&i===0)||(process==='Mixed'&&i===sessions-1)){
   const count=process==='External'?words(essay)-pick(12):10+pick(24)
   pasted+=count;record('Paste',count+' words pasted into the passage about '+feature+'. Source and authorship were not observed.',day,26+pick(15))
  }
  if(i<requests)record('Coach',['Asked how to support the claim about ','Requested feedback on the description of '][i%2]+feature+'.',day,18+pick(7))
  if(process!=='External'||i>0)record('Revision',revisions[(n+i)%4]+' in the discussion of '+feature+'.',day,2+pick(14))
 }
 record('Submission','Submitted the final assessment.',0,0)
 events.sort((a,b)=>a.time.localeCompare(b.time))
 const note=process==='External'?'I drafted my response about '+feature+' outside Cadmus before bringing it into the editor.':requests&&n%2?'I used Europa to review my description of '+feature+'.':''
 return {essay,events,process,minutes,sessions,requests:events.filter(e=>e.kind==='Coach').length,pasted,note}
}
