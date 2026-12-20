#!/usr/bin/env python3
import base64, hashlib, json, sys, time, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request

REPO = "mhvnsnt/God-molecule-production-stage"
BRANCH = "agent-ping-20261220"
LOCAL = "/home/hatch/workspace/god-molecule-production-stage-ping-20261220/AGENT-PING.md"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

def call(method, path, payload=None, ok=(200, 201)):
    url = "https://api.github.com" + path
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    req.add_header("User-Agent", "Muse-GitHub-Api")
    if data:
        req.add_header("Content-Type", "application/json")
    add_surrogate_to_request(req, "custom.github-api", allowed_hosts=["api.github.com"])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=60) as resp:
            body = resp.read()
            return resp.status, (json.loads(body.decode()) if body else {})
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        if e.code in ok:
            return e.code, json.loads(body) if body else {}
        print(f"HTTP {e.code} {method} {path}: {body[:500]}")
        return e.code, {}

content = open(LOCAL, "rb").read()
blob_sha = hashlib.sha1(b"blob " + str(len(content)).encode() + b"\0" + content).hexdigest()
print("local size", len(content), "blob_sha", blob_sha)

# main head
_, main = call("GET", f"/repos/{REPO}/branches/main")
main_sha = main["commit"]["sha"]
print("main before", main_sha)

# AGENT-PING absent on main?
code, existing = call("GET", f"/repos/{REPO}/contents/AGENT-PING.md?ref=main", ok=(404,))
print("agent-ping on main status", code)
if code == 200:
    print("already present", existing.get("size"), existing.get("sha"))
    sys.exit(0)

# create branch (422 if exists)
code, r = call("POST", f"/repos/{REPO}/git/refs",
               {"ref": f"refs/heads/{BRANCH}", "sha": main_sha}, ok=(422,))
print("create branch", code, r.get("ref", r.get("message", "")))

# check file on branch
code, on_branch = call("GET", f"/repos/{REPO}/contents/AGENT-PING.md?ref={BRANCH}", ok=(404,))
if code == 200 and on_branch.get("sha") == blob_sha:
    print("already on branch, size", on_branch.get("size"))
else:
    payload = {"message": "Add AGENT-PING.md (Mars ping 2026-12-20)",
               "content": base64.b64encode(content).decode(),
               "branch": BRANCH}
    if code == 200:
        payload["sha"] = on_branch["sha"]
    code, r = call("PUT", f"/repos/{REPO}/contents/AGENT-PING.md", payload)
    print("put file", code, r.get("content", {}).get("sha"), r.get("content", {}).get("size"))

# open PR if none
_, prs = call("GET", f"/repos/{REPO}/pulls?state=open&head=mhvnsnt:{BRANCH}")
if prs:
    pr = prs[0]
else:
    code, pr = call("POST", f"/repos/{REPO}/pulls",
                    {"title": "Add AGENT-PING.md (Mars ping 2026-12-20)",
                     "head": BRANCH, "base": "main",
                     "body": "Additions only: AGENT-PING.md at repo root. 0 deletions. Mars ping 2026-12-20: other-account agents message Mars/owner in their own chat, check storage, inventory local work for this repo, push PR-only and verify on main by size+SHA, clean only verified duplicates/rebuildables, never sole copies or checkpoints, report blocker and in-repo/needs-Mars-input/still-owed counts with percentages."})
    print("create PR", code)
print("PR", pr.get("number"), pr.get("html_url"))

# wait mergeable + check files
for i in range(12):
    _, pr = call("GET", f"/repos/{REPO}/pulls/{pr['number']}")
    print("mergeable", pr.get("mergeable"), "state", pr.get("mergeable_state"),
          "additions", pr.get("additions"), "deletions", pr.get("deletions"),
          "changed_files", pr.get("changed_files"))
    if pr.get("mergeable") is not None:
        break
    time.sleep(5)

_, files = call("GET", f"/repos/{REPO}/pulls/{pr['number']}/files?per_page=100")
for f in files:
    print("file", f["filename"], f["status"], f["additions"], f["deletions"], f.get("sha"))
assert pr.get("deletions") == 0, "deletions not 0, stop"
assert pr.get("changed_files") == 1, "changed_files not 1, stop"
assert files and files[0]["filename"] == "AGENT-PING.md" and files[0]["status"] == "added"

if not pr.get("merged"):
    code, r = call("PUT", f"/repos/{REPO}/pulls/{pr['number']}/merge",
                   {"merge_method": "merge"})
    print("merge", code, r.get("sha"), r.get("merged"), r.get("message"))
    merge_sha = r.get("sha")
else:
    merge_sha = pr.get("merge_commit_sha")

# verify on main
time.sleep(2)
_, main2 = call("GET", f"/repos/{REPO}/branches/main")
print("main after", main2["commit"]["sha"], main2["commit"]["commit"]["message"].splitlines()[0])
code, on_main = call("GET", f"/repos/{REPO}/contents/AGENT-PING.md?ref=main")
print("verify AGENT-PING.md on main", code, "size", on_main.get("size"),
      "sha", on_main.get("sha"), "match", on_main.get("size") == len(content) and on_main.get("sha") == blob_sha)
print("merge_sha", merge_sha)
