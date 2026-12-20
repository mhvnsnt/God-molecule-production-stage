#!/usr/bin/env python3
import base64, json, sys, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request
REPO="mhvnsnt/God-molecule-production-stage"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a): raise RuntimeError("redirect refused")
def call(path):
    req=urllib.request.Request("https://api.github.com"+path)
    req.add_header("Accept","application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version","2022-11-28")
    req.add_header("User-Agent","Muse-GitHub-Api")
    add_surrogate_to_request(req,"custom.github-api",allowed_hosts=["api.github.com"])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req,timeout=60) as r:
            return r.status, json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        return e.code, {}
code,repo=call(f"/repos/{REPO}")
print("repo private",repo.get("private"),"default_branch",repo.get("default_branch"))
code,main=call(f"/repos/{REPO}/branches/main")
print("main",main.get("commit",{}).get("sha"))
code,ping=call(f"/repos/{REPO}/contents/AGENT-PING.md?ref=main")
print("AGENT-PING status",code,"size",ping.get("size"),"sha",ping.get("sha"))
code,runners=call(f"/repos/{REPO}/actions/runners")
print("runners status",code,"total",runners.get("total_count"),
      [(r.get("name"),r.get("status")) for r in runners.get("runners",[])])
code,wfs=call(f"/repos/{REPO}/actions/workflows?per_page=100")
print("workflows status",code,"total",wfs.get("total_count"))
for w in wfs.get("workflows",[]):
    print("workflow",w.get("name"),w.get("path"),w.get("state"))
    code,f=call(f"/repos/{REPO}/contents/{w.get('path')}?ref=main")
    if code==200 and f.get("content"):
        text=base64.b64decode(f["content"]).decode(errors="replace")
        for line in text.splitlines():
            if "runs-on" in line:
                print("  ",line.strip(),"| file size",f.get("size"),"sha",f.get("sha"))
    else:
        print("   content status",code)
code,prs=call(f"/repos/{REPO}/pulls?state=open&per_page=20")
print("open PRs",len(prs) if isinstance(prs,list) else prs)
