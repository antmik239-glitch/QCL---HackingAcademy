# Termux mini-lab: Understand how phishing works

Based on [Mobile Phone Ethical Hacking | Safe & Legal Cybersecurity Skills](https://www.youtube.com/watch?v=seelSYQZ-Ro). The video demonstrates a third-party phishing kit; this exercise teaches the underlying web concepts without installing that kit, impersonating services, collecting credentials, or contacting other people.

**Goal:** Understand a browser request, a local web server, and why the web address matters. Use only your own Android phone.

## 1. Get your terminal ready
Open your existing Termux app. Install Python if you don't have it:
```sh
pkg update
pkg install python
python --version
```
**Logic:** Termux gives your phone a command line. Python can run a small web server. In the video the presenter installs several dependencies; you only need Python here.

**What the software looks like (illustrative Termux terminal):**
```text
Welcome to Termux!
$ python --version
Python 3.x.x
$
```

The video also mentions Git (downloads source code), Bash (runs shell scripts), and PHP (runs server-side code). You do not need them for this local exercise.

## 2. Create a harmless demo page
```sh
mkdir -p ~/qcl-web-lab
cd ~/qcl-web-lab
printf '<h1>QCL local training page</h1><p>No login or personal data required.</p>\n' > index.html
ls
```
**Logic:** HTML is what the browser displays. A page's appearance does not prove who operates the server. The `ls` command lists files; you should see `index.html`.

## 3. Start your local server
```sh
python -m http.server 8000 --bind 127.0.0.1
```
**Logic:** A web server waits for browser requests. Binding to the loopback address keeps this demonstration accessible only on your phone. Leave Termux running.

The key parts of this command:
- `python -m http.server`: run Python's built-in web server.
- `8000`: the port number, like a specific door to the server.
- `--bind 127.0.0.1`: restrict access to your own device.

## 4. Visit the page and observe
Open your Android browser and enter `http://127.0.0.1:8000/`. Then switch back to Termux.

**Checkpoint:** The terminal should show a request similar to `GET / HTTP/1.1` with status `200`. A page request is visible to the server operator; this demo logs no credentials. A genuine login should send data only to the correct, trusted service.

**What you see in the browser (illustrative):**
```text
┌────────────────────────────────┐
│  http://127.0.0.1:8000/         │
├────────────────────────────────┤
│ QCL local training page        │
│ No login or personal data      │
│ required.                      │
└────────────────────────────────┘
```

**What you see in Termux (illustrative):**
```text
Serving HTTP on 127.0.0.1 port 8000 ...
127.0.0.1 - - [...] "GET / HTTP/1.1" 200 -
```

**Script that matters — inspect a real local request.** Keep the server running; open a second Termux session. Paste:
```sh
python - <<'PY'
from urllib.request import urlopen

# Ask the local server for its demo page.
with urlopen("http://127.0.0.1:8000/") as response:
    print("URL:", response.geturl())
    print("Status:", response.status)
    print("Content type:", response.headers.get("Content-Type"))
    print("Body:", response.read().decode())
PY
```
Expected output:
```text
URL: http://127.0.0.1:8000/
Status: 200
Content type: text/html
Body: <h1>QCL local training page</h1><p>No login or personal data required.</p>
```

This script plays the role of your browser: it sends a request and reads the reply. The server terminal records another GET request. **That's the connection you need to understand:** client → HTTP request → server → HTTP response. Nothing confidential is collected or transmitted.

## 5. Understand the phishing sequence
The video's demonstration uses a deceptive page, a visitor request, a credential submission, and a redirect to the genuine service. A redirect can make the experience appear normal even after exposure. Seeing a polished page or a familiar destination afterward is not proof of trust.

Inspect these **fictional, prewritten** incident records:
```text
10:05  email link received
10:06  browser visited unfamiliar training.example.invalid
10:06  simulated form-submission event (no values retained)
10:06  redirect to official.example.invalid
```

Ask yourself: which event suggests sensitive information might have been exposed? Which clue would you check *before* entering anything? What should the user do after possible exposure?

## 6. Stop and explain
Return to Termux and press Ctrl+C (Termux supports Ctrl via its extra keys). Refresh the local page to see that the server has stopped.

Key takeaways: a webpage is not evidence of identity; its true origin matters. A server can observe requests. The destination of a submission matters more than how a page looks. A redirect does not undo exposure. If credentials might have been exposed, use the official service directly to change them, revoke sessions where possible, and enable strong MFA or passkeys. Do not test phishing against people or real services.

### Video orientation (approximate; English auto-generated captions)
- 0:00–1:45 — threat explanation and awareness.
- 1:45–6:30 — Android terminal and software dependencies.
- 6:30–10:40 — third-party tool setup (skip for this lab).
- 10:40–14:05 — local demonstration of visit, submission and redirection.
- 14:05–end — protective advice.

This exercise is a local web mechanics and phishing-awareness lab, not an operational phishing kit or a bug bounty target.
