export async function mockFb(p,fake){
 const body=`window.VK_FB={x:1};(function(){var f={lb:${JSON.stringify(fake)}};var wk=null;
 function data(){if(!wk&&window.HKRank){wk=HKRank.weekKey();f=JSON.parse(JSON.stringify(f).split('__WK__').join(wk))}return f}
 var snap=function(o){return {val:function(){return o},forEach:function(cb){for(var k in o)cb({key:k,val:function(){return o[k]}.bind(null)})}}};
 function ref(path){var parts=path.split('/');return {once:function(){var o=data();for(var i=0;i<parts.length;i++)o=o?o[parts[i]]:null;
   if(path==='lb')return Promise.resolve({val:function(){return o},forEach:function(cb){Object.keys(o).forEach(function(k){cb({key:k,val:function(){return o[k]}})})}});return Promise.resolve({val:function(){return o||null}})},
  child:function(c){return ref(path+'/'+c)},set:function(v){window.__writes=(window.__writes||[]).concat([[path,v]]);return Promise.resolve()},update:function(v){window.__writes=(window.__writes||[]).concat([[path,'upd',v]]);return Promise.resolve()}}}
 firebase.initializeApp=function(){};try{Object.defineProperty(firebase,'apps',{value:[1]})}catch(e){}firebase.database=function(){return {ref:ref}};})();`;
 await p.route('**/lb-config.js',r=>r.fulfill({contentType:'application/javascript',body}));
 await p.route(/firebasedatabase|googleapis|gstatic/,r=>r.abort());
 // never touch live services from tests (hk-api presence, update checks, ...): only the local test server is reachable
 await p.route(u=>{const h=new URL(u).hostname;return h!=='127.0.0.1'&&h!=='localhost'},r=>r.abort());
}
