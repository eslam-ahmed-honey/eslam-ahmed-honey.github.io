import sys, re, json, pathlib

new_url = sys.argv[1].strip()
assert new_url.startswith('https://www.facebook.com/') or new_url.startswith('https://facebook.com/'), new_url
S = pathlib.Path('/tmp/site')
OLD = 'https://www.facebook.com/people/%D9%82%D9%87%D9%88%D8%A9-%D8%A7%D9%84%D8%A3%D9%85%D9%84/61597096094539/'

files = sorted(list(S.glob('*.html')) + list(S.glob('en/*.html')))
replaced = 0
for p in files:
    t = p.read_text(encoding='utf-8'); o = t
    t = t.replace(OLD, new_url)
    t = t.replace('فيسبوك — قهوة الأمل', 'فيسبوك — إسلام أحمد صالح')
    t = t.replace('Facebook — Qahwet Al Amal', 'Facebook — Eslam Ahmed Salih')
    if t != o:
        p.write_text(t, encoding='utf-8'); replaced += 1
print('footer swapped on', replaced, 'pages')

# contact section on the Arabic home + about page + English equivalents
idx = S / 'index.html'; t = idx.read_text(encoding='utf-8')
anchor = '<div><a class="btn-review"'
i = t.index(anchor); j = t.index('</div>', i) + len('</div>')
line = ('\n    <p class="fb-line"><a href="' + new_url + '" target="_blank" rel="noopener">'
        'إسلام أحمد صالح على فيسبوك</a></p>')
if 'fb-line' not in t:
    t = t[:j] + line + t[j:]
idx.write_text(t, encoding='utf-8')
print('index contact line added')

ab = S / 'about.html'; t = ab.read_text(encoding='utf-8')
anchor2 = '<p>تفاصيل الأنواع والأسعار موجودة في صفحات المنتجات'
i = t.index(anchor2); j = t.index('</p>', i) + len('</p>')
if 'fb-line' not in t:
    t = t[:j] + ('\n    <p class="fb-line">صاحب المنحل على فيسبوك: <a href="' + new_url +
                 '" target="_blank" rel="noopener">إسلام أحمد صالح</a></p>') + t[j:]
ab.write_text(t, encoding='utf-8')
print('about line added')

ec = S / 'en/contact.html'; t = ec.read_text(encoding='utf-8')
anchor3 = '<h2>What to send</h2>'
i = t.index(anchor3)
if 'fb-line' not in t:
    t = t[:i] + ('<h2>Facebook</h2>\n    <p class="fb-line"><a href="' + new_url +
                 '" target="_blank" rel="noopener">Eslam Ahmed Salih on Facebook</a></p>\n    ') + t[i:]
ec.write_text(t, encoding='utf-8')
print('en contact line added')

ea = S / 'en/about.html'; t = ea.read_text(encoding='utf-8')
if 'fb-line' not in t:
    i = t.index('</main>')
    t = t[:i] + ('<section class="sec"><div class="wrap narrow article"><p class="fb-line">'
                 'The apiary owner on Facebook: <a href="' + new_url + '" target="_blank" rel="noopener">'
                 'Manahel Azzat al-Islam</a></p></div></section>\n') + t[i:]
ea.write_text(t, encoding='utf-8')
print('en about line added')

# sameAs on the LocalBusiness entity
t = idx.read_text(encoding='utf-8')
m = re.search(r'(<script type="application/ld\+json">\s*)(\{.*?\})(\s*</script>)', t, re.S)
d = json.loads(m.group(2))
for node in d.get('@graph', [d]):
    if node.get('@type') == 'LocalBusiness':
        node['sameAs'] = [new_url]
new_json = json.dumps(d, ensure_ascii=False, indent=2)
t = t[:m.start(2)] + new_json + t[m.end(2):]
idx.write_text(t, encoding='utf-8')
print('sameAs added to LocalBusiness')

# styles: small line, and bump asset version
css = S / 'style.css'
if '.fb-line' not in css.read_text(encoding='utf-8'):
    with css.open('a', encoding='utf-8') as f:
        f.write('\n.fb-line{margin:14px 0 0;font-size:.95rem}\n.fb-line a{color:var(--brown);font-weight:700;text-decoration:underline;text-underline-offset:3px}\n')
bumped = 0
for p in files:
    t = p.read_text(encoding='utf-8')
    if 'style.css?v=29' in t:
        p.write_text(t.replace('style.css?v=29', 'style.css?v=30'), encoding='utf-8'); bumped += 1
print('style bumped on', bumped, 'pages')
