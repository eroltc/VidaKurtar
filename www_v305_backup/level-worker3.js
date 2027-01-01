importScripts('lib/planck.min.js','phys3.js');
onmessage=e=>{const{id,D,seed}=e.data;let lv=null;try{lv=self.HK3.gen(D,seed)}catch(err){}postMessage({id,lv})};
