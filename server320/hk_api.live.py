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
def d_busy(u):return bool(live_match(u) or pend_inv(u))
def inv_tick():
    t=now()
    for i in INV.values():
        if i['state']=='pending' and i['exp']<=t:i['state']='expired'
def m_finish(m,winner,reason):
    if m['state']!='live':return
    m['state']='over';m['winner']=winner;m['reason']=reason;m['tover']=now()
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
       'opp':{'uid':o,'name':op['name'],'av':op['av'],'score':op['score'],'k':op['k'],'fin':bool(op.get('fin')),'ago':round(t-op['t'],1)}}
    if snap:v['opp']['snap']=op.get('snap')
    if m['state']=='over':
        w=m['winner'];v['result']={'winner':'draw' if w=='draw' else ('me' if w==u else 'opp'),'reason':m['reason'],'me':me['score'],'opp':op['score']}
    return v
def d_pub(u):p=DPRES[u];return {'uid':u,'name':p['name'],'av':p['av'],'busy':d_busy(u)}
def duel(h,p,uid,dk,d):
    if not drate(uid,1):return h.out(429,{'err':'rate'})
    with lock:
        if not check_dev(uid,dk):return h.out(403,{'err':'dk'})
        t=now();inv_tick()
        if p=='/duel/poll':
            nm=safe_name(uid,dk,d.get('name'))
            av=int(d.get('av') or 0)%5 if str(d.get('av') or '0').isdigit() else 0
            DPRES[uid]={'name':nm or 'Oyuncu','av':av,'t':t,'ver':clean_txt(d.get('ver'),10)}
            inc=[{'id':i['id'],'from':i['from'],'name':i['fname'],'av':i['fav'],'exp_in':round(i['exp']-t,1),'re':i['re']} for i in INV.values() if i['to']==uid and i['state']=='pending']
            out=None
            for i in INV.values():
                if i['from']==uid and (i['state']=='pending' or t-i['t']<INV_TTL+30) and not i.get('seen'):
                    if out is None or i['t']>out['t']:out=i
            r={'ok':True,'inv_in':inc,'n':sum(1 for u in DPRES if u!=uid and d_online(u))}
            if out:
                r['inv_out']={'id':out['id'],'to':out['to'],'name':out['tname'],'state':out['state'],'exp_in':round(out['exp']-t,1),'mid':out.get('mid')}
                if out['state']!='pending':out['seen']=True
            m=live_match(uid)
            if m:m_tick(m);r['match']=m_view(m,uid,snap=False)
            return h.out(200,r)
        if p=='/duel/online':
            L=[d_pub(u) for u in DPRES if u!=uid and d_online(u)]
            L.sort(key=lambda x:(x['busy'],x['name'].lower()));return h.out(200,{'ok':True,'online':L[:100],'n':len(L)})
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
    for k in [k for k,i in INV.items() if t-i['t']>300]:INV.pop(k,None)
    for k in [k for k,m in MATCH.items() if (m['state']=='over' and t-m.get('tover',t)>900) or t-m['tc']>DUR+1800]:MATCH.pop(k,None)
    for u in [u for u,p in DPRES.items() if t-p['t']>600]:DPRES.pop(u,None)
    for u in [u for u,b in DRATE.items() if t-b[1]>600]:DRATE.pop(u,None)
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
        if n>16384:return self.out(413,{'err':'big'})
        try:d=json.loads(self.rfile.read(n) or b'{}');assert isinstance(d,dict)
        except Exception:return self.out(400,{'err':'json'})
        uid=clean_txt(d.get('uid'),24);dk=str(d.get('dk') or '')[:80]
        if not re.fullmatch(r'[a-z0-9]{4,24}',uid or ''):return self.out(400,{'err':'uid'})
        return duel(self,self.path.split('?')[0].rstrip('/'),uid,dk,d)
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
    threading.Thread(target=gc,daemon=True).start()
    ThreadingHTTPServer(('127.0.0.1',PORT),Hd).serve_forever()
