import { sampleSimilarity } from './model'
import { Similarity } from './TeacherEvidence'

export function ProcessMetrics({minutes,sessions,requests,pasted,title="Writing activity"}:{title?:string;minutes:number;sessions:number;requests:number;pasted:number}){
 return <section className="coach-activity"><h3 className="evidence-heading">{title}</h3><dl className="activity-figures" aria-label={title}>
  <div><dt>Similarity</dt><dd><Similarity value={sampleSimilarity}/></dd></div>
  <div><dt>Time in Cadmus</dt><dd>{minutes} min</dd></div>
  <div><dt>Sessions</dt><dd>{sessions}</dd></div>
  <div><dt>AI coach requests</dt><dd>{requests}</dd></div>
  <div><dt>Words pasted</dt><dd>{pasted}</dd></div>
 </dl></section>
}

