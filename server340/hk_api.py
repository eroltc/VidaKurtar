#!/usr/bin/env python3
"""Hayvanları Kurtar live service (presence, admin messages, announcements).
Separate from the Firebase leaderboard, so 3.0.3 and older clients are unaffected.
Identity: every device gets a random device key (dk) on first contact; the server keeps only its SHA-256.
A uid that already has a key can only be used with that key. The admin is the device key bound to Erol's
leaderboard uid (ADMIN_UID) on its first contact (one-time, until BIND_DEADLINE); admin endpoints accept only that key.
Nothing secret ships in the APK."""
import json, os, sys, time, hashlib, secrets, threading, unicodedata, re
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
PORT=int(os.environ.get('HK_PORT','8096'))
STATE=os.environ.get('HK_STATE','/var/lib/hk-api/state.json')
ADMIN_UID=os.environ.get('HK_ADMIN_UID','0zlqhxs4')
# Admin binds to the first device that says hello as ADMIN_UID, but ONLY while an operator has armed a short window
# (hk_api.py arm-admin [minutes]). Default: disarmed, so nobody can grab the admin identity by racing to the public uid.
RESERVED={'eroltc','admin','yonetici','yönetici'}
ONLINE_S=70; MSG_TTL=24*3600; MAXTXT=240
lock=threading.Lock()
def now():return time.time()
def H(s):return hashlib.sha256(s.encode()).hexdigest()
def norm(n):
    n=unicodedata.normalize('NFKD',str(n or '')).lower()
    n=n.replace('ı','i').replace('İ','i')
    n=''.join(c for c in n if not unicodedata.combining(c))
    n=n.translate(str.maketrans({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','|':'l'}))
    return re.sub(r'[^a-z]','',n)
def load():
    try:
        with open(STATE) as f:return json.load(f)
    except Exception:return {'devices':{},'admin':None,'ann':None,'inbox':{}}
S=load();S.setdefault('inbox',{});S.setdefault('bindArm',0)
def save():
    tmp=STATE+'.tmp';os.makedirs(os.path.dirname(STATE),exist_ok=True)
    with open(tmp,'w') as f:json.dump(S,f)
    os.replace(tmp,STATE)
SESS={}          # uid -> session (memory only)
RATE={}          # ip -> [tokens, t]
def rate(ip,cost=1):
    b=RATE.get(ip,[30.0,now()]);t=now();b[0]=min(30.0,b[0]+(t-b[1])*0.5);b[1]=t
    if b[0]<cost:RATE[ip]=b;return False
    b[0]-=cost;RATE[ip]=b;return True
def clean_txt(s,n=MAXTXT):return re.sub(r'[\x00-\x1f<>]','',str(s or '')).strip()[:n]
def ann_live():
    a=S.get('ann')
    if a and a.get('until',0)>now():return {'id':a['id'],'text':a['text'],'until':int(a['until']*1000)}
    return None
def is_admin(uid,dk):
    a=S.get('admin');return bool(a and dk and uid==a['uid'] and H(dk)==a['h'])
def check_dev(uid,dk):
    d=S['devices'].get(uid);return bool(d and dk and H(dk)==d['h'])
def safe_name(uid,dk,name):
    name=clean_txt(name,16) or 'Oyuncu'
    if norm(name) in RESERVED and not is_admin(uid,dk):return None
    return name
# ---------------- 3.1.0 duels (additive) ----------------
# Everything below lives in memory only (never written to state.json) and is reached only through /duel/* paths,
# with its own size and rate limits, so 3.0.x clients and the existing endpoints behave exactly as before.
DPRES={}            # uid -> {'name','av','t','ver'}  (fed by /duel/poll; only 3.1.0+ apps in the foreground)
INV={}              # iid -> invite
MATCH={}            # mid -> match
DRATE={}            # uid -> [tokens,t]

# ---------------- 3.2.0 extras (additive): weekly duel leaderboard, friends, champion badges, Sunday tournament ----------------
# Persisted in a SEPARATE file (never touches state.json). Istanbul is UTC+3 all year (no DST since 2016).
XSTATE=os.environ.get('HK_XSTATE',os.path.join(os.path.dirname(STATE) or '.','hk_x.json'))
TOFS=float(os.environ.get('HK_NOW_OFS','0') or 0)          # test-only clock shift (seconds); 0 in production
TSLOT=int(os.environ.get('HK_TOUR_SLOT','300'))           # max seconds per tournament round
NOSHOW=int(os.environ.get('HK_TOUR_NOSHOW','60'))
IST=3*3600; PTS_WIN=3; PTS_DRAW=1; PAIR_CAP=3; FR_MAX=50; EMO_CD=3.0
def xload():
    try:
        with open(XSTATE) as f:x=json.load(f)
        assert isinstance(x,dict);return x
    except Exception:return {}
XS=xload()
for k in ('nm','lb','pair','fr','badge','tour'):XS.setdefault(k,{})
XDIRTY=[False]
def xsave():
    tmp=XSTATE+'.tmp';os.makedirs(os.path.dirname(XSTATE) or '.',exist_ok=True)
    with open(tmp,'w') as f:json.dump(XS,f)
    os.replace(tmp,XSTATE);XDIRTY[0]=False
def tnow():return now()+TOFS
def ist_day(t=None):return time.strftime('%Y-%m-%d',time.gmtime((tnow() if t is None else t)+IST))
def week_start(t=None):                                    # epoch of this week's Monday 00:00 Istanbul
    t=tnow() if t is None else t;g=time.gmtime(t+IST);return t-(g.tm_wday*86400+g.tm_hour*3600+g.tm_min*60+g.tm_sec)
def week_key(t=None):return ist_day(week_start(t))
def x_name(u):n=XS['nm'].get(u);return (n[0],n[1]) if n else ('Oyuncu',0)
def has_badge(u):b=XS['badge'].get(u);return bool(b and b.get('until',0)>tnow())
def x_award(m):
    """called once when a match ends: +3 win, +1 draw, 0 loss; a pair counts at most PAIR_CAP times per Istanbul day."""
    a,b=m['order'];w=m['winner'];wk=week_key();day=ist_day();pk='|'.join(sorted((a,b)))
    pd=XS['pair'].setdefault(day,{});n=pd.get(pk,0);counted=n<PAIR_CAP;pd[pk]=n+1
    L=XS['lb'].setdefault(wk,{})
    for u in (a,b):
        r=L.setdefault(u,{'p':0,'w':0,'l':0,'d':0})
        if w=='draw':r['d']+=1;r['p']+=PTS_DRAW if counted else 0
        elif w==u:r['w']+=1;r['p']+=PTS_WIN if counted else 0
        else:r['l']+=1
    m['counted']=counted;XDIRTY[0]=True
def lb_rank(wk):
    L=XS['lb'].get(wk,{})
    R=sorted(L.items(),key=lambda kv:(-kv[1]['p'],-kv[1]['w'],kv[1]['l'],x_name(kv[0])[0].lower()))
    return R
def lb_view(uid):
    wk=week_key();R=lb_rank(wk);top=[];me=None
    for i,(u,r) in enumerate(R):
        n,av=x_name(u)
        if i<10:top.append({'uid':u,'name':n,'av':av,'p':r['p'],'w':r['w'],'l':r['l'],'d':r['d'],'badge':has_badge(u),'rank':i+1})
        if u==uid:me={'rank':i+1,'p':r['p'],'w':r['w'],'l':r['l'],'d':r['d']}
    return {'ok':True,'wk':wk,'reset_in':int(week_start()+7*86400-tnow()),'top':top,'me':me,'n':len(R),'rule':{'win':PTS_WIN,'draw':PTS_DRAW,'cap':PAIR_CAP}}
def fr_view(uid):
    out=[]
    for u in XS['fr'].get(uid,[]):
        n,av=x_name(u);p=DPRES.get(u)
        if p:n,av=p['name'],p['av']
        out.append({'uid':u,'name':n,'av':av,'on':d_online(u),'busy':d_online(u) and d_busy(u),'badge':has_badge(u)})
    out.sort(key=lambda x:(not x['on'],x['busy'],x['name'].lower()));return out
# ---- Sunday tournament: sign-up 19:00-20:00 Istanbul, starts 20:00; 8-player single elimination ----
SEED8=[1,8,4,5,3,6,2,7];SEED4=[1,4,2,3];SEED2=[1,2]
def tour_times(t=None):
    ws=week_start(t);start=ws+6*86400+20*3600;return ws,start-3600,start
def present(u,s=15):p=DPRES.get(u);return bool(p and now()-p['t']<s)
def tour_get(t=None):
    wk=week_key(t);ws,op,st=tour_times(t);T=XS['tour'].get(wk)
    if T is None:T={'wk':wk,'state':'soon','signed':[],'open':op,'start':st};XS['tour'][wk]=T
    return T
def tour_make_match(T,g,t):
    a,b=g['a'],g['b'];mid=secrets.token_hex(6);seed=secrets.randbelow(2**31-1)+1;rt=now()
    def pl(u):x=DPRES.get(u) or {'name':x_name(u)[0],'av':x_name(u)[1]};return {'name':x['name'],'av':x['av'],'score':0,'k':0,'snap':None,'t':rt,'fin':False}
    for i in INV.values():
        if i['state']=='pending' and ({i['from'],i['to']}&{a,b}):i['state']='cancelled'
    MATCH[mid]={'id':mid,'seed':seed,'order':[a,b],'P':{a:pl(a),b:pl(b)},'t0':rt+LEAD+2,'end':rt+LEAD+2+DUR,'state':'live','winner':None,'reason':None,'tc':rt,
                'tour':{'wk':T['wk'],'r':g['r'],'i':g['i'],'rounds':len(T['br'])}}
    g['mid']=mid;g['st']='live'
def tour_tick():
    t=tnow();T=tour_get(t)
    if T['state']=='soon' and t>=T['open']:T['state']='signup';XDIRTY[0]=True
    if T['state']=='signup' and t>=T['start']:
        pres=[u for u in T['signed'] if present(u,30)]
        L=XS['lb'].get(T['wk'],{})
        pres.sort(key=lambda u:(-L.get(u,{}).get('p',0),T['signed'].index(u)))
        P=pres[:8];n=len(P);T['dropped']=[u for u in T['signed'] if u not in P]
        if n<4:T['state']='cancelled';T['why']='few';T['n']=n;XDIRTY[0]=True;return T
        size=8 if n>4 else 4;order=SEED8 if size==8 else SEED4
        slots=[P[s-1] if s<=n else None for s in order]
        T['seeds']={u:i+1 for i,u in enumerate(P)};T['size']=size;T['n']=n
        rounds=[];k=size
        while k>1:rounds.append([{'r':len(rounds),'i':i,'a':None,'b':None,'w':None,'st':'wait','mid':None,'sa':0,'sb':0} for i in range(k//2)]);k//=2
        for i,g in enumerate(rounds[0]):g['a'],g['b']=slots[2*i],slots[2*i+1]
        T['br']=rounds;T['state']='live';T['r']=0;T['rt']=t;XDIRTY[0]=True
    if T['state']=='live':
        r=T['r'];R=T['br'][r]
        for g in R:
            if g['st'] in('done',):continue
            a,b=g['a'],g['b']
            if g['st']=='wait':
                if a is None or b is None:
                    g['w']=a or b;g['st']='bye';continue
                pa,pb=present(a),present(b)
                busy=lambda u:any(m['state']=='live' and u in m['P'] for m in MATCH.values())
                if pa and pb and not busy(a) and not busy(b):tour_make_match(T,g,t);continue
                if t-T['rt']>NOSHOW:
                    if pa and not pb:g['w']=a;g['st']='wo'
                    elif pb and not pa:g['w']=b;g['st']='wo'
                    elif not pa and not pb:g['w']=a if T['seeds'].get(a,9)<T['seeds'].get(b,9) else b;g['st']='wo'
            elif g['st']=='live':
                m=MATCH.get(g['mid'])
                if not m:g['w']=a;g['st']='done';continue
                m_tick(m)
                if m['state']=='over':
                    pa_,pb_=m['P'][a],m['P'][b];g['sa'],g['sb']=pa_['score'],pb_['score'];w=m['winner']
                    if w=='draw':w=a if (pa_['k'],-T['seeds'].get(a,9))>(pb_['k'],-T['seeds'].get(b,9)) else b
                    g['w']=w;g['st']='done';XDIRTY[0]=True
        if all(g['st'] in('done','bye','wo') for g in R):
            if r+1>=len(T['br']):
                T['champ']=R[0]['w'];T['state']='done';T['tend']=t
                if T['champ']:XS['badge'][T['champ']]={'wk':T['wk'],'until':T['start']+7*86400}
                XDIRTY[0]=True
            elif t-T.get('rdone',t)>=0:
                if 'rdone' not in T:T['rdone']=t+12            # a short breather so the result screen can be seen
                elif t>=T['rdone']:
                    N=T['br'][r+1]
                    for g in N:g['a']=R[2*g['i']]['w'];g['b']=R[2*g['i']+1]['w']
                    T['r']=r+1;T['rt']=t;T.pop('rdone',None);XDIRTY[0]=True
    return T
def tour_pub(T,uid):
    t=tnow()
    def pp(u):
        if not u:return None
        n,av=x_name(u);p=DPRES.get(u)
        if p:n,av=p['name'],p['av']
        return {'uid':u,'name':n,'av':av,'seed':T.get('seeds',{}).get(u),'badge':has_badge(u)}
    v={'wk':T['wk'],'state':T['state'],'open_in':int(T['open']-t),'start_in':int(T['start']-t),'signed':uid in T['signed'],'n_signed':len(T['signed']),
       'names':[x_name(u)[0] if u not in DPRES else DPRES[u]['name'] for u in T['signed'][:16]],'why':T.get('why'),'n':T.get('n'),'size':T.get('size'),'r':T.get('r'),
       'champ':pp(T.get('champ')),'dropped':uid in T.get('dropped',[])}
    if 'br' in T:v['br']=[[{'a':pp(g['a']),'b':pp(g['b']),'w':g['w'],'st':g['st'],'sa':g['sa'],'sb':g['sb'],'me':uid in(g['a'],g['b'])} for g in R] for R in T['br']]
    return v
D_ONLINE_S=12; INV_TTL=20; DUR=int(os.environ.get('HK_DUEL_DUR','180')); LEAD=3.5; GONE_S=10; GRACE=3; SNAPMAX=14000
def drate(uid,cost=1):
    b=DRATE.get(uid,[40.0,now()]);t=now();b[0]=min(40.0,b[0]+(t-b[1])*6);b[1]=t
    if b[0]<cost:DRATE[uid]=b;return False
    b[0]-=cost;DRATE[uid]=b;return True
def d_online(u):p=DPRES.get(u);return bool(p and now()-p['t']<D_ONLINE_S)
def live_match(u):
    for m in MATCH.values():
        if m['state']=='live' and u in m['P']:return m
    return None
def pend_inv(u):
    t=now()
    for i in INV.values():
        if i['state']=='pending' and i['exp']>t and (i['from']==u or i['to']==u):return i
    return None
def d_busy(u):return bool(live_match(u) or pend_inv(u) or ('t_match' in globals() and t_match(u)))
def inv_tick():
    t=now()
    for i in INV.values():
        if i['state']=='pending' and i['exp']<=t:i['state']='expired'
def m_finish(m,winner,reason):
    if m['state']!='live':return
    if winner=='draw' and m.get('tour'):                 # knockout: a draw is broken by levels cleared, then by seed
        a_,b_=m['order'];sd=XS['tour'].get(m['tour']['wk'],{}).get('seeds',{})
        winner=a_ if (m['P'][a_]['k'],-sd.get(a_,9))>(m['P'][b_]['k'],-sd.get(b_,9)) else b_;reason='tb'
    m['state']='over';m['winner']=winner;m['reason']=reason;m['tover']=now()
    try:x_award(m)
    except Exception:pass
def m_tick(m):
    if m['state']!='live':return
    t=now();a,b=m['order']
    for u,o in ((a,b),(b,a)):
        if m['P'][u].get('left'):return m_finish(m,o,'left')
    if t>m['t0']+2:
        for u,o in ((a,b),(b,a)):
            if t-m['P'][u]['t']>GONE_S:return m_finish(m,o,'left')
    fin=all(m['P'][u].get('fin') for u in (a,b))
    if fin or t>m['end']+GRACE:
        sa,sb=m['P'][a]['score'],m['P'][b]['score']
        return m_finish(m,'draw' if sa==sb else (a if sa>sb else b),'time')
def m_view(m,u,snap=True):
    t=now();o=[x for x in m['order'] if x!=u][0];me=m['P'][u];op=m['P'][o]
    v={'mid':m['id'],'seed':m['seed'],'state':m['state'],'t0_in':round(m['t0']-t,3),'end_in':round(m['end']-t,3),'dur':DUR,
       'me':{'score':me['score'],'k':me['k']},
       'opp':{'uid':o,'name':op['name'],'av':op['av'],'score':op['score'],'k':op['k'],'fin':bool(op.get('fin')),'ago':round(t-op['t'],1),'emo':op.get('emo'),'badge':has_badge(o)},
       'tour':m.get('tour'),'fr':o in XS['fr'].get(u,[]),'viewers':viewers(m)}
    if snap:v['opp']['snap']=op.get('snap')
    if m['state']=='over':
        w=m['winner'];v['result']={'winner':'draw' if w=='draw' else ('me' if w==u else 'opp'),'reason':m['reason'],'me':me['score'],'opp':op['score'],'counted':m.get('counted',True),'pts':(PTS_WIN if w==u else PTS_DRAW if w=='draw' else 0) if m.get('counted',True) else 0}
    return v
def d_pub(u,me=None):p=DPRES[u];return {'uid':u,'name':p['name'],'av':p['av'],'busy':d_busy(u),'badge':has_badge(u),'fr':bool(me and u in XS['fr'].get(me,[]))}

# ---------------- 3.3.0 extras (additive): live spectating + cloud save (separate file hk_cloud.json) ----------------
CSTATE=os.environ.get('HK_CSTATE',os.path.join(os.path.dirname(STATE) or '.','hk_cloud.json'))
def cload():
    try:
        with open(CSTATE) as f:x=json.load(f)
        assert isinstance(x,dict);return x
    except Exception:return {}
XC=cload()
for k in ('r','c','d'):XC.setdefault(k,{})     # r: code->{dev,save,t}  c: unused  d: uid->code
CDIRTY=[False];CFAIL={};CMAX=60000;WATCH_S=6
CODE_AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
def csave():
    tmp=CSTATE+'.tmp'
    with open(tmp,'w') as f:json.dump(XC,f)
    os.replace(tmp,CSTATE);CDIRTY[0]=False
def c_new():
    while True:
        c=''.join(secrets.choice(CODE_AL) for _ in range(8))
        if c not in XC['r']:return c
def c_of(uid,make=True):
    c=XC['d'].get(uid)
    if c and XC['r'].get(c,{}).get('dev')==uid:return c
    if not make:return None
    c=c_new();XC['r'][c]={'dev':uid,'save':None,'t':0};XC['d'][uid]=c;CDIRTY[0]=True;return c
def c_fail_ok(key):
    t=now();L=[x for x in CFAIL.get(key,[]) if t-x<600];CFAIL[key]=L;return len(L)<5
def viewers(m):
    t=now();W=m.setdefault('W',{})
    for k in [k for k,v in W.items() if t-v>WATCH_S]:W.pop(k)
    return len(W)
def live_pub(m):
    t=now();a,b=m['order'];tr=m.get('tour')
    return {'mid':m['id'],'a':{'uid':a,'name':m['P'][a]['name'],'av':m['P'][a]['av'],'score':m['P'][a]['score'],'badge':has_badge(a)},
            'b':{'uid':b,'name':m['P'][b]['name'],'av':m['P'][b]['av'],'score':m['P'][b]['score'],'badge':has_badge(b)},
            'end_in':round(m['end']-t,1),'t0_in':round(m['t0']-t,1),'dur':DUR,'tour':tr,'final':bool(tr and tr.get('r')==tr.get('rounds',0)-1),'viewers':viewers(m)}
def extra330(h,p,uid,d,ip,dk=''):
    t=now()
    if p=='/duel/live':
        L=[live_pub(m) for m in MATCH.values() if m['state']=='live']
        L.sort(key=lambda x:(not x['final'],not x['tour'],x['end_in']));return h.out(200,{'ok':True,'live':L[:20]})
    if p=='/duel/watch':
        m=MATCH.get(clean_txt(d.get('mid'),16))
        if not m:return h.out(200,{'ok':False,'err':'nf'})
        if uid not in m['P'] and m['state']=='live':m.setdefault('W',{})[uid]=t
        v=live_pub(m);v['state']=m['state']
        for k in ('a','b'):v[k]['snap']=m['P'][v[k]['uid']].get('snap');v[k]['k']=m['P'][v[k]['uid']]['k'];v[k]['emo']=m['P'][v[k]['uid']].get('emo')
        if m['state']=='over':w=m['winner'];v['winner']='draw' if w=='draw' else ('a' if w==m['order'][0] else 'b')
        return h.out(200,{'ok':True,'match':v})
    if p=='/duel/cloud/code':
        c=c_of(uid);
        if d.get('regen'):
            r=XC['r'].pop(c);c=c_new();XC['r'][c]=r;XC['d'][uid]=c;CDIRTY[0]=True
        return h.out(200,{'ok':True,'code':c,'t':XC['r'][c]['t']})
    if p=='/duel/cloud/push':
        c=XC['d'].get(uid);r=XC['r'].get(c) if c else None
        if c and r and r.get('dev')!=uid:return h.out(200,{'ok':False,'err':'moved'})
        if not r:
            if c:return h.out(200,{'ok':False,'err':'moved'})   # this device's code was taken over by another phone
            c=c_of(uid);r=XC['r'][c]
        sv=d.get('save')
        if not isinstance(sv,dict):return h.out(400,{'err':'save'})
        b=json.dumps(sv)
        if len(b)>CMAX:return h.out(413,{'err':'big'})
        r['save']=sv;r['t']=t;CDIRTY[0]=True;return h.out(200,{'ok':True,'code':c,'t':t})
    if p in ('/duel/cloud/peek','/duel/cloud/restore'):
        if not (c_fail_ok('u'+uid) and c_fail_ok('i'+ip)):return h.out(429,{'ok':False,'err':'locked'})
        c=re.sub('[^A-Z0-9]','',str(d.get('code') or '').upper())[:8];r=XC['r'].get(c)
        if not r or not r.get('save'):
            CFAIL.setdefault('u'+uid,[]).append(t);CFAIL.setdefault('i'+ip,[]).append(t);return h.out(200,{'ok':False,'err':'bad'})
        sv=r['save']
        if r['dev']==uid:return h.out(200,{'ok':False,'err':'self'})
        if p=='/duel/cloud/peek':return h.out(200,{'ok':True,'t':r['t'],'sum':{'name':sv.get('name'),'lv':sv.get('level') or sv.get('lv'),'carrots':sv.get('carrots')}})
        old=XC['d'].get(uid)
        if old and old!=c and XC['r'].get(old,{}).get('dev')==uid:XC['r'].pop(old,None)
        prev=r['dev'];r['dev']=uid;
        a=S.get('admin')
        if a and a.get('uid')==prev and dk:S['admin']={'uid':uid,'h':H(dk),'t':now(),'via':'cloud','from':prev};save()   # admin follows the cloud save
        XC['d'][uid]=c;XC['d'][prev]='~'+c;CDIRTY[0]=True   # old phone: marked moved, stops syncing
        fr=XS['fr'].get(prev)
        if fr:XS['fr'][uid]=list(dict.fromkeys(XS['fr'].get(uid,[])+fr))[:FR_MAX];XDIRTY[0]=True
        return h.out(200,{'ok':True,'save':sv,'code':c})
    return None
# ---------------- 3.4.0 extras (additive): 2v2 team duel (separate file hk_team.json; in-memory lobby) ----------------
TSTATE=os.environ.get('HK_TSTATE',os.path.join(os.path.dirname(STATE) or '.','hk_team.json'))
TDIRTY=[False];TEAM={};TINV={};TQ=[];TMATCH={}
def tload():
    try:
        with open(TSTATE) as f:o=json.load(f)
        o.setdefault('st',{});return o
    except Exception:return {'st':{}}
def tsave():
    tmp=TSTATE+'.tmp'
    with open(tmp,'w') as f:json.dump(XT,f,separators=(',',':'))
    os.replace(tmp,TSTATE);TDIRTY[0]=False
XT=tload()
def t_of(u):
    for T in TEAM.values():
        if u in T['m']:return T
    return None
def t_match(u):
    for m in TMATCH.values():
        if m['state']=='live' and u in m['P']:return m
    return None
def t_pl(u,t):x=DPRES.get(u) or {'name':x_name(u)[0],'av':x_name(u)[1]};return {'name':x['name'],'av':x['av'],'score':0,'k':0,'snap':None,'t':t,'fin':False}
def t_award(m):
    wk=week_key();day=ist_day();L=XS['lb'].setdefault(wk,{});w=m['winner']
    pk='T|'+'|'.join(sorted(m['P']));pd=XS['pair'].setdefault(day,{});n=pd.get(pk,0);counted=n<PAIR_CAP;pd[pk]=n+1
    for ti,tm in enumerate(m['teams']):
        for u in tm:
            r=L.setdefault(u,{'p':0,'w':0,'l':0,'d':0});s=XT['st'].setdefault(u,{'w':0,'l':0,'d':0})
            if w=='draw':r['d']+=1;s['d']+=1;r['p']+=PTS_DRAW if counted else 0
            elif w==ti:r['w']+=1;s['w']+=1;r['p']+=PTS_WIN if counted else 0
            else:r['l']+=1;s['l']+=1
    m['counted']=counted;XDIRTY[0]=True;TDIRTY[0]=True
def t_sum(m,ti):return sum(m['P'][u]['score'] for u in m['teams'][ti])
def t_finish(m,winner,reason):
    if m['state']!='live':return
    m['state']='over';m['winner']=winner;m['reason']=reason;m['tover']=now()
    try:t_award(m)
    except Exception as e:print('t_award',e)
def t_tick(m):
    if m['state']!='live':return
    t=now()
    for ti in (0,1):
        if all(m['P'][u].get('left') or (t>m['t0']+2 and t-m['P'][u]['t']>GONE_S) for u in m['teams'][ti]):return t_finish(m,1-ti,'left')
    act=[u for u in m['P'] if not m['P'][u].get('left')]
    if all(m['P'][u].get('fin') for u in act) or t>m['end']+GRACE:
        a,b=t_sum(m,0),t_sum(m,1);return t_finish(m,'draw' if a==b else (0 if a>b else 1),'time')
def t_view(m,u):
    t=now();mi=0 if u in m['teams'][0] else 1
    def pp(x):p=m['P'][x];return {'uid':x,'name':p['name'],'av':p['av'],'score':p['score'],'k':p['k'],'fin':bool(p.get('fin')),'left':bool(p.get('left')),'ago':round(t-p['t'],1),'snap':p.get('snap') if x!=u else None,'badge':has_badge(x)}
    mate=[x for x in m['teams'][mi] if x!=u][0]
    v={'mid':m['id'],'seed':m['seed'],'state':m['state'],'t0_in':round(m['t0']-t,3),'end_in':round(m['end']-t,3),'dur':DUR,'me':pp(u),'mate':pp(mate),'opp':[pp(x) for x in m['teams'][1-mi]],'us':t_sum(m,mi),'them':t_sum(m,1-mi)}
    if m['state']=='over':
        w=m['winner'];c=m.get('counted',True)
        v['result']={'winner':'draw' if w=='draw' else ('me' if w==mi else 'opp'),'reason':m['reason'],'us':v['us'],'them':v['them'],'counted':c,'pts':(PTS_WIN if w==mi else PTS_DRAW if w=='draw' else 0) if c else 0}
    return v
def t_pub(T):return [{'uid':u,'name':(DPRES.get(u) or {'name':x_name(u)[0]})['name'],'av':(DPRES.get(u) or {'av':x_name(u)[1]})['av'],'on':d_online(u)} for u in T['m']]
def t_tryq():
    t=now()
    for T in list(TQ):
        if T['id'] not in TEAM or not all(d_online(u) for u in T['m']) or any(t_match(u) or live_match(u) for u in T['m']):TQ.remove(T);T['q']=False
    while len(TQ)>=2:
        A=TQ.pop(0);B=TQ.pop(0);A['q']=B['q']=False
        mid=secrets.token_hex(6);seed=secrets.randbelow(2**31-1)+1
        P={u:t_pl(u,t) for u in A['m']+B['m']}
        TMATCH[mid]={'id':mid,'seed':seed,'teams':[list(A['m']),list(B['m'])],'P':P,'t0':t+LEAD,'end':t+LEAD+DUR,'state':'live','winner':None,'reason':None,'tc':t}
        for T in (A,B):
            for u in T['m']:
                for i in INV.values():
                    if i['state']=='pending' and u in (i['from'],i['to']):i['state']='cancelled'
def team(h,p,uid,d):
    t=now();T=t_of(uid);op=d.get('op')
    for i in TINV.values():
        if i['state']=='pending' and i['exp']<=t:i['state']='expired'
    if p=='/duel/team/state':
        t_tryq();T=t_of(uid);m=t_match(uid)
        if not m:
            for x in TMATCH.values():
                if uid in x['P'] and x['state']=='over' and t-x['tover']<20 and not x['P'][uid].get('seen'):m=x
        r={'ok':True,'team':({'id':T['id'],'m':t_pub(T),'lead':T['m'][0]==uid,'q':T['q'],'nq':len(TQ)} if T else None),
           'inv_in':[{'id':i['id'],'name':i['fname'],'av':i['fav'],'exp_in':round(i['exp']-t,1)} for i in TINV.values() if i['to']==uid and i['state']=='pending'],
           'inv_out':[{'id':i['id'],'to':i['to'],'name':i['tname'],'state':i['state'],'exp_in':round(i['exp']-t,1)} for i in TINV.values() if i['from']==uid and t-i['t']<INV_TTL+15],
           'st':XT['st'].get(uid,{'w':0,'l':0,'d':0})}
        if m:t_tick(m);r['match']=t_view(m,uid)
        return h.out(200,r)
    if p=='/duel/team/invite':
        to=clean_txt(d.get('to'),24)
        if to not in XS['fr'].get(uid,[]):return h.out(200,{'ok':False,'err':'notfriend'})
        if not d_online(to):return h.out(200,{'ok':False,'err':'offline'})
        if T:return h.out(200,{'ok':False,'err':'inteam'})
        if t_of(to) or d_busy(to) or t_match(to):return h.out(200,{'ok':False,'err':'busy'})
        for i in TINV.values():
            if i['from']==uid and i['state']=='pending':i['state']='cancelled'
        me=DPRES.get(uid) or {'name':'Oyuncu','av':0};iid=secrets.token_hex(6)
        TINV[iid]={'id':iid,'from':uid,'to':to,'fname':me['name'],'fav':me['av'],'tname':DPRES[to]['name'],'t':t,'exp':t+INV_TTL,'state':'pending'}
        return h.out(200,{'ok':True,'id':iid,'exp_in':INV_TTL})
    if p=='/duel/team/answer':
        i=TINV.get(clean_txt(d.get('id'),16))
        if not i or i['to']!=uid or i['state']!='pending':return h.out(200,{'ok':False,'err':'nf'})
        if not d.get('accept'):i['state']='declined';return h.out(200,{'ok':True})
        a=i['from']
        if not d_online(a) or t_of(a) or T:i['state']='expired';return h.out(200,{'ok':False,'err':'gone'})
        tid=secrets.token_hex(6);TEAM[tid]={'id':tid,'m':[a,uid],'q':False,'t':t};i['state']='accepted'
        for j in TINV.values():
            if j is not i and j['state']=='pending' and ({j['from'],j['to']}&{a,uid}):j['state']='cancelled'
        return h.out(200,{'ok':True})
    if p=='/duel/team/cancel':
        for i in TINV.values():
            if i['from']==uid and i['state']=='pending':i['state']='cancelled'
        return h.out(200,{'ok':True})
    if p=='/duel/team/queue':
        if not T:return h.out(200,{'ok':False,'err':'noteam'})
        if op=='leave':
            if T in TQ:TQ.remove(T)
            T['q']=False;return h.out(200,{'ok':True})
        if not all(d_online(u) for u in T['m']):return h.out(200,{'ok':False,'err':'mate_off'})
        if not T['q']:T['q']=True;TQ.append(T)
        t_tryq();return h.out(200,{'ok':True})
    if p=='/duel/team/disband':
        if T:
            if T in TQ:TQ.remove(T)
            TEAM.pop(T['id'],None)
        return h.out(200,{'ok':True})
    if p in ('/duel/team/sync','/duel/team/leave'):
        m=TMATCH.get(clean_txt(d.get('mid'),16))
        if not m or uid not in m['P']:return h.out(200,{'ok':False,'err':'nf'})
        me=m['P'][uid]
        if p=='/duel/team/leave':
            if m['state']=='live':me['left']=True;t_tick(m)
            me['seen']=True;return h.out(200,{'ok':True,'match':t_view(m,uid)})
        if m['state']=='live':
            me['t']=t
            if t<=m['end']+GRACE:
                try:me['score']=max(me['score'],max(0,min(9999,int(d.get('score') or 0))))
                except Exception:pass
                try:me['k']=max(0,min(9999,int(d.get('k') or 0)))
                except Exception:pass
                sn=d.get('snap')
                if isinstance(sn,dict):
                    try:
                        if len(json.dumps(sn))<=SNAPMAX:me['snap']=sn
                    except Exception:pass
            if d.get('fin') and t>=m['end']-1:me['fin']=True
            t_tick(m)
        else:me['seen']=True
        return h.out(200,{'ok':True,'match':t_view(m,uid)})
    return h.out(404,{'err':'nf'})
def team_gc(t):
    for k in [k for k,i in TINV.items() if t-i['t']>300]:TINV.pop(k,None)
    for k in [k for k,m in TMATCH.items() if (m['state']=='over' and t-m.get('tover',t)>900) or t-m['tc']>DUR+1800]:TMATCH.pop(k,None)
    for k in [k for k,T in TEAM.items() if not any(u in DPRES for u in T['m'])]:
        T=TEAM.pop(k)
        if T in TQ:TQ.remove(T)
def duel(h,p,uid,dk,d,ip=''):
    if not drate(uid,1):return h.out(429,{'err':'rate'})
    with lock:
        if not check_dev(uid,dk):return h.out(403,{'err':'dk'})
        t=now();inv_tick()
        if p.startswith('/duel/team/'):return team(h,p,uid,d)
        if p in ('/duel/live','/duel/watch') or p.startswith('/duel/cloud/'):
            r=extra330(h,p,uid,d,ip,dk)
            return r
        if p=='/duel/poll':
            nm=safe_name(uid,dk,d.get('name'))
            av=int(d.get('av') or 0)%5 if str(d.get('av') or '0').isdigit() else 0
            DPRES[uid]={'name':nm or 'Oyuncu','av':av,'t':t,'ver':clean_txt(d.get('ver'),10)}
            if XS['nm'].get(uid)!=[nm or 'Oyuncu',av]:XS['nm'][uid]=[nm or 'Oyuncu',av];XDIRTY[0]=True
            inc=[{'id':i['id'],'from':i['from'],'name':i['fname'],'av':i['fav'],'exp_in':round(i['exp']-t,1),'re':i['re']} for i in INV.values() if i['to']==uid and i['state']=='pending']
            out=None
            for i in INV.values():
                if i['from']==uid and (i['state']=='pending' or t-i['t']<INV_TTL+30) and not i.get('seen'):
                    if out is None or i['t']>out['t']:out=i
            r={'ok':True,'inv_in':inc,'n':sum(1 for u in DPRES if u!=uid and d_online(u))}
            if out:
                r['inv_out']={'id':out['id'],'to':out['to'],'name':out['tname'],'state':out['state'],'exp_in':round(out['exp']-t,1),'mid':out.get('mid')}
                if out['state']!='pending':out['seen']=True
            try:
                T=tour_tick();tp=tour_pub(T,uid);tp.pop('br',None);tp.pop('names',None);r['tour']=tp
            except Exception:pass
            r['fon']=[u for u in XS['fr'].get(uid,[]) if d_online(u)];r['badge']=has_badge(uid)
            m=live_match(uid)
            if m:m_tick(m);r['match']=m_view(m,uid,snap=False)
            return h.out(200,r)
        if p=='/duel/online':
            L=[d_pub(u,uid) for u in DPRES if u!=uid and d_online(u)]
            L.sort(key=lambda x:(x['busy'],not x['fr'],x['name'].lower()));return h.out(200,{'ok':True,'online':L[:100],'n':len(L)})
        if p=='/duel/lb':return h.out(200,lb_view(uid))
        if p=='/duel/friends':return h.out(200,{'ok':True,'friends':fr_view(uid)})
        if p=='/duel/friend':
            to=clean_txt(d.get('to'),24);F=XS['fr'].setdefault(uid,[])
            if d.get('op')=='del':
                if to in F:F.remove(to);XDIRTY[0]=True
                return h.out(200,{'ok':True,'friends':fr_view(uid)})
            if to==uid or to not in XS['nm']:return h.out(200,{'ok':False,'err':'nf'})
            if to not in F:
                if len(F)>=FR_MAX:return h.out(200,{'ok':False,'err':'full'})
                F.append(to);XDIRTY[0]=True
            return h.out(200,{'ok':True,'friends':fr_view(uid)})
        if p=='/duel/emo':
            m=MATCH.get(clean_txt(d.get('mid'),16))
            if not m or uid not in m['P'] or m['state']!='live':return h.out(200,{'ok':False,'err':'nf'})
            me=m['P'][uid];e=d.get('e')
            if not isinstance(e,int) or not 0<=e<6:return h.out(200,{'ok':False,'err':'e'})
            if t-me.get('emot',0)<EMO_CD:return h.out(200,{'ok':False,'err':'cd','wait':round(EMO_CD-(t-me.get('emot',0)),1)})
            me['emot']=t;me['emo']=[(me.get('emo') or [0])[0]+1,e];return h.out(200,{'ok':True})
        if p=='/duel/tour':
            T=tour_tick();op=d.get('op')
            if op=='join':
                if T['state']!='signup':return h.out(200,{'ok':False,'err':'closed','tour':tour_pub(T,uid)})
                if uid not in T['signed']:
                    if len(T['signed'])>=64:return h.out(200,{'ok':False,'err':'full','tour':tour_pub(T,uid)})
                    T['signed'].append(uid);XDIRTY[0]=True
            elif op=='leave' and T['state']=='signup' and uid in T['signed']:T['signed'].remove(uid);XDIRTY[0]=True
            return h.out(200,{'ok':True,'tour':tour_pub(T,uid)})
        if p=='/duel/invite':
            to=clean_txt(d.get('to'),24)
            if to==uid or to not in DPRES or not d_online(to):return h.out(200,{'ok':False,'err':'offline'})
            if live_match(uid):return h.out(200,{'ok':False,'err':'self_busy'})
            for i in INV.values():                      # one outgoing request at a time: a new one replaces the old
                if i['from']==uid and i['state']=='pending':i['state']='cancelled'
            if d_busy(to):return h.out(200,{'ok':False,'err':'busy'})
            me=DPRES.get(uid) or {'name':'Oyuncu','av':0}
            iid=secrets.token_hex(6)
            INV[iid]={'id':iid,'from':uid,'to':to,'fname':me['name'],'fav':me['av'],'tname':DPRES[to]['name'],'t':t,'exp':t+INV_TTL,'state':'pending','re':bool(d.get('re'))}
            return h.out(200,{'ok':True,'id':iid,'exp_in':INV_TTL})
        if p=='/duel/cancel':
            i=INV.get(clean_txt(d.get('id'),16))
            if i and i['from']==uid and i['state']=='pending':i['state']='cancelled'
            return h.out(200,{'ok':True})
        if p=='/duel/answer':
            i=INV.get(clean_txt(d.get('id'),16))
            if not i or i['to']!=uid:return h.out(200,{'ok':False,'err':'nf'})
            if i['state']!='pending':return h.out(200,{'ok':False,'err':i['state']})
            if not d.get('accept'):i['state']='declined';return h.out(200,{'ok':True})
            a=i['from']
            if not d_online(a) or live_match(a) or live_match(uid):i['state']='expired';return h.out(200,{'ok':False,'err':'gone'})
            mid=secrets.token_hex(6);seed=secrets.randbelow(2**31-1)+1
            def pl(u):x=DPRES.get(u) or {'name':'Oyuncu','av':0};return {'name':x['name'],'av':x['av'],'score':0,'k':0,'snap':None,'t':t,'fin':False}
            m={'id':mid,'seed':seed,'order':[a,uid],'P':{a:pl(a),uid:pl(uid)},'t0':t+LEAD,'end':t+LEAD+DUR,'state':'live','winner':None,'reason':None,'tc':t}
            MATCH[mid]=m;i['state']='accepted';i['mid']=mid
            for j in INV.values():                      # any other request to/from either player is void now
                if j is not i and j['state']=='pending' and ({j['from'],j['to']}&{a,uid}):j['state']='cancelled'
            return h.out(200,{'ok':True,'match':m_view(m,uid)})
        if p in ('/duel/sync','/duel/leave'):
            m=MATCH.get(clean_txt(d.get('mid'),16))
            if not m or uid not in m['P']:return h.out(200,{'ok':False,'err':'nf'})
            me=m['P'][uid]
            if p=='/duel/leave':
                if m['state']=='live':me['left']=True;m_tick(m)
                return h.out(200,{'ok':True,'match':m_view(m,uid,snap=False)})
            if m['state']=='live':
                me['t']=t
                if t<=m['end']+GRACE:
                    try:sc=max(0,min(9999,int(d.get('score') or 0)))
                    except Exception:sc=me['score']
                    me['score']=max(me['score'],sc)
                    try:me['k']=max(0,min(9999,int(d.get('k') or 0)))
                    except Exception:pass
                    sn=d.get('snap')
                    if isinstance(sn,dict):
                        try:
                            if len(json.dumps(sn))<=SNAPMAX:me['snap']=sn
                        except Exception:pass
                if d.get('fin') and t>=m['end']-1:me['fin']=True
                m_tick(m)
            return h.out(200,{'ok':True,'match':m_view(m,uid)})
    return h.out(404,{'err':'nf'})
def duel_gc(t):
    try:team_gc(t)
    except Exception:pass
    for k in [k for k,i in INV.items() if t-i['t']>300]:INV.pop(k,None)
    for k in [k for k,m in MATCH.items() if (m['state']=='over' and t-m.get('tover',t)>900) or t-m['tc']>DUR+1800]:MATCH.pop(k,None)
    for u in [u for u,p in DPRES.items() if t-p['t']>600]:DPRES.pop(u,None)
    for u in [u for u,b in DRATE.items() if t-b[1]>600]:DRATE.pop(u,None)
    try:
        tour_tick();keep=set(ist_day(tnow()-k*86400) for k in range(2))
        for k in [k for k in XS['pair'] if k not in keep]:XS['pair'].pop(k);XDIRTY[0]=True
        for k in sorted(XS['lb'])[:-8]:XS['lb'].pop(k);XDIRTY[0]=True
        for k in sorted(XS['tour'])[:-6]:XS['tour'].pop(k);XDIRTY[0]=True
    except Exception:pass
def xflush():
    while True:
        time.sleep(3)
        with lock:
            try:
                tour_tick()
                if XDIRTY[0]:xsave()
                if CDIRTY[0]:csave()
                if TDIRTY[0]:tsave()
            except Exception as e:print('xflush',e)
class Hd(BaseHTTPRequestHandler):
    server_version='hk';sys_version=''
    def log_message(self,*a):pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin','*');self.send_header('Access-Control-Allow-Headers','content-type');self.send_header('Access-Control-Allow-Methods','POST, GET, OPTIONS')
    def out(self,code,obj):
        b=json.dumps(obj,ensure_ascii=False).encode();self.send_response(code);self.cors()
        self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_OPTIONS(self):self.send_response(204);self.cors();self.end_headers()
    def do_GET(self):
        if self.path.rstrip('/') in ('','/ping'):return self.out(200,{'ok':True,'ann':ann_live()})
        return self.out(404,{'err':'nf'})
    def duel_post(self,ip,n):
        if n>(65536 if '/duel/cloud/' in self.path else 16384):return self.out(413,{'err':'big'})
        try:d=json.loads(self.rfile.read(n) or b'{}');assert isinstance(d,dict)
        except Exception:return self.out(400,{'err':'json'})
        uid=clean_txt(d.get('uid'),24);dk=str(d.get('dk') or '')[:80]
        if not re.fullmatch(r'[a-z0-9]{4,24}',uid or ''):return self.out(400,{'err':'uid'})
        return duel(self,self.path.split('?')[0].rstrip('/'),uid,dk,d,ip)
    def do_POST(self):
        ip=self.headers.get('X-Forwarded-For',self.client_address[0]).split(',')[0].strip()
        n=int(self.headers.get('Content-Length') or 0)
        if self.path.split('?')[0].rstrip('/').startswith('/duel/'):return self.duel_post(ip,n)
        if n>4096:return self.out(413,{'err':'big'})
        try:d=json.loads(self.rfile.read(n) or b'{}');assert isinstance(d,dict)
        except Exception:return self.out(400,{'err':'json'})
        p=self.path.split('?')[0].rstrip('/')
        if not rate(ip,1 if p in('/beat','/bye') else 2):return self.out(429,{'err':'rate'})
        uid=clean_txt(d.get('uid'),24);dk=str(d.get('dk') or '')[:80]
        if not re.fullmatch(r'[a-z0-9]{4,24}',uid or ''):return self.out(400,{'err':'uid'})
        with lock:
            if p=='/hello':
                dev=S['devices'].get(uid);new=None
                if uid==ADMIN_UID and not S.get('admin'):
                    try:S['bindArm']=load().get('bindArm',0)   # pick up an arm done by the CLI while the service was running
                    except Exception:pass
                if dev is None:
                    new=secrets.token_hex(24);S['devices'][uid]={'h':H(new),'t':now()};dk=new
                    if uid==ADMIN_UID and not S.get('admin') and now()<S.get('bindArm',0):
                        S['admin']={'uid':uid,'h':H(new),'t':now()}
                        S['bindArm']=0
                    save()
                elif not check_dev(uid,dk):return self.out(403,{'err':'dk'})
                r={'ok':True,'admin':is_admin(uid,dk),'ann':ann_live(),'nameOk':safe_name(uid,dk,d.get('name')) is not None}
                if new:r['dk']=new
                return self.out(200,r)
            if not check_dev(uid,dk):return self.out(403,{'err':'dk'})
            if p=='/beat':
                nm=safe_name(uid,dk,d.get('name'))
                SESS[uid]={'uid':uid,'name':nm or 'Oyuncu','scr':clean_txt(d.get('scr'),16),'mode':clean_txt(d.get('mode'),12),'lv':int(d.get('lv') or 0) if str(d.get('lv') or '0').isdigit() else 0,
                           'av':int(d.get('av') or 0)%5 if str(d.get('av') or '0').isdigit() else 0,'ver':clean_txt(d.get('ver'),10),'t':now(),'since':SESS.get(uid,{}).get('since',now())}
                box=S['inbox'].pop(uid,[]);box=[m for m in box if m['t']>now()-MSG_TTL]
                if box:save()
                return self.out(200,{'ok':True,'msgs':box,'ann':ann_live()})
            if p=='/bye':SESS.pop(uid,None);return self.out(200,{'ok':True})
            if p=='/name':return self.out(200,{'ok':safe_name(uid,dk,d.get('name')) is not None})
            if p.startswith('/admin/'):
                if not is_admin(uid,dk):return self.out(403,{'err':'admin'})
                if p=='/admin/online':
                    t=now();L=[dict(s,ago=int(t-s['t'])) for s in SESS.values() if t-s['t']<ONLINE_S]
                    L.sort(key=lambda s:s['ago']);return self.out(200,{'ok':True,'online':L,'ann':ann_live()})
                if p=='/admin/msg':
                    to=clean_txt(d.get('to'),24);txt=clean_txt(d.get('text'))
                    if not txt or to not in S['devices']:return self.out(400,{'err':'to'})
                    S['inbox'].setdefault(to,[]).append({'id':secrets.token_hex(6),'text':txt,'from':'Admin','t':now()});S['inbox'][to]=S['inbox'][to][-20:];save()
                    return self.out(200,{'ok':True})
                if p=='/admin/ann':
                    txt=clean_txt(d.get('text'));mins=max(1,min(24*60,int(d.get('minutes') or 15)))
                    if not txt:return self.out(400,{'err':'text'})
                    S['ann']={'id':secrets.token_hex(6),'text':txt,'until':now()+mins*60};save();return self.out(200,{'ok':True,'ann':ann_live()})
                if p=='/admin/ann/clear':S['ann']=None;save();return self.out(200,{'ok':True,'ann':None})
        return self.out(404,{'err':'nf'})
def gc():
    while True:
        time.sleep(60)
        with lock:
            t=now()
            for u in [u for u,s in SESS.items() if t-s['t']>600]:SESS.pop(u,None)
            for ip in [i for i,b in RATE.items() if t-b[1]>600]:RATE.pop(ip,None)
            duel_gc(t)
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='arm-admin':
        mins=int(sys.argv[2]) if len(sys.argv)>2 else 15;S['bindArm']=now()+mins*60;save()
        print('admin bind armed for %d min; next /hello from %s becomes admin'%(mins,ADMIN_UID));sys.exit(0)
    if len(sys.argv)>1 and sys.argv[1]=='unbind-admin':     # lets Erol re-bind after a reinstall (next contact from ADMIN_UID)
        S['admin']=None;S['devices'].pop(ADMIN_UID,None);save();print('admin unbound');sys.exit(0)
    if len(sys.argv)>1 and sys.argv[1]=='status':print(json.dumps({'admin':bool(S.get('admin')),'admin_uid':(S.get('admin') or {}).get('uid'),'armed_for_s':max(0,int(S.get('bindArm',0)-now())),'devices':len(S['devices']),'ann':ann_live()}));sys.exit(0)
    threading.Thread(target=gc,daemon=True).start();threading.Thread(target=xflush,daemon=True).start()
    ThreadingHTTPServer(('127.0.0.1',PORT),Hd).serve_forever()
