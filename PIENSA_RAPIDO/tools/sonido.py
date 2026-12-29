"""Sintetiza la biblioteca de efectos y la música original de PIENSA RÁPIDO.
Todo se genera por código, con semilla fija, y se guarda en public/sfx/*.mp3."""
import os, subprocess, tempfile, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "sfx")
SR = 44100
rng = np.random.default_rng(7)

def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))

def filt(x, lo=0, hi=20000):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))

def env(d, a=0.005, k=8):
    t = T(d); return np.minimum(1, t / a) * np.exp(-t * k)

def swell(d, a, r):
    t = T(d); return np.clip(np.minimum(t / a, (d - t) / r), 0, 1)

def slow(d, hz, seed=0):
    r = np.random.default_rng(seed); n = int(d * hz) + 3
    v = r.random(n); x = T(d) * hz; i = x.astype(int); u = x - i; u = u * u * (3 - 2 * u)
    return v[i] * (1 - u) + v[i + 1] * u

def metal(d, base, partials=(1, 1.47, 2.09, 2.76, 3.6, 5.2), k=5):
    t = T(d); y = np.zeros_like(t)
    for i, p in enumerate(partials):
        y += np.sin(2 * np.pi * base * p * (1 + rng.uniform(-.01, .01)) * t) * np.exp(-t * k * (1 + i * .35)) / (1 + i * .3)
    return y

def place(dst, src, at, g=1.0):
    i = int(at * SR); n = min(len(src), len(dst) - i)
    if n > 0: dst[i:i + n] += src[:n] * g
    return dst

def loopify(x, f=1.0):
    n = int(f * SR); y = x[:-n].copy(); r = np.linspace(0, 1, n)
    y[:n] = x[:n] * r + x[-n:] * (1 - r); return y

def verb(x, d=1.2, mix=.3):
    ir = filt(noise(d), 100, 5000) * np.exp(-T(d) * 5 / d)
    y = np.fft.irfft(np.fft.rfft(x, len(x) + len(ir)) * np.fft.rfft(ir, len(x) + len(ir)))[:len(x)]
    y /= np.max(np.abs(y)) + 1e-9; x = x / (np.max(np.abs(x)) + 1e-9)
    return x * (1 - mix) + y * mix

def viento():
    d = 11; a = filt(noise(d), 80, 600); b = filt(noise(d), 500, 1400); c = filt(noise(d), 1800, 2600)
    g = slow(d, .6, 1); h = slow(d, 1.1, 2)
    y = a / a.max() * (.5 + g) + b / b.max() * (.15 + .5 * h ** 2) + c / c.max() * .12 * g ** 3
    return loopify(y)

def crujido():
    d = 1.4; t = T(d); y = np.zeros_like(t)
    rate = 18 + 30 * np.sin(t / d * np.pi)
    ph = np.cumsum(rate / SR); ticks = np.where(np.diff(np.floor(ph)) > 0)[0]
    for i in ticks:
        m = metal(.12, 140 + 60 * np.sin(i / SR * 3), k=30); place(y, m, i / SR, .6 + .4 * rng.random())
    y += np.sin(2 * np.pi * (70 + 30 * t) * t) * .5 * swell(d, .2, .4)
    return verb(y * swell(d, .1, .3), .8, .25)

def golpe():
    d = 1.6; y = metal(d, 110, k=3.5) + metal(d, 233, k=6) * .5
    y += filt(noise(d), 200, 4000) * env(d, .001, 40) * 1.5
    t = T(d); y += np.sin(2 * np.pi * 55 * t) * env(d, .002, 8) * 1.5
    return verb(y, 1.5, .3)

def tornillos():
    d = 1.8; y = np.zeros(int(d * SR))
    for i in range(9):
        at = i * .13 + rng.uniform(0, .08)
        place(y, metal(.25, 1800 + rng.uniform(0, 1600), k=28), at, (1 - i / 11) * .8)
    return verb(y, .6, .2)

def paso():
    d = .35; return metal(d, 180, k=22) * .7 + filt(noise(d), 150, 2500) * env(d, .002, 35) + np.sin(2 * np.pi * 80 * T(d)) * env(d, .002, 25)

def latido():
    d = .7; t = T(.25); b = np.sin(2 * np.pi * (60 - 25 * t / .25) * t) * env(.25, .008, 18)
    y = np.zeros(int(d * SR)); place(y, b, 0); place(y, b, .2, .7); return y

def respira():
    d = 1.6; y = np.zeros(int(d * SR))
    i = filt(noise(.55), 700, 3500) * np.sin(np.linspace(0, np.pi, int(.55 * SR))) ** 1.5
    e = filt(noise(.8), 300, 1800) * np.sin(np.linspace(0, np.pi, int(.8 * SR))) ** 2
    place(y, i, 0, .7); place(y, e, .65); return y

def jadeo():
    d = .9; y = np.zeros(int(d * SR))
    for at, lo in ((0, 800), (.45, 350)):
        s = filt(noise(.38), lo, 3000) * np.sin(np.linspace(0, np.pi, int(.38 * SR))) ** 1.2
        place(y, s, at)
    return y

def tic():
    d = .5; t = T(d)
    return (np.sin(2 * np.pi * 1200 * t) * env(d, .001, 30) + np.sin(2 * np.pi * 90 * t) * env(d, .002, 10) * 1.4 + filt(noise(d), 2000, 8000) * env(d, .001, 80) * .5)

def trueno():
    d = 3.5; n = filt(noise(d), 30, 900)
    crack = filt(noise(d), 500, 6000) * env(d, .002, 12)
    g = env(d, .05, 1.1) * (.5 + slow(d, 8, 4))
    return verb(n * g * 3 + crack * .3, 2, .3)

