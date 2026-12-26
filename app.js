const enquiries=[
{id:1,parent:"Olivia Bennett",student:"Ethan",subject:"Maths",level:"GCSE",time:"Mon / Wed after 4pm",status:"New",note:"Wants support with algebra",follow:true},
{id:2,parent:"Daniel Carter",student:"Sophie",subject:"English",level:"Year 9",time:"Tue after 5pm",status:"Matching",note:"Reading comprehension",follow:false},
{id:3,parent:"Amelia Foster",student:"Noah",subject:"Biology",level:"A-Level",time:"Thu evening",status:"Trial booked",note:"Preparing for mock exams",tutor:"Dr Maya Patel",follow:false},
{id:4,parent:"James Wilson",student:"Isla",subject:"Maths",level:"Year 7",time:"Weekends",status:"Follow-up",note:"Asked about available tutors",follow:true},
{id:5,parent:"Charlotte Reed",student:"Leo",subject:"Physics",level:"GCSE",time:"Fri after 4pm",status:"Enrolled",note:"Introductory session completed",tutor:"Oliver Grant",follow:false}
];
const tutors=[
{name:"Dr Maya Patel",subjects:["Biology","Chemistry"],levels:["GCSE","A-Level"],availability:"Tue / Thu evenings",experience:"8 years",bio:"Exam-focused support."},
{name:"Oliver Grant",subjects:["Maths","Physics"],levels:["Year 7","Year 9","GCSE"],availability:"Mon / Wed / Fri",experience:"6 years",bio:"Step-by-step problem solving."},
{name:"Hannah Brooks",subjects:["English"],levels:["Year 7","Year 9","GCSE","11+"],availability:"Tue / Thu / Sat",experience:"5 years",bio:"Writing and reading comprehension."},
{name:"Adam Clarke",subjects:["Maths","Physics"],levels:["GCSE","A-Level"],availability:"Weekends",experience:"4 years",bio:"Maths and physics exam preparation."},
{name:"Priya Shah",subjects:["Biology","Chemistry"],levels:["Year 9","GCSE","A-Level"],availability:"Mon / Wed evenings",experience:"7 years",bio:"Clear concept explanations."}
];
const trials=[
{id:1,enquiryId:3,student:"Noah",parent:"Amelia Foster",subject:"Biology",tutor:"Dr Maya Patel",date:"Thu, 31 Dec 2026",time:"5:30 pm",status:"Confirmed"},
{id:2,enquiryId:null,student:"Mia",parent:"Grace Turner",subject:"English",tutor:"Hannah Brooks",date:"Sat, 26 Dec 2026",time:"4:00 pm",status:"Awaiting confirmation"}
];

