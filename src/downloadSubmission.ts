import { jsPDF } from 'jspdf'
import { formatSubmission,type Submission } from './teacherData'
export function downloadSubmission(row:Submission,references:string){
 const pdf=new jsPDF()
 pdf.setFontSize(18)
 pdf.text('Melbourne architecture essay',20,24)
 pdf.setFontSize(11)
 pdf.text(row.name+' | '+formatSubmission(row.submitted),20,34)
 const body=row.essay+(references?'\n\nReferences\n'+references:'')
 let y=48
 for(const line of pdf.splitTextToSize(body,170)){
  if(y>275){pdf.addPage();y=24}
  pdf.text(line,20,y)
  y+=6
 }
 pdf.save(row.name+' - Melbourne architecture essay.pdf')
}

