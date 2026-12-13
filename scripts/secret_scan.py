import re, subprocess
from pathlib import Path

files = subprocess.check_output(['git', 'ls-files'], text=True).splitlines()
patterns = [
    ('demo password literal', r'Password123!'),
    ('jwt secret assignment', r'JWT_SECRET\s*=\s*["\'][^"\']{8,}["\']'),
    ('gcp api key', r'AIza[0-9A-Za-z_-]{35}'),
    ('github token', r'ghp_[0-9A-Za-z]{36}'),
    ('private key', r'-----BEGIN [A-Z ]*PRIVATE KEY-----'),
]
findings = []
synthetic = []
for f in files:
    try:
        text = Path(f).read_text(encoding='utf-8', errors='ignore')
    except Exception:
        continue
    for name, pat in patterns:
        for m in re.finditer(pat, text):
            snippet = m.group(0)
            if name == 'demo password literal':
                synthetic.append((f, name))  # documented synthetic demo credential
            elif name == 'jwt secret assignment' and ('${' in snippet or 'development_jwt_secret' in snippet or 'ci_only_jwt_secret' in snippet):
                synthetic.append((f, name))  # documented placeholder / CI-only value
            else:
                findings.append((f, name, snippet[:40]))

print('TRACKED FILES SCANNED:', len(files))
print('REAL-SECRET FINDINGS:', len(findings))
print('EXPECTED SYNTHETIC/PLACEHOLDER OCCURRENCES:', len(synthetic))
for f, name, snippet in findings[:20]:
    print(' -', f, name, snippet)
