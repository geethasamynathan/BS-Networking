"use strict";
const {initialTickets,summarize,filterTickets,createTicket,toggleStatus}=LabAssist;
const el=id=>document.getElementById(id),key="labassist-tickets-v1";
let tickets=initialTickets();
try{const stored=localStorage.getItem(key);if(stored){const parsed=JSON.parse(stored);if(Array.isArray(parsed)&&parsed.every(t=>t&&["id","title","location","category","priority","status"].every(k=>typeof t[k]==="string")&&["Open","Resolved"].includes(t.status)&&["Low","Medium","High"].includes(t.priority)&&["Computers","Electrical","Network"].includes(t.category)))tickets=parsed;}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(tickets));}catch{el("message").textContent="Storage unavailable; changes last until reload.";}}
function make(name,cls,value){const node=document.createElement(name);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node;}
function render(){
 const summary=summarize(tickets);for(const name of ["total","open","resolved"])el(name).textContent=summary[name];
 const items=filterTickets(tickets,el("category").value,el("search").value);el("tickets").replaceChildren();
 if(!items.length)el("tickets").append(make("p","muted","No matching tickets."));
 for(const t of items){const article=make("article","ticket"),details=make("div"),tags=make("div","tags");tags.append(make("span","tag",t.category),make("span","tag "+t.priority.toLowerCase(),t.priority),make("span","tag "+(t.status==="Resolved"?"resolved":""),t.status));details.append(tags,make("h3","",t.title),make("p","",t.id+" · "+t.location));
 const action=make("button",t.status==="Resolved"?"secondary":"",t.status==="Open"?"Mark resolved":"Reopen");action.type="button";action.setAttribute("aria-label",action.textContent+" "+t.id);action.addEventListener("click",()=>{tickets=toggleStatus(tickets,t.id);el("message").textContent=t.id+" status updated.";save();render();});article.append(details,action);el("tickets").append(article);}
}
el("report").addEventListener("submit",e=>{e.preventDefault();try{tickets=createTicket(tickets,{title:el("title").value,location:el("location").value,category:el("new-category").value,priority:el("new-priority").value});el("message").textContent="Ticket "+tickets.at(-1).id+" created.";el("report").reset();save();render();}catch(err){el("message").textContent=err.message;}});
el("category").addEventListener("change",render);el("search").addEventListener("input",render);
el("reset").addEventListener("click",()=>{tickets=initialTickets();el("category").value="";el("search").value="";el("report").reset();el("message").textContent="Demo reset.";save();render();});
fetch("version.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(v=>el("release").textContent="Release "+v.version).catch(()=>el("release").textContent="Release unavailable");render();
