#!/usr/bin/env python3
"""Builds hyperlinks/ from tools/notes/*.txt.   Run:  python3 tools/build.py

Note format:  @page slug | title | category      @sum one-sentence summary
  ## heading   - list   1. list   | table |   > boxed line   $math$   $$math$$   **bold**
  [[slug|text]] link to another note      {{demo name | caption}} slider figure (hyperlinks/demos.js)
  {{flow a | *b | c || caption}} block diagram (* = highlighted; {{flow1 = one line)      # refs, then one reference per line
hyperlinks/afdm/index.html is written by hand; only its marked link sections are refreshed here.
"""
import glob, html, json, math, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
OUT = ROOT + 'hyperlinks/'
CSS, JS = '6', '2'
DATE = ('2026-12-31', 'December 31, 2026')
CATS = ['수학 기초', '신호와 Fourier', '디지털 통신', '무선 채널', '다중 안테나', '광대역과 OFDM', 'Capacity와 보안', '위성']
COLOR = dict(zip(CATS, ['#b3a6ff', '#8fc7ff', '#5aa9f0', '#4fc7d9', '#58c983', '#ffa64d', '#ff7585', '#f0d264']))
esc = html.escape

notes = {}
for f in sorted(glob.glob(ROOT + 'tools/notes/*.txt')):
    for part in re.split(r'(?m)^@page ', open(f, encoding='utf-8').read())[1:]:
        head, rest = part.split('\n', 1)
        slug, title, cat = [x.strip() for x in head.split(' | ')]
        summ, body = re.match(r'@sum (.*?)\n(.*)', rest, re.S).groups()
        body, _, refs = body.partition('\n# refs\n')
        assert slug not in notes and cat in CATS, slug
        notes[slug] = dict(t=title, c=cat, s=summ.strip(), body=body.strip(), refs=[r for r in refs.strip().split('\n') if r])
afdm = open(OUT + 'afdm/index.html', encoding='utf-8').read()
A = dict(t='AFDM: 고속 이동을 위한 chirp modulation', c='광대역과 OFDM', s='사인파 대신 chirp에 심볼을 실어, delay와 Doppler가 함께 있는 고속 이동 채널에서도 경로를 분리하고 full diversity를 얻는 modulation 방식입니다.', raw=1)
order = list(notes); order.insert(order.index('ofdm') + 1, 'afdm'); notes['afdm'] = A
order.sort(key=lambda s: CATS.index(notes[s]['c']))

