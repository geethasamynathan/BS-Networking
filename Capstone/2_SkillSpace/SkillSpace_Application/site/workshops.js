(function(root){
"use strict";
const workshops=[
{id:"W101",title:"Azure Cloud Essentials",category:"Technology",date:"15 February",duration:"2 hours",capacity:12},
{id:"W102",title:"Interview Readiness",category:"Career",date:"17 February",duration:"1 hour",capacity:8},
{id:"W103",title:"UI Design Studio",category:"Design",date:"19 February",duration:"2 hours",capacity:6},
{id:"W104",title:"JavaScript Practice Lab",category:"Technology",date:"20 February",duration:"2 hours",capacity:10},
{id:"W105",title:"Portfolio Review",category:"Career",date:"22 February",duration:"1 hour",capacity:0},
{id:"W106",title:"Accessible Interfaces",category:"Design",date:"24 February",duration:"90 minutes",capacity:4}];
function remaining(w, reservations){return Math.max(0,w.capacity-(reservations.includes(w.id)?1:0));}
function filterWorkshops(items,category,query){const q=query.trim().toLowerCase();return items.filter(w=>(!category||w.category===category)&&w.title.toLowerCase().includes(q));}
function reserve(id,reservations){const w=workshops.find(x=>x.id===id);if(!w||reservations.includes(id)||remaining(w,reservations)===0)return [...reservations];return [...reservations,id];}
function cancel(id,reservations){return reservations.filter(x=>x!==id);}
const api={workshops,remaining,filterWorkshops,reserve,cancel};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SkillSpace=api;
})(typeof globalThis!=="undefined"?globalThis:this);
