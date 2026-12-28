(function(root){
"use strict";
const categories=["Stationery","Electronics","Accessories"];
const seed=[
{id:"F101",description:"Blue notebook",location:"Library",category:"Stationery",foundDate:"2026-12-18",status:"Unclaimed"},
{id:"F102",description:"Black wireless mouse",location:"Computer lab",category:"Electronics",foundDate:"2026-12-20",status:"Unclaimed"},
{id:"F103",description:"Green pencil case",location:"Classroom",category:"Stationery",foundDate:"2026-12-26",status:"Unclaimed"},
{id:"F104",description:"Umbrella",location:"Library",category:"Accessories",foundDate:"2026-12-27",status:"Unclaimed"},
{id:"F105",description:"USB cable",location:"Computer lab",category:"Electronics",foundDate:"2026-12-17",status:"Returned"},
{id:"F106",description:"Grey scarf",location:"Cafeteria",category:"Accessories",foundDate:"2026-12-22",status:"Returned"}];
function validDate(value){if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const date=new Date(value+"T00:00:00Z");return !Number.isNaN(date.valueOf())&&date.toISOString().slice(0,10)===value;}
function initialItems(){return seed.map(x=>({...x}));}
function summarize(items){const unclaimed=items.filter(x=>x.status==="Unclaimed").length;return {total:items.length,unclaimed,returned:items.length-unclaimed};}
function filterItems(items,category,query){const q=query.trim().toLowerCase();return items.filter(x=>(!category||x.category===category)&&[x.description,x.location,x.id].some(v=>v.toLowerCase().includes(q)));}
function registerItem(items,input){const description=input.description.trim(),location=input.location.trim();if(!description||description.length>80||!location||location.length>60||!categories.includes(input.category)||!validDate(input.foundDate))throw Error("Enter valid item details and found date.");const max=items.reduce((n,x)=>Math.max(n,Number(x.id.slice(1))||0),100);return [...items,{id:"F"+(max+1),description,location,category:input.category,foundDate:input.foundDate,status:"Unclaimed"}];}
function toggleReturn(items,id){return items.map(x=>x.id===id?{...x,status:x.status==="Unclaimed"?"Returned":"Unclaimed"}:x);}
const api={validDate,initialItems,summarize,filterItems,registerItem,toggleReturn};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.FoundDesk=api;
})(typeof globalThis!=="undefined"?globalThis:this);
