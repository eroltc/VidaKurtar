import json,urllib.request,time,subprocess,os,sys,datetime
PORT=27320;B=f'http://127.0.0.1:{PORT}'
def ofs_for(target_utc):return target_utc-time.time()
now=datetime.datetime.utcnow();d=(6-now.weekday())%7
sun=datetime.datetime(now.year,now.month,now.day)+datetime.timedelta(days=d)
tgt=(sun+datetime.timedelta(hours=16,minutes=58,seconds=40)).replace(tzinfo=datetime.timezone.utc).timestamp()
env=dict(os.environ,HK_PORT=str(PORT),HK_STATE='/tmp/t320/state.json',HK_XSTATE='/tmp/t320/x.json',HK_NOW_OFS=str(tgt-time.time()),HK_DUEL_DUR='6',HK_TOUR_NOSHOW='8',HK_ADMIN_UID='zzadmin1')
os.system('rm -rf /tmp/t320;mkdir -p /tmp/t320')
P=subprocess.Popen([sys.executable,'/workspace/vida-kurtar/server320/hk_api.py'],env=env);time.sleep(1)
def post(p,d):
    r=urllib.request.Request(B+p,data=json.dumps(d).encode(),headers={'content-type':'application/json'})
    try:return json.loads(urllib.request.urlopen(r).read())
    except urllib.error.HTTPError as e:return {'http':e.code,**json.loads(e.read() or b'{}')}
U={}
for n in ['ali','bea','can','dov','eda','fat']:
    r=post('/hello',{'uid':'u'+n+'x','name':n});U[n]={'uid':'u'+n+'x','dk':r['dk']}
def q(n,p,**k):return post(p,dict(uid=U[n]['uid'],dk=U[n]['dk'],**k))
names=list(U)
def pollall(skip=()):
    out={}
    for n in names:
        if n not in skip:out[n]=q(n,'/duel/poll',name=n.title(),av=1,ver='3.2.0')
    return out
ok=lambda c,m:print(('PASS ' if c else 'FAIL ')+m)
# leaderboard + pair cap + emojis + friends with plain duels
pollall()
for i in range(4):
    pollall();inv=q('ali','/duel/invite',to=U['bea']['uid']);a=q('bea','/duel/answer',id=inv['id'],accept=1);mid=a['match']['mid']
    if i==0:
        time.sleep(4);e1=q('ali','/duel/emo',mid=mid,e=2);e2=q('ali','/duel/emo',mid=mid,e=0);v=q('bea','/duel/sync',mid=mid,score=0,k=0)
        ok(e1.get('ok') and e2.get('err')=='cd' and v['match']['opp']['emo']==[1,2],'emoji send + cooldown + relay')
    q('ali','/duel/leave',mid=mid) if i==3 else None
    while True:
        r1=q('ali','/duel/sync',mid=mid,score=5,k=1,fin=1);r2=q('bea','/duel/sync',mid=mid,score=3,k=1,fin=1)
        if r1['match']['state']=='over':break
        time.sleep(0.5)
lb=q('can','/duel/lb');a=[x for x in lb['top'] if x['name']=='Ali'][0]
ok(a['p']==9 and a['w']==3 and lb['top'][0]['name']=='Ali','win=+3, pair cap 3/day -> ali 9p (got %s), 4th match uncounted'%a['p'])
ok(q('ali','/duel/lb')['me']['rank']==1 and q('bea','/duel/lb')['me']['rank']==2,'own rank')
f=q('ali','/duel/friend',to=U['bea']['uid']);ok(f['ok'] and f['friends'][0]['on'],'add friend + online flag')
ok(q('ali','/duel/poll',name='Ali',av=1,ver='3.2.0')['fon']==[U['bea']['uid']],'poll lists online friends')
ok(not q('ali','/duel/friend',to='nobodyxx')['ok'],'cannot friend unknown uid')
# tournament
t=q('ali','/duel/tour');ok(t['tour']['state']=='signup','signup open Sunday 19:59 (state=%s)'%t['tour']['state'])
for n in ['ali','bea','can','dov','eda']:q(n,'/duel/tour',op='join')
ok(q('fat','/duel/tour')['tour']['n_signed']==5,'5 signed')
# wait until 20:00 (~20s) keeping everyone present except fat
st=time.time()
while time.time()-st<120:
    T=q('ali','/duel/tour')['tour'];pollall(skip={'dov'} if T['start_in']<22 else ())
    if T['state']!='signup':break
    time.sleep(2)
ok(T['state']=='live' and T['size']==8 and T['n']==5,'starts 20:00 with 5 -> 8-bracket w/ byes')
br=T['br'][0];print([(g['a'] and g['a']['name'],g['b'] and g['b']['name']) for g in br])
# play rounds: everybody keeps syncing; dov goes absent (no-show)
absent={'dov'}
st=time.time();champ=None
while time.time()-st<150:
    res=pollall(skip=absent)
    for n,r in res.items():
        m=r.get('match')
        if m and m['state']=='live':
            q(n,'/duel/sync',mid=m['mid'],score=len(n)+ord(n[0])%5,k=1,fin=1)
    T=q('ali','/duel/tour')['tour']
    if T['state']=='done':champ=T['champ'];break
    time.sleep(1)
print(json.dumps([[ (g['a'] and g['a']['name'],g['b'] and g['b']['name'],g['st'],g['sa'],g['sb']) for g in R] for R in T['br']]))
ok(T['state']=='done' and champ,'tournament completes, champion=%s'%(champ and champ['name']))
ok(any(g['st']=='wo' for R in T['br'] for g in R),'no-show auto-advance used')
cu=[n for n in U if U[n]['uid']==champ['uid']][0]
ok(q('can','/duel/lb')['top'] and any(x.get('badge') for x in q('can','/duel/online')['online']+[]) or q(cu,'/duel/poll',name=cu,av=1,ver='3.2.0')['badge'],'champion badge set')
time.sleep(4);P.terminate();time.sleep(.5)
x=json.load(open('/tmp/t320/x.json'));ok('lb' in x and x['badge'],'persisted to separate x.json')
s=json.load(open('/tmp/t320/state.json'));ok(set(s)=={'devices','admin','ann','inbox','bindArm'},'state.json schema untouched: %s'%sorted(s))