def lluvia():
    d = 7; y = filt(noise(d), 800, 7000) * (.7 + .3 * slow(d, 1, 5))
    for _ in range(400):
        place(y, metal(.03, 3000 + rng.uniform(0, 3000), k=150), rng.uniform(0, d - .05), .05)
    return loopify(y)

def telefono():
    d = .5; y = np.zeros(int(d * SR)); t = T(.06)
    b = np.sin(2 * np.pi * 1800 * t) * env(.06, .002, 60); place(y, b, 0); place(y, b * .8, .12)
    t2 = T(.2); place(y, np.sign(np.sin(2 * np.pi * 220 * t2)) * env(.2, .005, 15) * .25, .25); return y

def cable():
    d = 2.0; t = T(d); f = 190 + 12 * np.sin(t * 4)
    y = sum(np.sin(2 * np.pi * np.cumsum(f * p) / SR) / p for p in (1, 2.01, 3.03, 4.1))
    y = y * slow(d, 3, 9) * swell(d, .2, .5)
    for i in range(5): place(y, metal(.3, 600 + i * 40, k=15), i * .35 + .1, .4)
    return y

def whoosh():
    d = .8; t = T(d); n = noise(d); out = np.zeros_like(n)
    for k, (lo, hi) in enumerate(((200, 600), (600, 1500), (1500, 4000))):
        c = .3 + k * .1; out += filt(n, lo, hi) * np.exp(-((t / d - c) ** 2) / .02)
    return out * swell(d, .05, .2)

def impacto():
    d = 2.5; t = T(d); f = 70 * np.exp(-t * 1.5) + 28
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .003, 1.8) + filt(noise(d), 40, 1200) * env(d, .002, 5) * .4
    return verb(y, 2, .3)

def subida():
    d = 2.0; t = T(d); f = 120 * 2 ** (t * 2)
    y = sum(np.sin(2 * np.pi * np.cumsum(f * m) / SR) for m in (1, 1.06, 1.5)) * .3 + filt(noise(d), 400, 6000) * .5
    return y * (t / d) ** 2.5

def destello():
    d = 1.0; t = T(d); y = filt(noise(d), 1000, 9000) * env(d, .001, 6) + np.sin(2 * np.pi * 2400 * t) * env(d, .01, 2) * .2
    return y

def camara():
    d = .6; y = np.zeros(int(d * SR))
    for at, fr in ((0, 2000), (.1, 2600)):
        t = T(.07); place(y, np.sin(2 * np.pi * fr * t) * env(.07, .002, 50), at)
    place(y, filt(noise(.3), 1000, 6000) * env(.3, .01, 8) * .3, .2); return y

def musica():
    """Pulso de suspenso original en Re menor."""
    d = 17; t = T(d); y = np.zeros_like(t)
    root = 73.42
    for m, g in ((1, 1), (1.5, .5), (2, .35), (2.378, .15)):
        y += (np.sin(2 * np.pi * root * m * t) + .5 * np.sin(2 * np.pi * root * m * 1.003 * t)) * g
    y *= .6 + .4 * slow(d, .5, 3)
    beat = .5
    tt = T(.4); p = np.sin(2 * np.pi * 46 * tt) * env(.4, .005, 9)
    for i in range(int(d / beat)):
        place(y, p, i * beat, 1.1 if i % 4 == 0 else .5)
        if i % 2: place(y, filt(noise(.08), 5000, 10000) * env(.08, .001, 50), i * beat, .12)
    for i, st in enumerate((0, 3, 2, -2, 0, 3, 5, 3)):
        n = T(1.8); fr = 587.3 * 2 ** (st / 12)
        place(y, (np.sin(2 * np.pi * fr * n) + .3 * np.sin(2 * np.pi * fr * 2 * n)) * env(1.8, .01, 2.5), i * 2 + .25, .18)
    return loopify(verb(y, 2, .35))

def calma():
    d = 10; t = T(d); y = np.zeros_like(t)
    for ch, at in (((146.83, 174.61, 220), 0), ((130.81, 164.81, 196), 5)):
        n = T(5)
        s = sum(np.sin(2 * np.pi * f * n) + .4 * np.sin(2 * np.pi * f * 2.002 * n) for f in ch) * swell(5, 1.2, 1.5)
        place(y, s, at)
    return verb(y, 2.5, .45)

def recuerdos():
    d = 9; y = np.zeros(int(d * SR))
    notes = (261.6, 329.6, 392, 523.3, 293.7, 349.2, 440, 587.3)
    for i in range(36):
        n = T(.6); f = notes[(i % 4) + (4 if (i // 8) % 2 else 0)]
        place(y, np.sin(2 * np.pi * f * n) * env(.6, .004, 7) + .2 * np.sin(4 * np.pi * f * n) * env(.6, .004, 10), i * .25, .5)
    return verb(y, 1.5, .35)

LIB = dict(viento=viento, crujido=crujido, golpe=golpe, tornillos=tornillos, paso=paso, latido=latido, respira=respira, jadeo=jadeo,
           tic=tic, trueno=trueno, lluvia=lluvia, telefono=telefono, cable=cable, whoosh=whoosh, impacto=impacto, subida=subida,
           destello=destello, camara=camara, musica=musica, calma=calma, recuerdos=recuerdos)

def save(name, x):
    x = np.nan_to_num(x); x = x / (np.max(np.abs(x)) + 1e-9) * .89
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: p = f.name
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", p, "-b:a", "96k", os.path.join(OUT, name + ".mp3")], check=True)
    os.remove(p)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    import json
    durs = {}
    for k, f in LIB.items():
        x = f(); save(k, x); durs[k] = round(len(x) / SR, 3); print(k, durs[k])
    json.dump(durs, open(os.path.join(ROOT, "src", "sonido", "biblioteca.json"), "w"))