// Demo persistence is local to this browser and device; this is not cloud sync.
const STORAGE_KEY="tutorflow-demo-state-v1";
function isValidEnquiry(e){
 return e&&typeof e==="object"&&!Array.isArray(e)&&Number.isSafeInteger(e.id)&&e.id>0&&
  ["parent","student","subject","level","time","note"].every(key=>typeof e[key]==="string")&&
  ["New","Matching","Trial booked","Follow-up","Enrolled"].includes(e.status)&&
  typeof e.follow==="boolean"&&
  (e.tutor===undefined||typeof e.tutor==="string");
}
function isValidTrial(t,enquiryIds){
 return t&&typeof t==="object"&&!Array.isArray(t)&&Number.isSafeInteger(t.id)&&t.id>0&&
  (t.enquiryId===null||(Number.isSafeInteger(t.enquiryId)&&enquiryIds.has(t.enquiryId)))&&
  ["student","parent","subject","tutor","date","time"].every(key=>typeof t[key]==="string")&&
  ["Awaiting confirmation","Confirmed","Completed"].includes(t.status);
}
function isValidSavedState(saved){
 if(!saved||saved.version!==1||!Array.isArray(saved.enquiries)||!Array.isArray(saved.trials))return false;
 const enquiryIds=new Set();
 for(const enquiry of saved.enquiries){
  if(!isValidEnquiry(enquiry)||enquiryIds.has(enquiry.id))return false;
  enquiryIds.add(enquiry.id);
 }
 const trialIds=new Set();
 for(const trial of saved.trials){
  if(!isValidTrial(trial,enquiryIds)||trialIds.has(trial.id))return false;
  trialIds.add(trial.id);
 }
 return true;
}
function restoreDemoState(){
 try{
  const raw=localStorage.getItem(STORAGE_KEY);
  if(!raw)return;
  const saved=JSON.parse(raw);
  if(!isValidSavedState(saved)){
   console.warn("TutorFlow saved data is invalid; using sample data.");
   return;
  }
  enquiries.splice(0,enquiries.length,...saved.enquiries);
  trials.splice(0,trials.length,...saved.trials);
 }catch(error){
  console.warn("TutorFlow saved data could not be restored; using sample data.",error);
 }
}
function persistDemoState(){
 try{
  localStorage.setItem(STORAGE_KEY,JSON.stringify({version:1,enquiries,trials}));
  return true;
 }catch(error){
  console.warn("TutorFlow could not save data in this browser.",error);
  toast("Could not save in this browser. Check storage settings.");
  return false;
 }
}
restoreDemoState();
let nextEnquiryId=Math.max(0,...enquiries.map(e=>e.id))+1;
let nextTrialId=Math.max(0,...trials.map(t=>t.id))+1;
let toastTimer=null;
const $=id=>document.getElementById(id);
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el}
function pill(status){const cls={"New":"new","Matching":"matching","Trial booked":"booked","Follow-up":"follow","Confirmed":"confirmed","Awaiting confirmation":"pending","Completed":"confirmed"}[status]||"";return node("span",status,"pill "+cls)}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".nav button").forEach(b=>{const active=b.dataset.page===id;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});$("breadcrumb").textContent=id==="tutors"?"Tutor matching":id==="trials"?"Trial lessons":id==="followups"?"Follow-ups":id[0].toUpperCase()+id.slice(1);renderAll()}
document.querySelectorAll(".nav button").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
function stat(label,value){const el=node("div",undefined,"stat");el.append(node("span",label),node("strong",String(value)));return el}
function renderOverview(){
 $("stats").replaceChildren(stat("New enquiries",enquiries.filter(e=>e.status==="New").length),stat("Awaiting tutor match",enquiries.filter(e=>e.status==="Matching").length),stat("Trial lessons",trials.length),stat("Follow-ups due",enquiries.filter(e=>e.follow||e.status==="Follow-up").length));
 const body=$("recent");body.replaceChildren();enquiries.slice(0,4).forEach(e=>{const tr=node("tr"),family=node("td",e.parent+" / "+e.student),subject=node("td",e.subject+" · "+e.level),status=node("td");status.append(pill(e.status));tr.append(family,subject,status);body.append(tr)});
 const actions=[];
 enquiries.filter(e=>e.status==="New").forEach(e=>actions.push("Review "+e.parent+"'s new enquiry"));
 enquiries.filter(e=>e.status==="Matching").forEach(e=>actions.push("Find a suitable tutor for "+e.student));
 enquiries.filter(e=>e.follow||e.status==="Follow-up").forEach(e=>actions.push("Follow up with "+e.parent+"'s family"));
 trials.filter(t=>t.status==="Awaiting confirmation").forEach(t=>actions.push("Confirm "+t.student+"'s trial lesson"));
 const ul=$("actions");ul.className="actions-list";ul.replaceChildren();(actions.length?actions.slice(0,5):["No pending actions. All caught up."]).forEach(x=>ul.append(node("li",x)))
}
function renderEnquiries(){
 const q=$("search").value.trim().toLowerCase(),s=$("status").value,body=$("enquiry-rows");body.replaceChildren();
 const rows=enquiries.filter(e=>(s==="all"||e.status===s)&&[e.parent,e.student,e.subject,e.level].join(" ").toLowerCase().includes(q));
 if(!rows.length){const tr=node("tr"),td=node("td","No enquiries match this filter.");td.colSpan=5;tr.append(td);body.append(tr);return}
 rows.forEach(e=>{const tr=node("tr"),family=node("td",e.parent+" / "+e.student),subject=node("td",e.subject+" · "+e.level),time=node("td",e.time),status=node("td"),action=node("td"),btn=node("button","Match tutor","secondary");status.append(pill(e.status));btn.disabled=e.status==="Enrolled";if(e.status==="Enrolled")btn.textContent="Enrolled";btn.addEventListener("click",()=>{if(btn.disabled)return;$("subject-filter").value="all";showPage("tutors");$("match-enquiry").value=String(e.id);renderTutors()});action.append(btn);tr.append(family,subject,time,status,action);body.append(tr)})
}
function renderTutors(){
 const select=$("match-enquiry"),old=select.value;select.replaceChildren(new Option("Choose an enquiry…",""));
 enquiries.filter(e=>e.status!=="Enrolled").forEach(e=>select.add(new Option(e.student+" · "+e.subject+" ("+e.level+")",String(e.id))));select.value=old;
 const enquiry=enquiries.find(e=>String(e.id)===select.value),filter=$("subject-filter").value,grid=$("tutor-cards");grid.replaceChildren();
 const matches=tutors.filter(t=>(filter==="all"||t.subjects.includes(filter))&&(!enquiry||(t.subjects.includes(enquiry.subject)&&t.levels.includes(enquiry.level))));
 if(!matches.length){grid.append(node("div","No suitable matches. Try another enquiry or subject.","empty"));return}
 matches.forEach(t=>{const card=node("article",undefined,"item");card.append(node("h3",t.name),node("p",t.experience+" experience · "+t.bio),node("p","Subjects: "+t.subjects.join(", ")),node("p","Levels: "+t.levels.join(", ")));const row=node("div",undefined,"row");row.append(node("span","Available: "+t.availability,"muted"));if(enquiry){const btn=node("button","Assign tutor","primary");btn.addEventListener("click",()=>assignTutor(enquiry.id,t.name));row.append(btn)}card.append(row);grid.append(card)})
}
function assignTutor(id,name){
 const e=enquiries.find(x=>x.id===id);if(!e||e.status==="Enrolled")return;
 const previousEnquiry={tutor:e.tutor,status:e.status,follow:e.follow};
 const existingTrial=trials.find(t=>t.enquiryId===e.id);
 const previousTrial=existingTrial?{...existingTrial}:null;
 let createdTrial=null;
 e.tutor=name;e.status="Trial booked";e.follow=false;
 if(existingTrial){existingTrial.tutor=name;existingTrial.status="Awaiting confirmation"}
 else{createdTrial={id:nextTrialId++,enquiryId:e.id,student:e.student,parent:e.parent,subject:e.subject,tutor:name,date:"To be arranged",time:"Pending",status:"Awaiting confirmation"};trials.push(createdTrial)}
 if(!persistDemoState()){
  Object.assign(e,previousEnquiry);
  if(existingTrial)Object.assign(existingTrial,previousTrial);
  else trials.splice(trials.indexOf(createdTrial),1);
  renderAll();return;
 }
 toast(name+" assigned to "+e.student+". Trial saved.");renderAll()
}
function renderTrials(){
 const grid=$("trial-cards");grid.replaceChildren();
 trials.forEach(t=>{const card=node("article",undefined,"item");card.append(pill(t.status),node("h3",t.student+" · "+t.parent),node("p",t.subject+" · Tutor: "+t.tutor));const row=node("div",undefined,"row"),when=node("span",t.date+" · "+t.time,"muted"),select=node("select");select.setAttribute("aria-label","Trial status for "+t.student);["Awaiting confirmation","Confirmed","Completed"].forEach(s=>select.add(new Option(s,s)));select.value=t.status;
 select.addEventListener("change",()=>{const previous=t.status;const e=t.enquiryId==null?null:enquiries.find(x=>x.id===t.enquiryId);const previousEnquiry=e?{status:e.status,follow:e.follow}:null;t.status=select.value;if(e){if(t.status==="Completed"){e.status="Enrolled";e.follow=false}else if(previous==="Completed"&&e.status==="Enrolled"){e.status="Trial booked"}}if(!persistDemoState()){t.status=previous; if(e)Object.assign(e,previousEnquiry);select.value=previous;renderAll();return}toast("Trial status updated.");renderAll()});
 row.append(when,select);card.append(row);grid.append(card)})
}
function renderFollowups(){
 const grid=$("followup-cards");grid.replaceChildren();const due=enquiries.filter(e=>e.follow||e.status==="Follow-up");
 if(!due.length){grid.append(node("div","All caught up. No follow-ups due.","empty"));return}
 due.forEach(e=>{const card=node("article",undefined,"item");card.append(node("h3",e.parent+" · "+e.student),node("p",e.subject+" · "+e.level+" — "+e.note),node("p","Preferred: "+e.time));const btn=node("button","Mark contacted","secondary");btn.addEventListener("click",()=>{const previousFollow=e.follow,previousStatus=e.status;e.follow=false;if(e.status==="Follow-up")e.status="Matching";if(!persistDemoState()){e.follow=previousFollow;e.status=previousStatus;renderAll();return}toast("Follow-up marked as contacted.");renderAll()});card.append(btn);grid.append(card)})
}
function renderAll(){renderOverview();renderEnquiries();renderTutors();renderTrials();renderFollowups()}
$("search").addEventListener("input",renderEnquiries);$("status").addEventListener("change",renderEnquiries);
$("match-enquiry").addEventListener("change",()=>{$("subject-filter").value="all";renderTutors()});$("subject-filter").addEventListener("change",renderTutors);
document.querySelectorAll("[data-open-form]").forEach(b=>b.addEventListener("click",()=>{$("enquiry-form").reset();$("new-enquiry").showModal()}));
$("cancel-dialog").addEventListener("click",()=>{$("enquiry-form").reset();$("new-enquiry").close()});
$("enquiry-form").addEventListener("submit",event=>{
 event.preventDefault();const form=event.currentTarget,data=Object.fromEntries(new FormData(form));
 const requiredFields=["parent","student","time"],blank=requiredFields.find(key=>!String(data[key]||"").trim());
 if(blank){const field=form.elements.namedItem(blank);field.setCustomValidity("Please enter a value without only spaces.");field.reportValidity();field.addEventListener("input",()=>field.setCustomValidity(""),{once:true});return}
 const newEnquiry={id:nextEnquiryId++,parent:data.parent.trim(),student:data.student.trim(),subject:data.subject,level:data.level,time:data.time.trim(),status:"New",note:data.note.trim()||"New enquiry received",follow:false};
 enquiries.unshift(newEnquiry);
 if(!persistDemoState()){enquiries.splice(enquiries.indexOf(newEnquiry),1);renderAll();return}
 form.reset();$("new-enquiry").close();showPage("enquiries");toast("Sample enquiry added.")
});
renderAll();