import json, statistics, time
import requests

BASE = 'http://127.0.0.1:3000'
s = requests.Session()
login = s.post(BASE + '/api/auth/login',
               json={'email': 'oum.requester@cpe334.local', 'password': 'Password123!'}, timeout=10)
print('login', login.status_code)

def measure(path, n=50, session=None):
    client = session or s
    for _ in range(5):
        client.get(BASE + path, timeout=10)
    times = []
    for _ in range(n):
        t = time.perf_counter()
        r = client.get(BASE + path, timeout=10)
        times.append((time.perf_counter() - t) * 1000)
        assert r.status_code == 200
    times.sort()
    p95 = times[int(0.95 * (n - 1))]
    return {'path': path, 'n': n, 'p50_ms': round(statistics.median(times), 2),
            'p95_ms': round(p95, 2), 'max_ms': round(times[-1], 2), 'target_ms': 300,
            'pass': p95 < 300}

reviewer = requests.Session()
reviewer.post(BASE + '/api/auth/login',
              json={'email': 'manager.hybrid@cpe334.local', 'password': 'Password123!'}, timeout=10)
admin = requests.Session()
admin.post(BASE + '/api/auth/login',
           json={'email': 'admin@cpe334.local', 'password': 'Password123!'}, timeout=10)
results = [measure('/api/health'), measure('/api/requests/my'),
           measure('/api/requests/pending', session=reviewer),
           measure('/api/requests/reports/summary'),
           measure('/api/admin/users', session=admin)]
print(json.dumps(results, indent=2))
