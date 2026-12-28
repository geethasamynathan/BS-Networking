(function(root){
"use strict";
const seed=[
{id:"L101",title:"Projector image not visible",location:"Lab A",category:"Electrical",priority:"High",status:"Open"},
{id:"L102",title:"Keyboard keys sticking",location:"Lab B",category:"Computers",priority:"Low",status:"Open"},
{id:"L103",title:"Wi-Fi access point offline",location:"Lab C",category:"Network",priority:"High",status:"Open"},
{id:"L104",title:"Power socket replaced",location:"Lab A",category:"Electrical",priority:"Medium",status:"Resolved"},
{id:"L105",title:"Desktop login repaired",location:"Lab B",category:"Computers",priority:"High",status:"Resolved"},
{id:"L106",title:"Network cable intermittent",location:"Lab D",category:"Network",priority:"Medium",status:"Open"}];
function initialTickets(){return seed.map(t=>({...t}));}
function summarize(tickets){const open=tickets.filter(t=>t.status==="Open").length;return {total:tickets.length,open,resolved:tickets.length-open};}
function filterTickets(tickets,category,query){const q=query.trim().toLowerCase();return tickets.filter(t=>(!category||t.category===category)&&[t.title,t.location,t.id].some(v=>v.toLowerCase().includes(q)));}
function createTicket(tickets,input){const title=input.title.trim(),location=input.location.trim();if(!title||title.length>80||!location||location.length>50||!["Computers","Electrical","Network"].includes(input.category)||!["Low","Medium","High"].includes(input.priority))throw new Error("Enter valid fault details.");const max=tickets.reduce((n,t)=>Math.max(n,Number(t.id.slice(1))||0),100);return [...tickets,{id:"L"+(max+1),title,location,category:input.category,priority:input.priority,status:"Open"}];}
function toggleStatus(tickets,id){return tickets.map(t=>t.id===id?{...t,status:t.status==="Open"?"Resolved":"Open"}:t);}
const api={initialTickets,summarize,filterTickets,createTicket,toggleStatus};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.LabAssist=api;
})(typeof globalThis!=="undefined"?globalThis:this);
