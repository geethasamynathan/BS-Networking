(function(root){
"use strict";
const capacities=Object.freeze({"Zone A":4,"Zone B":3,"Zone C":3}),types=["Box","Envelope","Other"];
const seed=[
{id:"P101",label:"Textbook box",zone:"Zone A",type:"Box",status:"Awaiting"},
{id:"P102",label:"Art supplies",zone:"Zone A",type:"Box",status:"Awaiting"},
{id:"P103",label:"Document envelope",zone:"Zone B",type:"Envelope",status:"Awaiting"},
{id:"P104",label:"Document folder",zone:"Zone B",type:"Other",status:"Collected"},
{id:"P105",label:"Sports kit",zone:"Zone C",type:"Other",status:"Collected"},
{id:"P106",label:"Stationery box",zone:"Zone C",type:"Box",status:"Awaiting"}];
function initialParcels(){return seed.map(p=>({...p}));}
function summarize(parcels){const awaiting=parcels.filter(p=>p.status==="Awaiting").length;return {total:parcels.length,awaiting,collected:parcels.length-awaiting};}
function filterParcels(parcels,zone,query){const q=query.trim().toLowerCase();return parcels.filter(p=>(!zone||p.zone===zone)&&[p.label,p.id].some(v=>v.toLowerCase().includes(q)));}
function hasSpace(parcels,zone){return Object.hasOwn(capacities,zone)&&parcels.filter(p=>p.zone===zone&&p.status==="Awaiting").length<capacities[zone];}
function registerParcel(parcels,input){const label=input.label.trim();if(!label||label.length>80||!Object.hasOwn(capacities,input.zone)||!types.includes(input.type))throw Error("Enter valid parcel details.");if(!hasSpace(parcels,input.zone))throw Error(input.zone+" is full. Select another zone.");const max=parcels.reduce((n,p)=>Math.max(n,Number(p.id.slice(1))||0),100);return [...parcels,{id:"P"+(max+1),label,zone:input.zone,type:input.type,status:"Awaiting"}];}
function toggleCollection(parcels,id){const parcel=parcels.find(p=>p.id===id);if(!parcel)return [...parcels];if(parcel.status==="Collected"&&!hasSpace(parcels,parcel.zone))throw Error(parcel.zone+" is full; cannot undo collection.");return parcels.map(p=>p.id===id?{...p,status:p.status==="Awaiting"?"Collected":"Awaiting"}:p);}
const api={capacities,initialParcels,summarize,filterParcels,hasSpace,registerParcel,toggleCollection};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ParcelPoint=api;
})(typeof globalThis!=="undefined"?globalThis:this);
