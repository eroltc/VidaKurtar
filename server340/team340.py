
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
