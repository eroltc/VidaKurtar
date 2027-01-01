p='/workspace/vida-kurtar/www/game3.js';s=open(p,encoding='utf-8').read()
def R(a,b):
    global s;assert s.count(a)==1,a[:70];s=s.replace(a,b)
R(""" fit={s,ox,oy};const tf=`translate(${ox}px,${oy}px) scale(${s})`;""",
""" if(mode==='duel'&&duel){const top=Math.round(vh*duel.topFrac),bh=vh-top,DR=DUEL_R;s=Math.min(vw/(DR.x1-DR.x0),bh/(DR.y1-DR.y0));ox=vw/2-(DR.x0+DR.x1)/2*s;oy=top+bh/2-(DR.y0+DR.y1)/2*s}
 fit={s,ox,oy};const tf=`translate(${ox}px,${oy}px) scale(${s})`;""")
R("""async function setup(){const my=++busyGen;""","""async function setup(){if(mode==='duel')return setupDuel();const my=++busyGen;""")
R("""board.plates.forEach((p,i)=>{p.tint=TK[Math.floor(R()*TK.length)];p.intro=i*isc});
 pendIns=(lv.inserts||[]).slice();""","""board.plates.forEach((p,i)=>{p.tint=TK[Math.floor(R()*TK.length)];p.intro=i*isc;p.src=i});
 pendIns=(lv.inserts||[]).slice();""")
R("""  if(board.canInsert(it.p)){pendIns.shift();if(window.__insHook)window.__insHook('before');const q=board.addPlate(it.p);""",
"""  if(board.canInsert(it.p)){const srcI=1000+((LVL&&LVL.inserts?LVL.inserts.length:pendIns.length)-pendIns.length);pendIns.shift();if(window.__insHook)window.__insHook('before');const q=board.addPlate(it.p);q.src=srcI;""")
R("""function updLv(){""","""function updLv(){if(mode==='duel')return;""")
R("""cv.addEventListener('pointerdown',e=>{if(paused||over||won||!board)return;""","""cv.addEventListener('pointerdown',e=>{if(paused||over||won||!board)return;if(mode==='duel'&&(!duel||duel.locked))return;""")
R(""" if(f.clear){const top=vt[vt.length-1];""",""" if(f.clear&&mode==='duel'&&duel&&!duel.ended){duel.score++;try{duel.cb.score&&duel.cb.score(duel.score)}catch(e){}}
 if(f.clear){const top=vt[vt.length-1];""")
R(""" if(f.over&&!over){over=true;SFX.lose();vib([40,60,40]);setTimeout(showLose,700)}""",
""" if(f.over&&!over&&mode==='duel'){over=true;SFX.lose();vib([40,60,40]);duelNext('over',1100)}
 else if(f.over&&!over){over=true;SFX.lose();vib([40,60,40]);setTimeout(showLose,700)}""")
R(""" if(board&&!won&&!over&&board.done()&&!flights.length&&!fallers.length)startWin();""",
""" if(board&&!won&&!over&&board.done()&&!flights.length&&!fallers.length){if(mode==='duel'){won=true;SFX.cheer();vib([20,30,20]);duelNext('clear',650)}else startWin()}""")
R("""function back(){if(!isOpen())return false;""","""function back(){if(!isOpen())return false;if(mode==='duel'){try{return window.HKDuel?HKDuel.back():true}catch(e){return true}}""")
R("""// ---------------- lose / endless over ----------------""",open('/workspace/vida-kurtar/tools310/duel_game3.js',encoding='utf-8').read()+"""// ---------------- lose / endless over ----------------""")
R("""window.HKGame={start,startEndless,back,isOpen,prefetch,get mode(){return mode},""",
"""window.HKGame={start,startEndless,back,isOpen,prefetch,get mode(){return mode},startDuel,duelGo,duelStop,endDuel,duelSnap,drawGhost,duelLevel,get duel(){return duel},""")
open(p,'w',encoding='utf-8').write(s)
