"use client";
import {useEffect,useRef,useState} from "react";
import {queueAPI} from "../queue";
const branches={"chandigarh-22":"Sector 22, Chandigarh","karnal-7":"Sector 7, Karnal"};
const kinds={availability:"Medicine availability","symptom-demo":"Symptoms enquiry","prescription-demo":"Sample prescription","lab-demo":"Sample lab appointment"};
const states={submitted:"Submitted","under-review":"Under review",closed:"Closed"};
const roles={unassigned:"Unassigned","demo-pharmacist":"Demo pharmacist","demo-support":"Demo support"};
const cases={general:"General availability",refill:"Monthly refill",sample:"Sample fixture","cough-example":"Cough example","stomach-example":"Stomach discomfort example","skin-example":"Skin irritation example","blood-count":"Full blood count",glucose:"Blood glucose"};
const slots={"slot-a":"Sample slot A · 10:00 IST","slot-b":"Sample slot B · 15:00 IST"};
const date=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"});
const range=(values)=>Object.entries(values).map(([key,label])=><option key={key} value={key}>{label}</option>);
const endpoint=(branch,fields={})=>"/api/staff?"+new URLSearchParams({branch,...Object.fromEntries(Object.entries(fields).filter(([,v])=>v))});
export default function Staff(){
 const [branch,Branch]=useState("chandigarh-22"),[type,Type]=useState(""),[status,Status]=useState(""),[input,Input]=useState(""),[ref,Ref]=useState("");
 const [initial,Initial]=useState(false),[refresh,Refresh]=useState(0),[rows,Rows]=useState([]),[result,Result]=useState("loading"),[feedback,Feedback]=useState("");
 const [working,Working]=useState(false),[details,Details]=useState(null),[timeline,Timeline]=useState(null),[historyError,HistoryError]=useState(false);
 const guard=useRef(false),detailKey=useRef(0);
 useEffect(()=>{const b=new URLSearchParams(location.search).get("branch");if(Object.hasOwn(branches,b))Branch(b);Initial(true)},[]);
 useEffect(()=>{
  if(!initial)return;
  let alive=true;Result("loading");Rows([]);
  queueAPI("GET",undefined,endpoint(branch,{type,status,ref})).then(d=>{if(alive){Rows(d.requests);Result("ready")}},()=>{if(alive)Result("error")});
  return()=>{alive=false};
 },[branch,type,status,ref,refresh,initial]);
 function clearDetails(){detailKey.current++;Details(null);Timeline(null);HistoryError(false)}
 async function history(id){
  const key=++detailKey.current;Details(id);Timeline(null);HistoryError(false);
  try{const d=await queueAPI("GET",undefined,endpoint(branch,{id}));if(key===detailKey.current)Timeline(d.events)}
  catch{if(key===detailKey.current)HistoryError(true)}
 }
 async function update(row,field,value){
  if(guard.current)return;guard.current=true;Working(true);Feedback("");
  try{await queueAPI("PATCH",{branch,id:row.id,field,value,revision:row.revision},"/api/staff");Feedback(field==="status"?"Status updated.":"Test role updated.");if(details===row.id)await history(row.id)}
  catch(e){Feedback(e.message);if(details===row.id)await history(row.id)}
  finally{Refresh(n=>n+1);Working(false);guard.current=false}
 }
 function changeBranch(b){
  Branch(b);clearDetails();Feedback("");
  const url=new URL(location.href);url.searchParams.set("branch",b);window.history.replaceState(window.history.state,"",url);
 }
 return <><a className="skip" href="#main">Skip to content</a><div className="test-banner">Staff workflow test · sample data only</div>
 <main id="main" tabIndex={-1} className="public-main staff-main">
 <p className="eye">PRIVATE TEST WORKSPACE</p><h1>Staff queue</h1><p className="lead">Review sample requests one branch at a time. Assignments are test labels. They do not invite anyone or grant access.</p>
 <section className="paper staff-panel" aria-labelledby="staff-list">
 <div className="queueHead"><h2 id="staff-list">Branch requests</h2><button type="button" disabled={working||result==="loading"} onClick={()=>Refresh(n=>n+1)}>Refresh</button></div>
 <form className="staff-filters" onSubmit={e=>{e.preventDefault();clearDetails();Ref(input.trim());Refresh(n=>n+1)}}>
 <label>Branch<select value={branch} disabled={working} onChange={e=>changeBranch(e.target.value)}>{range(branches)}</select></label>
 <label>Request type<select value={type} disabled={working} onChange={e=>{clearDetails();Type(e.target.value)}}><option value="">All request types</option>{range(kinds)}</select></label>
 <label>Status<select value={status} disabled={working} onChange={e=>{clearDetails();Status(e.target.value)}}><option value="">All statuses</option>{range(states)}</select></label>
 <label>Request reference<input type="search" maxLength={39} placeholder="e.g. MB-123" value={input} disabled={working} onChange={e=>Input(e.target.value.replace(/[^A-Za-z0-9-]/g,""))}/></label>
 <button className="primary" disabled={working}>Search</button>
 {ref&&<button type="button" disabled={working} onClick={()=>{Input("");Ref("");clearDetails()}}>Clear search</button>}
 </form>
 <p role="status">{feedback|| (result==="loading"?"Loading requests…":result==="ready"?`${rows.length===100?"Latest 100":rows.length} ${rows.length===1?"request":"requests"} · ${branches[branch]}`:"")}</p>
 {result==="error"&&<p role="alert">Could not load this queue. Check your private sign-in and select Refresh to try again.</p>}
 {result==="ready"&&!rows.length&&<p>{type||status||ref?"No requests match these filters. Try clearing a filter.":"No sample requests for this branch yet. Create one from Home."}</p>}
 <ul className="staff-list">{rows.map(row=><li key={row.id}>
 <article><div className="staff-row"><div><h3>{kinds[row.kind]}</h3><p>{cases[row.scenario]}{row.slot?" · "+slots[row.slot]:""}</p><small className="request-id">{row.id}</small></div><p className="queue-state">{states[row.status]}</p></div>
 <div className="staff-controls">
 <label>Assigned role<select value={row.assignee} disabled={working||row.status==="closed"} onChange={e=>update(row,"assignee",e.target.value)}>{range(roles)}</select></label>
 {row.status!=="closed"&&<button type="button" className="primary" disabled={working} onClick={()=>update(row,"status",row.status==="submitted"?"under-review":"closed")}>{row.status==="submitted"?"Start review":"Close request"}</button>}
 <button type="button" aria-expanded={details===row.id} aria-controls={details===row.id?"timeline-"+row.id:undefined} disabled={working} onClick={()=>details===row.id?clearDetails():history(row.id)}>Activity history</button>
 </div>
 {details===row.id&&<div className="staff-timeline" id={"timeline-"+row.id}>
 <h4>Activity history <span>(IST)</span></h4>
 {historyError?<><p role="alert">Could not load the activity history.</p><button type="button" disabled={working} onClick={()=>history(row.id)}>Retry history</button></>:!timeline?<p role="status">Loading activity…</p>:!timeline.length?<p>No assignment or status changes recorded yet.</p>:<ol>{timeline.map((event,i)=>{const values=event.field==="status"?states:roles;return <li key={event.created_at+i}><time dateTime={event.created_at}>{date.format(new Date(event.created_at))}</time><p>{event.field==="status"?"Status":"Assigned role"}: {values[event.old_value]} → {values[event.new_value]}</p></li>})}</ol>}
 </div>}</article></li>)}</ul>
 </section></main></>;
}
