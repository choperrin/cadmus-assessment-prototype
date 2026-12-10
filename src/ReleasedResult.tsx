import { criteria } from './model'
export type Visibility='Marks and comments'|'Marks only'|'Comments only'
export function ReleasedResult({grade,scores,feedback,reason,visibility='Marks and comments'}:{grade:string;scores?:Record<string,number>;feedback:string;reason?:string;visibility?:Visibility}){
 return <section className="released-feedback"><h1>Grade and rubric feedback</h1>
 {visibility!=='Comments only'&&<><strong>Your mark · {grade}/100</strong><div className="rubric">{criteria.map(c=><div key={c.name}><strong>{c.name}</strong><span>{scores?.[c.name]??'—'} / {c.weight}</span></div>)}</div></>}
 {visibility!=='Marks only'&&<><h3>Feedback from Dr. Shah</h3><p>{feedback||'No written comment added.'}</p>{reason&&<><h3>How process evidence informed this mark</h3><p>{reason}</p></>}</>}
 </section>
}
