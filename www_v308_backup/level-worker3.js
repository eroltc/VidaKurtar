importScripts('lib/planck.min.js','phys3.js');
// 3.0.6: every job carries a wall-clock deadline; queued jobs that already expired return null at once (no backlog)
onmessage=e=>{const{id,D,seed,until}=e.data;let lv=null;try{if(!until||Date.now()<until)lv=self.HK3.gen(D,seed,{until})}catch(err){lv=null}postMessage({id,lv})};
