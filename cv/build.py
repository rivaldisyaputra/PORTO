"""Builds the two ATS CVs. Run:  python3 cv/build.py   (needs Google Chrome for the PDF step)
Edit the text in DATA below, then re-run. Output: cv/cv-en.html, cv/cv-id.html and the PDFs in public/pdf/."""
import html, pathlib, re, subprocess

HERE = pathlib.Path(__file__).parent
PDF_DIR = HERE.parent / 'public' / 'pdf'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

CONTACT = [('+62 896-5575-6358', 'tel:+6289655756358'), ('rivaldisyaputra029@gmail.com', 'mailto:rivaldisyaputra029@gmail.com'),
           ('linkedin.com/in/rivaldis12112000', 'https://linkedin.com/in/rivaldis12112000'), ('github.com/rivaldisyaputra', 'https://github.com/rivaldisyaputra'),
           ('rivaldi12.netlify.app', 'https://rivaldi12.netlify.app')]

DATA = {
 'en': dict(
  file='CV_Rivaldi_Syaputra_EN', lang='en', title='AI-Assisted Full-stack Developer & IT Support', city='Bandung, Indonesia',
  h=dict(summary='Summary', exp='Work Experience', proj='Projects', edu='Education', skills='Skills', cert='Certifications', org='Organizations'),
  summary='AI-assisted full-stack developer with a networking and IT support background. I build and maintain the ERP backoffice and REST API '
          '(Next.js, NestJS, Prisma, PostgreSQL) used by 300+ people across 130+ outlets of an F&B company, covering access control, '
          'inventory, and financial reporting. Comfortable from the database to deployment: Linux, Docker, and CI/CD. '
          'I work with AI coding tools to move faster, and review and test the results myself.',
  exp=[
   ('AI-Assisted Full-stack Developer', 'Exo Drinks', 'Jan 2026 - Present', [
    'Build and maintain the company ERP backoffice (Next.js 16, React 19, TypeScript) and its REST API (NestJS, Prisma, PostgreSQL), used by 300+ people across 130+ outlets, as part of a small development team.',
    'Designed role-based access control down to page and action level, on JWT authentication with refresh tokens.',
    'Developed the inventory modules: outlet and central-kitchen stock, stock transfer, and stock opname.',
    'Built P&L and shrinkage reports with charts and Excel export, backed by Redis caching and a scheduled cache warmer.',
    'Implemented audit logging so every data change traces to a user and a time; wrote migrations and automated tests.',
    'Building Exo Absensi, a face-recognition attendance app: Expo mobile app, Fastify and PostgreSQL API, React back office with two-factor sign-in, on-device anti-spoofing and server-side geofence.']),
   ('IT Support', 'Exo Drinks', 'Sep 2025 - Dec 2025', [
    'Maintained hardware, software, and CCTV across 150 outlets, resolved user issues, and trained staff on vendor applications.']),
   ('Freelance Web Developer & Owner', 'Guppy Pasundan', '2023 - 2025', [
    'Ran Guppy Pasundan, an online guppy breeding business; its storefront (Next.js, Supabase) is in development.']),
  ],
  proj=[
   ('Senam Otak', 'senam-otak.com', 'Live tryout platform for the SKD CPNS exam, built solo: 110 questions on a 100-minute timer, scheduled mass tryouts with a ranking, Office practice. Next.js 16, Payload CMS 3, PostgreSQL, Docker.'),
   ('Teman Air', 'rivaldi12.netlify.app/temanair', 'Dependency-free landing page for a swimming school: offline support, SEO structured data, WhatsApp sign-up form.'),
  ],
  edu=[('Universitas Komputer Indonesia (UNIKOM)', "Bachelor's degree, Computer Systems", '2019 - 2023'),
       ('SMKN 4 Bandung', 'Computer and Network Engineering', '2016 - 2019')],
  skills=[('Web and mobile', 'TypeScript, Next.js, React, React Native (Expo), NestJS, Fastify, Node.js, PHP, Laravel, Tailwind, Vitest'),
          ('Data', 'PostgreSQL, Prisma, MySQL, Redis, Supabase'),
          ('DevOps', 'Git, GitHub, GitHub Actions (CI/CD), Docker, Docker Compose, Linux, Nginx, Apache, Prometheus, Grafana'),
          ('Networking and security', 'TCP/IP, VLAN, VPN, firewall (iptables/nftables), MikroTik, Cisco, Fortinet, IDS/IPS'),
          ('AI-assisted development', 'Claude Code, Antigravity, ChatGPT, Gemini; prompt design, reviewing and testing AI output'),
          ('IT support', 'Hardware and software maintenance, CCTV, user training'),
          ('Languages', 'Indonesian (native), English (intermediate)')],
  cert=['Hackpoint Bootcamp 1 and Cybershield 2025, Hackpoint (2025)',
        'Security Operations Analyst, Fresh Graduate Academy, Digitalent (2024)', 'Talenta AI Indonesia (2024)',
        'Cisco Networking Academy course completions (2022): CyberOps Associate; CCNAv7 Switching, Routing, and Wireless Essentials; CCNAv7 Introduction to Networks; Cybersecurity Essentials'],
  org=['Head of the Leadership Organization Division, HIMA TEKKOM UNIKOM (2021/2022)',
       'Deputy Coordinating Minister for Character Development, BEM-U UNIKOM (2022/2023)'],
 ),
 'id': dict(
  file='CV_Rivaldi_Syaputra_ID', lang='id', title='AI-Assisted Full-stack Developer & IT Support', city='Bandung, Indonesia',
  h=dict(summary='Ringkasan', exp='Pengalaman Kerja', proj='Proyek', edu='Pendidikan', skills='Keahlian', cert='Sertifikasi', org='Organisasi'),
  summary='AI-assisted full-stack developer dengan latar belakang jaringan dan IT support. Membangun dan memelihara backoffice ERP dan REST API '
          '(Next.js, NestJS, Prisma, PostgreSQL) yang dipakai 300+ pengguna di 130+ outlet perusahaan F&B, mencakup hak akses, inventori, dan laporan keuangan. '
          'Terbiasa bekerja dari database sampai deployment: Linux, Docker, dan CI/CD. '
          'Bekerja dengan alat AI untuk mempercepat pengembangan, dengan peninjauan dan pengujian sendiri.',
  exp=[
   ('AI-Assisted Full-stack Developer', 'Exo Drinks', 'Jan 2026 - sekarang', [
    'Membangun dan memelihara backoffice ERP perusahaan (Next.js 16, React 19, TypeScript) beserta REST API-nya (NestJS, Prisma, PostgreSQL) yang dipakai 300+ pengguna di 130+ outlet, dalam tim pengembang kecil.',
    'Merancang hak akses berbasis peran sampai tingkat halaman dan aksi, di atas autentikasi JWT dengan refresh token.',
    'Mengembangkan modul inventori: stok outlet dan central kitchen, transfer stok, dan stock opname.',
    'Membangun laporan P&L dan shrinkage dengan grafik dan ekspor Excel, didukung cache Redis dan job terjadwal.',
    'Menerapkan audit log per pengguna dan waktu; menulis migrasi dan pengujian otomatis.',
    'Sedang membangun Exo Absensi, aplikasi absen pengenalan wajah: aplikasi Expo, API Fastify dan PostgreSQL, back office React dengan 2FA, anti-spoofing di HP, dan geofence di server.']),
   ('IT Support', 'Exo Drinks', 'Sep 2025 - Des 2025', [
    'Memelihara hardware, software, dan CCTV di 150 outlet, menangani kendala pengguna, dan melatih staf memakai aplikasi vendor.']),
   ('Freelance Web Developer & Pemilik Usaha', 'Guppy Pasundan', '2023 - 2025', [
    'Menjalankan Guppy Pasundan, usaha guppy online; tokonya di web (Next.js, Supabase) masih dikembangkan.']),
  ],
  proj=[
   ('Senam Otak', 'senam-otak.com', 'Platform tryout SKD CPNS yang sudah live, dibuat sendiri: 110 soal dengan timer 100 menit, tryout akbar terjadwal dengan peringkat, latihan Office. Next.js 16, Payload CMS 3, PostgreSQL, Docker.'),
   ('Teman Air', 'rivaldi12.netlify.app/temanair', 'Landing page sekolah renang tanpa dependensi: dukungan offline, structured data SEO, formulir daftar ke WhatsApp.'),
  ],
  edu=[('Universitas Komputer Indonesia (UNIKOM)', 'S1 Sistem Komputer', '2019 - 2023'),
       ('SMKN 4 Bandung', 'Teknik Komputer dan Jaringan', '2016 - 2019')],
  skills=[('Web dan mobile', 'TypeScript, Next.js, React, React Native (Expo), NestJS, Fastify, Node.js, PHP, Laravel, Tailwind, Vitest'),
          ('Data', 'PostgreSQL, Prisma, MySQL, Redis, Supabase'),
          ('DevOps', 'Git, GitHub, GitHub Actions (CI/CD), Docker, Docker Compose, Linux, Nginx, Apache, Prometheus, Grafana'),
          ('Jaringan dan keamanan', 'TCP/IP, VLAN, VPN, firewall (iptables/nftables), MikroTik, Cisco, Fortinet, IDS/IPS'),
          ('Alat AI', 'Claude Code, Antigravity, ChatGPT, Gemini; prompt design, meninjau dan menguji hasil AI'),
          ('IT support', 'Pemeliharaan hardware dan software, CCTV, pelatihan pengguna'),
          ('Bahasa', 'Indonesia (penutur asli), Inggris (menengah)')],
  cert=['Hackpoint Bootcamp 1 dan Cybershield 2025, Hackpoint (2025)',
        'Security Operations Analyst, Fresh Graduate Academy, Digitalent (2024)', 'Talenta AI Indonesia (2024)',
        'Penyelesaian kursus Cisco Networking Academy (2022): CyberOps Associate; CCNAv7 Switching, Routing, and Wireless Essentials; CCNAv7 Introduction to Networks; Cybersecurity Essentials'],
  org=['Kepala Divisi Organisasi Kepemimpinan, HIMA TEKKOM UNIKOM (2021/2022)',
       'Wakil Menteri Koordinator Pembangunan Karakter, BEM-U UNIKOM (2022/2023)'],
 ),
}