KO = json.load(open(ROOT + 'tools/terms.json', encoding='utf-8'))
anchors = []
def inline(s, me=None, outs=None):
    keep = []
    def hold(x): keep.append(x); return f'\x00{len(keep)-1}\x00'
    s = re.sub(r'`([^`]+)`', lambda m: hold('<code>' + esc(m[1]) + '</code>'), s)
    s = re.sub(r'\$([^$]+)\$', lambda m: hold('\\(' + esc(m[1], False) + '\\)'), s)
    def link(m):
        slug, _, at = m[1].partition('#'); text = m[2]
        if at: anchors.append((slug, at, me))
        if slug not in notes: sys.exit(f'{me}: unknown link {slug}')
        if slug == me: sys.exit(f'{me}: links to itself')
        if outs is not None and slug not in outs: outs.append(slug)
        return f'<a class="w" href="../{slug}/{"#" + at if at else ""}" data-n="{slug}">{text}</a>'
    s = re.sub(r'\[\[([\w#-]+)[|¦]([^\]]+)\]\]', link, s)
    s = re.sub(r'\[([^\]\x00]+)\]\((https?://[^)]+)\)', r'<a href="\2">\1</a>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return re.sub('\x00(\\d+)\x00', lambda m: keep[int(m[1])], s)

demos = set(re.findall(r'(?m)^(\w+):\{(?:drag:.*?\],)?c:\[', open(OUT + 'demos.js', encoding='utf-8').read()))
def render(slug, body):
    outs, toc, out, fig = [], [], [], 0
    I = lambda s: inline(s, slug, outs)
    lines = body.split('\n'); i = 0
    safe = lambda s: re.sub(r'\[\[([\w#-]+)\|', r'[[\1¦', s)
    while i < len(lines):
        l = lines[i]
        if not l.strip(): i += 1; continue
        if l.startswith('$$'):
            j = i
            while not (lines[j].rstrip().endswith('$$') and (j > i or len(lines[j].strip()) > 2)): j += 1
            out.append(esc('\n'.join(lines[i:j+1]), False)); i = j + 1; continue
        hid = re.search(r' \{#(\w+)\}$', l)
        if hid: l = l[:hid.start()]
        aid = f'<span id="{hid[1]}"></span>' if hid else ''
        if l.startswith('## '): toc.append(l[3:]); out.append(f'<h2 id="s{len(toc)}">{aid}{I(l[3:])}</h2>')
        elif l.startswith('### '): out.append(f'<h3>{I(l[4:])}</h3>')
        elif l.startswith('> '): out.append(f'<p class="key">{I(l[2:])}</p>')
        elif l.startswith('{{demo'):
            name, cap = re.match(r'\{\{demo (\w+) \| (.*)\}\}$', l).groups(); fig += 1
            if name not in demos: sys.exit(f'{slug}: unknown demo {name}')
            out.append(f'<figure class="demo"><div data-demo="{name}"></div><figcaption>그림 {fig}. {I(cap)}</figcaption></figure>')
        elif l.startswith('{{flow'):
            one = l.startswith('{{flow1'); cls = 'flow one' if one else 'flow'; inner, _, cap = safe(l[8 if one else 7:-2]).partition(' || '); fig += 1
            cells = ''.join(f'<li{" class=on" if c.strip().startswith("*") else ""}>{I(c.strip().lstrip("*"))}</li>' for c in inner.split(' | '))
            out.append(f'<figure><ol class="{cls}">{cells}</ol><figcaption>그림 {fig}. {I(cap)}</figcaption></figure>')
        elif l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([I(c.strip()) for c in re.split(r'\s\|\s', safe(lines[i]).strip()[1:].rstrip('|') + ' ')]); i += 1
            n = len(rows[0])
            for r in rows: assert len(r) == n, (slug, r)
            out.append('<div class="scroll"><table><thead><tr>' + ''.join(f'<th>{c}</th>' for c in rows[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows[1:]) + '</tbody></table></div>'); continue
        elif re.match(r'- |\d+\. ', l):
            tag = 'ul' if l[0] == '-' else 'ol'; it = []
            while i < len(lines) and re.match(r'- |\d+\. ', lines[i]): it.append(f'<li>{I(re.sub(r"^(- |[0-9]+[.] )", "", lines[i]))}</li>'); i += 1
            out.append(f'<{tag}>' + ''.join(it) + f'</{tag}>'); continue
        else: out.append(f'<p>{I(l)}</p>')
        i += 1
    return '\n'.join(out), toc, outs

MJ = '''<script>
window.MathJax = { tex: { inlineMath: [['\\\\(', '\\\\)']], displayMath: [['$$', '$$']] } };
</script>
<script defer src="https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js"></script>
'''
def head(title, desc, up, extra=''):
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap">
<link rel="stylesheet" href="{up}style.css?v={CSS}">
{extra}</head>
<body>
<canvas id="stars" aria-hidden="true"></canvas>

<div class="bar">
  <nav class="wrap" aria-label="Main">
    <a class="home" href="{up}">Lee Gun-Goo</a>
    <a href="{up}#education">Education</a>
    <a href="{up}#papers">Papers</a>
    <a href="{up}#skills">Skills</a>
    <a href="{up}#experience">Experience</a>
    <a href="{up}hyperlinks/" aria-current="page">HyperLinks</a>
  </nav>
</div>
'''
done = {s: render(s, notes[s]['body']) for s in order if s != 'afdm'}
for t, at, me in anchors:
    if f'id="{at}"' not in done[t][0]: sys.exit(f'{me}: no section {t}#{at}')
links = {s: done[s][2] for s in done}
links['afdm'] = list(dict.fromkeys(x for x in re.findall(r'data-n="([\w-]+)"', re.sub(r'<!-- related -->.*?<!-- /related -->', '', afdm, flags=re.S))))
back = {s: [o for o in order if s in links[o] and o != s] for s in order}

def related(s):
    chip = lambda o: f'<a class="w" href="../{o}/" data-n="{o}">{esc(notes[o]["t"])}</a>'
    k = order.index(s); pn = ''
    if k: pn += f'<a href="../{order[k-1]}/"><small>이전 글</small>{esc(notes[order[k-1]]["t"])}</a>'
    if k + 1 < len(order): pn += f'<a class="next" href="../{order[k+1]}/"><small>다음 글</small>{esc(notes[order[k+1]]["t"])}</a>'
    return f'''<!-- related -->
<section class="related">
<h2>이어서 읽기</h2>
<h3>이 글에서 나온 주제</h3>
<p class="chips">{"".join(map(chip, links[s]))}</p>
<h3>이 글을 언급한 글</h3>
<p class="chips">{"".join(map(chip, back[s])) or "아직 없습니다."}</p>
<p class="pn">{pn}</p>
<p class="back"><a href="../">← All HyperLinks</a></p>
</section>
<!-- /related -->'''
def same(s):
    return ''.join(f'<li><a href="../{o}/"{" aria-current=page" if o == s else ""}>{esc(notes[o]["t"])}</a></li>' for o in order if notes[o]['c'] == notes[s]['c'])
SCR = f'<script src="../../stars.js?v=2"></script>\n<script src="../notes.js?v={JS}"></script>\n<script src="../wiki.js?v={JS}"></script>\n<script src="../demos.js?v={JS}"></script>'

for s in done:
    n = notes[s]; body, toc, _ = done[s]
    if n['refs']: body += f'\n<h2 id="refs">References</h2>\n<ol class="refs">' + ''.join(f'<li>{r}</li>' for r in n['refs']) + '</ol>'
    tl = ''.join(f'<li><a href="#s{i+1}">{re.sub(r"[*$]", "", t)}</a></li>' for i, t in enumerate(toc))
    page = head(n['t'] + ' · HyperLinks', n['s'], '../../', MJ) + f'''
<header class="small wrap">
  <p><a href="../">HyperLinks</a> <span>›</span> <a href="../#{CATS.index(n["c"])+1}">{n["c"]}</a></p>
  <h1>{esc(n["t"])}</h1>
</header>
<p class="trail wrap" hidden></p>

<main class="wrap note">
  <aside>
    <h2>Contents</h2>
    <ul>{tl}</ul>
    <h2>{n["c"]}</h2>
    <ul>{same(s)}</ul>
    <h2>Author</h2>
    <p><strong>Gun-Goo Lee</strong><br>Last updated {DATE[1]}</p>
  </aside>
  <article data-note="{s}">
<p class="lead">{esc(n["s"])}</p>
{body}
{related(s)}
  </article>
</main>
{SCR}
</body>
</html>
'''
    os.makedirs(OUT + s, exist_ok=True); open(OUT + s + '/index.html', 'w', encoding='utf-8').write(page)

afdm = re.sub(r'<!-- related -->.*?<!-- /related -->', lambda m: related('afdm'), afdm, flags=re.S)
afdm = re.sub(r'style\.css\?v=\d+', f'style.css?v={CSS}', afdm)
afdm = re.sub(r'<script src="../../stars.js.*?(?=\n</body>)', lambda m: SCR, afdm, flags=re.S)
open(OUT + 'afdm/index.html', 'w', encoding='utf-8').write(afdm)
open(OUT + 'notes.js', 'w', encoding='utf-8').write('window.NOTES=' + json.dumps({s: dict(t=notes[s]['t'], s=notes[s]['s'], c=notes[s]['c']) for s in order}, ensure_ascii=False, separators=(',', ':')) + ';\n')

# map of every note and link, drawn as a ring
R, CX, CY, W, H = 236, 540, 520, 1080, 1040
gap, step = .10, 0
step = (2*math.pi - gap*len(CATS)) / len(order); pos, a, last = {}, -math.pi/2, None
for s in order:
    if last and notes[s]['c'] != last: a += gap
    last = notes[s]['c']; pos[s] = a; a += step
xy = lambda s, r=R: (CX + r*math.cos(pos[s]), CY + r*math.sin(pos[s]))
pairs = {tuple(sorted((s, o))) for s in order for o in links[s]}
svg = ''.join('<path d="M{:.0f} {:.0f}Q{} {} {:.0f} {:.0f}" data-a="{}" data-b="{}"/>'.format(*xy(p), CX, CY, *xy(q), p, q) for p, q in sorted(pairs))
for s in order:
    x, y = xy(s); lx, ly = xy(s, R + 14); d = math.degrees(pos[s]) % 360; flip = 90 < d < 270
    t = re.sub(r'(:| \().*', '', notes[s]['t'])
    svg += f'<a href="{s}/" data-n="{s}"><circle cx="{x:.0f}" cy="{y:.0f}" r="7" fill="{COLOR[notes[s]["c"]]}"/><text x="{lx:.0f}" y="{ly:.0f}" transform="rotate({d-180 if flip else d:.1f} {lx:.0f} {ly:.0f})" text-anchor="{"end" if flip else "start"}" dy="5">{esc(t)}</text></a>'
def find(s):
    t = (notes[s]['t'] + ' ' + notes[s]['s'] + ' ' + ' '.join(done[s][1] if s in done else [])).lower()
    return t + ' ' + ' '.join(k for e, k in KO.items() if e in t)
secs = ''
for i, c in enumerate(CATS):
    items = ''.join(f'<li data-q="{esc(find(s))}"><a href="{s}/"><strong>{esc(notes[s]["t"])}</strong><span>{esc(notes[s]["s"])}</span></a></li>' for s in order if notes[s]['c'] == c)
    secs += f'<section class="cat" id="{i+1}"><h2><i style="background:{COLOR[c]}"></i>{c}</h2><ul class="list">{items}</ul></section>\n'
index = head('HyperLinks · Lee Gun-Goo', 'Technical notes on wireless communications by Gun-Goo Lee.', '../') + f'''
<header class="small wrap">
  <h1>HyperLinks</h1>
</header>

<main class="wrap">
  <section class="map"><h2>전체 지도</h2><p>글끼리 이어진 모습입니다. 이름에 마우스를 올리면 연결된 글이 밝아지고, 누르면 그 글로 갑니다.</p>
  <svg viewBox="0 0 {W} {H}" role="group" aria-label="글 사이의 연결">{svg}</svg></section>
  <div class="find"><label for="q">글 찾기</label><input id="q" type="search" placeholder="예: OFDM, delay spread, 도플러" autocomplete="off"><p id="none" hidden>찾는 글이 없습니다. 다른 낱말로 찾아보세요.</p></div>
  <div class="top2">
    <a class="card item" href="wolfpack/"><h2>{esc(notes["wolfpack"]["t"])}</h2><p>{esc(notes["wolfpack"]["s"])}</p></a>
    <a class="card item" href="afdm/"><h2>{esc(A["t"])}</h2><p>{esc(A["s"])}</p></a>
  </div>
  <p class="start">처음이라면 <a class="w" href="digital-link/" data-n="digital-link">디지털 통신의 흐름</a>에서 시작해 궁금한 칸을 눌러 보세요.</p>
{secs}
</main>
<script src="../stars.js?v=2"></script>
<script src="notes.js?v={JS}"></script>
<script src="wiki.js?v={JS}"></script>
</body>
</html>
'''
open(OUT + 'index.html', 'w', encoding='utf-8').write(index)
h = open(ROOT + 'index.html', encoding='utf-8').read(); open(ROOT + 'index.html', 'w', encoding='utf-8').write(re.sub(r'style\.css\?v=\d+', f'style.css?v={CSS}', h))
used = {d for s in done for d in re.findall(r'data-demo="(\w+)"', done[s][0])} | set(re.findall(r'data-demo="(\w+)"', afdm))
print(len(order), 'notes,', sum(map(len, links.values())), 'links,', len(demos), 'slider figures; unused:', demos - used or 'none', '; not linked from anywhere:', [s for s in order if not back[s]] or 'none')
