"""Builds one PDF per project from the project details already written in index.html.
Run:  python3 projects/build.py   (needs Google Chrome)
Each card in index.html that has a "Project PDF" link gets public/pdf/projects/<slug>.pdf with the same
overview, features, flow, stack, status and screenshots that its Details dialog shows."""
import pathlib, re, subprocess, tempfile

ROOT = pathlib.Path(__file__).parent.parent
OUT = ROOT / 'public' / 'pdf' / 'projects'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

CSS = '''
@page { size: A4; margin: 14mm 15mm; }
body { margin: 0; font: 10.5pt/1.5 Arial, Helvetica, sans-serif; color: #111; }
h1 { margin: 0 0 2pt; font-size: 22pt; }
.by { margin: 0 0 12pt; color: #555; font-size: 9.5pt; }
h4 { margin: 14pt 0 4pt; padding-bottom: 2pt; border-bottom: 1pt solid #1d4e89; font-size: 10pt; text-transform: uppercase; letter-spacing: .8pt; color: #1d4e89; }
p { margin: 0 0 6pt; }
ul, ol { margin: 0; padding-left: 16pt; }
li { margin: 0 0 2pt; }
figure { margin: 0 0 10pt; break-inside: avoid; }
img { display: block; width: 100%; border: .5pt solid #bbb; }
figcaption { margin-top: 3pt; font-size: 9pt; color: #555; }
'''

html = (ROOT / 'index.html').read_text(encoding='utf-8')
OUT.mkdir(parents=True, exist_ok=True)
built = 0
for card in re.findall(r'<article .*?</article>', html, flags=re.S):
    link = re.search(r'href="\./public/pdf/projects/([a-z0-9-]+)\.pdf"', card)
    if not link:
        continue  # the two internal ERP projects have no PDF
    title = re.search(r'<h3[^>]*>(.*?)</h3>', card, flags=re.S).group(1)
    detail = re.search(r'<div class="detail [^>]*>(.*)</div>\s*<div class="mt-auto', card, flags=re.S).group(1)
    detail = re.sub(r'<p class="pdf">.*?</p>', '', detail, flags=re.S)             # no link to itself
    detail = re.sub(r'<a href="\./public/images/[^"]*"[^>]*>(<img[^>]*>)</a>', r'\1', detail)
    detail = detail.replace(' loading="lazy"', '').replace('src="./public/', f'src="{(ROOT / "public").as_uri()}/')
    detail = re.sub(r'\sclass="[^"]*"', '', detail)                                 # site styling does not apply here
    page = (f'<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>{title}</title><style>{CSS}</style></head><body>'
            f'<h1>{title}</h1><p class="by">Project by Rivaldi Syaputra · rivaldi12.netlify.app</p>{detail}</body></html>')
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8') as f:
        f.write(page)
    pdf = OUT / f'{link.group(1)}.pdf'
    subprocess.run([CHROME, '--headless', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
                    f'--print-to-pdf={pdf}', pathlib.Path(f.name).as_uri()],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    pathlib.Path(f.name).unlink()
    built += 1
    print('built', pdf.name)
assert built == 8, built  # self-check: every non-ERP project must get a PDF
