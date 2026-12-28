const test=require("node:test"),assert=require("node:assert/strict");
const {workshops,remaining,filterWorkshops,reserve,cancel}=require("../site/workshops.js");
test("six workshops and forty seats",()=>{assert.equal(workshops.length,6);assert.equal(workshops.reduce((s,w)=>s+w.capacity,0),40);});
test("category and search combine",()=>{assert.deepEqual(filterWorkshops(workshops,"Technology","azure").map(w=>w.id),["W101"]);});
test("search is case insensitive",()=>{assert.equal(filterWorkshops(workshops,"","  DESIGN ").length,1);});
test("reserve decreases available seat and prevents duplicate",()=>{let r=reserve("W101",[]);assert.equal(remaining(workshops[0],r),11);assert.deepEqual(reserve("W101",r),r);});
test("sold out and unknown cannot be reserved",()=>{assert.deepEqual(reserve("W105",[]),[]);assert.deepEqual(reserve("unknown",[]),[]);});
test("cancel restores seat",()=>{assert.equal(remaining(workshops[0],cancel("W101",["W101"])),12);});
