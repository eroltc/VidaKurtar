import numpy as np,wave,subprocess
sr=44100;D=5.4;N=int(sr*D);out=np.zeros((N,2))
rng=np.random.default_rng(7)
def tone(f,t0,dur,amp,pan=0.0,kind='bell'):
    n=int(dur*sr);t=np.arange(n)/sr
    if kind=='bell':
        s=(np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*2*f*t)*np.exp(-t*6)+0.25*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*9))*np.exp(-t*3.2)
    else:
        s=(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t)+0.15*np.sin(2*np.pi*3*f*t))*np.minimum(1,t*40)*np.exp(-t*1.4)
    s*=np.minimum(1,t*300)
    i0=int(t0*sr);i1=min(N,i0+n);s=s[:i1-i0]*amp
    out[i0:i1,0]+=s*(1-pan)/1;out[i0:i1,1]+=s*(1+pan)/1
nt=lambda m:440*2**((m-69)/12)
# 0-2.6s magical ascending sparkle run (C major pentatonic)
scale=[72,74,76,79,81,84,86,88,91,93,96]
for k,m in enumerate(scale):tone(nt(m),0.08+k*0.17,1.2,0.16,pan=np.sin(k)*0.5)
# shimmering glissando
for k in range(28):tone(nt(84+(k%12)*1.0+12*(k//12)),1.95+k*0.022,0.5,0.05,pan=rng.uniform(-.7,.7))
# ta-da chord at 2.6
for m,a in [(60,0.18),(64,0.16),(67,0.16),(72,0.18),(76,0.12),(79,0.1)]:tone(nt(m),2.62,2.6,a,kind='pad')
for m in [84,88,91,96]:tone(nt(m),2.62,1.6,0.08)
tone(nt(67),2.45,0.2,0.12);tone(nt(72),2.53,0.3,0.12)
# applause: many short filtered noise claps 2.6-5.4 with swell & fade
def clap(t0,amp,pan):
    n=int(0.035*sr);x=rng.normal(0,1,n);x=np.convolve(x,np.ones(3)/3,'same')
    # bandpass-ish: difference of smoothings
    lo=np.convolve(x,np.ones(12)/12,'same');x=x-lo
    env=np.exp(-np.arange(n)/sr*90);s=x*env*amp
    i0=int(t0*sr);i1=min(N,i0+n);s=s[:i1-i0];out[i0:i1,0]+=s*(1-pan);out[i0:i1,1]+=s*(1+pan)
t=2.62
while t<D-0.05:
    prog=(t-2.62)/(D-2.62);dens=900*min(1,prog*6)*(1-prog**2.2)+40
    clap(t,0.22*rng.uniform(.4,1.0)*(1-prog*0.6),rng.uniform(-.8,.8));t+=rng.exponential(1/dens)
# confetti twinkles during applause
for k in range(26):tone(nt(rng.choice([84,88,91,96,100])),2.8+rng.uniform(0,2.2),0.35,0.04,pan=rng.uniform(-.8,.8))
# master: fade out tail, normalize
fade=np.ones(N);fl=int(0.6*sr);fade[-fl:]=np.linspace(1,0,fl);out*=fade[:,None]
out/=np.abs(out).max()/0.85
pcm=(out*32767).astype(np.int16)
with wave.open('/tmp/cheer.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/cheer.wav','-c:a','aac','-b:a','128k','-movflags','+faststart','/workspace/vida-kurtar/www/media/en/win3/cheer.m4a'],check=True)
