"use strict";
const {workshops,remaining,filterWorkshops,reserve,cancel}=SkillSpace;
const el=id=>document.getElementById(id), key="skillspace-reservations-v1";
let reservations=[];
try{const saved=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(saved))reservations=[...new Set(saved.filter(id=>workshops.some(w=>w.id===id&&w.capacity>0)))];}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(reservations));}catch{el("message").textContent="Browser storage unavailable; changes last until reload.";}}
function render(){
el("total").textContent=workshops.length;el("seats").textContent=workshops.reduce((sum,w)=>sum+remaining(w,reservations),0);el("reserved").textContent=reservations.length;
const items=filterWorkshops(workshops,el("category").value,el("search").value);el("workshops").replaceChildren();
if(!items.length){const p=document.createElement("p");p.textContent="No matching workshops.";el("workshops").append(p);}
for(const w of items){const card=document.createElement("article"), booked=reservations.includes(w.id), seats=remaining(w,reservations);
card.innerHTML='<span class="tag"></span><h3></h3><p class="muted"></p><div class="meta"><span></span><strong></strong></div>';
card.querySelector(".tag").textContent=w.category;card.querySelector("h3").textContent=w.title;card.querySelector("p").textContent=w.id+" · "+w.date;card.querySelector(".meta span").textContent=w.duration;card.querySelector(".meta strong").textContent=seats+" seats left";
const b=document.createElement("button");b.textContent=booked?"Cancel reservation":seats?"Reserve seat":"Sold out";b.disabled=!booked&&!seats;if(booked)b.className="secondary";b.addEventListener("click",()=>{reservations=booked?cancel(w.id,reservations):reserve(w.id,reservations);el("message").textContent=booked?"Reservation cancelled.":"Seat reserved.";persist();render();});card.append(b);el("workshops").append(card);}
}
el("category").addEventListener("change",render);el("search").addEventListener("input",render);el("reset").addEventListener("click",()=>{reservations=[];el("message").textContent="Demo reset.";persist();render();});
fetch("version.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(v=>el("release").textContent="Release "+v.version).catch(()=>el("release").textContent="Release unavailable");render();
