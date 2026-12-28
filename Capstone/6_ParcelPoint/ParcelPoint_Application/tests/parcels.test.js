const test=require("node:test"),assert=require("node:assert/strict");
const {initialParcels,summarize,filterParcels,registerParcel,toggleCollection}=require("../site/parcels.js");
const sample={label:"Notebook box",zone:"Zone A",type:"Box"};
test("six seed records: four awaiting, two collected; independent copies",()=>{let p=initialParcels();assert.deepEqual(summarize(p),{total:6,awaiting:4,collected:2});p[0].status="Collected";assert.equal(initialParcels()[0].status,"Awaiting");});
test("zone and case-insensitive label or ID search",()=>{assert.deepEqual(filterParcels(initialParcels(),"Zone B"," document ").map(p=>p.id),["P103","P104"]);assert.equal(filterParcels(initialParcels(),"","p106").length,1);});
test("register new awaiting parcel with unique id",()=>{let p=initialParcels(),next=registerParcel(p,sample);assert.equal(next.at(-1).id,"P107");assert.deepEqual(summarize(next),{total:7,awaiting:5,collected:2});assert.equal(p.length,6);});
test("reject full zone or invalid label",()=>{let p=registerParcel(registerParcel(initialParcels(),sample),sample);assert.throws(()=>registerParcel(p,sample),/full/);assert.throws(()=>registerParcel(initialParcels(),{...sample,label:" "}),/valid/);});
test("collection and undo update counts",()=>{let p=toggleCollection(initialParcels(),"P101");assert.deepEqual(summarize(p),{total:6,awaiting:3,collected:3});assert.deepEqual(summarize(toggleCollection(p,"P101")),{total:6,awaiting:4,collected:2});});
test("undo fails when a freed zone has since filled",()=>{let p=toggleCollection(initialParcels(),"P101");for(let i=0;i<3;i++)p=registerParcel(p,sample);assert.throws(()=>toggleCollection(p,"P101"),/full/);});