# One column, real text, standard headings, no tables, images or icons: that is what resume parsers read reliably.
CSS = '''
@page { size: A4; margin: 10mm 15mm; }
* { box-sizing: border-box; }
body { margin: 0; font: 9.3pt/1.34 Arial, Helvetica, sans-serif; color: #111; }
h1 { margin: 0; font-size: 19pt; letter-spacing: .2pt; }
.role { margin: 1pt 0 3pt; font-size: 11pt; font-weight: bold; color: #1d4e89; }
.contact { margin: 0; font-size: 8.8pt; color: #333; }
h2 { margin: 7pt 0 3pt; padding-bottom: 2pt; border-bottom: 1pt solid #1d4e89; font-size: 10pt; text-transform: uppercase; letter-spacing: .8pt; color: #1d4e89; }
p { margin: 0; }
a { color: #1d4e89; text-decoration: none; }  /* real links, so they stay clickable in the PDF */
.row { margin-top: 4pt; }  /* date in the same line of text: some parsers misplace a right-aligned one */
.row:first-of-type { margin-top: 0; }
.row b { font-size: 9.8pt; }
.when { white-space: nowrap; color: #333; }
ul { margin: 2pt 0 0; padding-left: 13pt; }
li { margin: 0; }
.item { margin-top: 2pt; }
.item:first-of-type { margin-top: 0; }
'''

