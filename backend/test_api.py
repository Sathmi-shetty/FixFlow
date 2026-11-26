import urllib.request, json

# Login
data = json.dumps({'email': 'admin@fixflow.com', 'password': 'Demo@1234'}).encode()
req = urllib.request.Request(
    'http://localhost:8000/api/auth/login',
    data=data,
    headers={'Content-Type': 'application/json'},
    method='POST'
)
with urllib.request.urlopen(req) as r:
    result = json.loads(r.read())

token = result['access_token']
user = result['user']
print(f"LOGIN OK: {user['full_name']} (role={user['role']})")

# Get complaints
req2 = urllib.request.Request(
    'http://localhost:8000/api/complaints',
    headers={'Authorization': f'Bearer {token}'}
)
with urllib.request.urlopen(req2) as r2:
    complaints = json.loads(r2.read())

print(f"COMPLAINTS: {len(complaints)} records")
for c in complaints[:3]:
    print(f"  {c['complaint_id']} | {c['status']:12} | {c['priority']:8} | {c['title'][:45]}")

# Test analytics
req3 = urllib.request.Request(
    'http://localhost:8000/api/analytics/summary',
    headers={'Authorization': f'Bearer {token}'}
)
with urllib.request.urlopen(req3) as r3:
    summary = json.loads(r3.read())

print(f"ANALYTICS: total={summary['total']}, pending={summary['pending']}, in_progress={summary['in_progress']}, resolved={summary['resolved']}")
print("ALL TESTS PASSED!")
