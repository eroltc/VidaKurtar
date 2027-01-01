'use strict';
// background level generation (keeps the UI thread free); same deterministic generator as level.js
importScripts('level.js');
onmessage=e=>{const n=e.data|0;try{postMessage({n,L:self.HKLevel.generate(n)})}catch(err){postMessage({n,err:String(err)})}};