def e(t): return html.escape(t, quote=False)

def render(d):
    h = d['h']; out = []
    out.append(f'<h1>Rivaldi Syaputra</h1><p class="role">{e(d["title"])}</p>')
    out.append('<p class="contact">' + ' | '.join([e(d['city'])] + [f'<a href="{href}">{e(text)}</a>' for text, href in CONTACT]) + '</p>')
    out.append(f'<h2>{h["summary"]}</h2><p>{e(d["summary"])}</p>')
    out.append(f'<h2>{h["exp"]}</h2>')
    for role, org, when, bullets in d['exp']:
        out.append(f'<div class="row"><b>{e(role)}</b>, {e(org)} <span class="when">| {e(when)}</span></div>')
        out.append('<ul>' + ''.join(f'<li>{e(b)}</li>' for b in bullets) + '</ul>')
    out.append(f'<h2>{h["proj"]}</h2>')
    for name, note, text in d['proj']:
        shown = f'<a href="https://{note}">{e(note)}</a>' if '.' in note and ' ' not in note else e(note)  # a note that is an address becomes a link
        out.append(f'<p class="item"><b>{e(name)}</b> ({shown}). {e(text)}</p>')
    out.append(f'<h2>{h["edu"]}</h2>')
    for school, major, when in d['edu']:
        out.append(f'<div class="row"><b>{e(school)}</b>, {e(major)} <span class="when">| {e(when)}</span></div>')
    out.append(f'<h2>{h["skills"]}</h2>')
    for k, v in d['skills']:
        out.append(f'<p class="item"><b>{e(k)}:</b> {e(v)}</p>')
    out.append(f'<h2>{h["cert"]}</h2><ul>' + ''.join(f'<li>{e(c)}</li>' for c in d['cert']) + '</ul>')
    out.append(f'<h2>{h["org"]}</h2><ul>' + ''.join(f'<li>{e(o)}</li>' for o in d['org']) + '</ul>')
    return (f'<!DOCTYPE html><html lang="{d["lang"]}"><head><meta charset="UTF-8"><title>Rivaldi Syaputra - CV</title>'
            f'<style>{CSS}</style></head><body>\n' + '\n'.join(out) + '\n</body></html>\n')

for key, d in DATA.items():
    src = HERE / f'cv-{key}.html'
    src.write_text(render(d), encoding='utf-8')
    pdf = PDF_DIR / f'{d["file"]}.pdf'
    subprocess.run([CHROME, '--headless', '--disable-gpu', '--no-pdf-header-footer', f'--print-to-pdf={pdf}', src.as_uri()],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    pages = len(re.findall(rb'/Type\s*/Page\b', pdf.read_bytes()))
    assert pages == 1, f'{pdf.name} has {pages} pages, shorten the text'
    print('built', pdf.name)
