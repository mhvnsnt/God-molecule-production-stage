#!/usr/bin/env python3
import json, re, sys, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request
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
pat=re.compile(r"(cold[-_ ]?open|ep01|episode|storyboard|immortal|pantera|wormhole|sunset[-_ ]?punch)",re.I)
for repo in ["mhvnsnt/God-molecule-production-stage","mhvnsnt/cape-jones"]:
    code,main=call(f"/repos/{repo}/branches/main")
    sha=main.get("commit",{}).get("sha","")
    code,tree=call(f"/repos/{repo}/git/trees/{sha}?recursive=1")
    items=tree.get("tree",[])
    hits=[i for i in items if pat.search(i.get("path",""))]
    print(repo,"main",sha[:8],"tree",len(items),"truncated",tree.get("truncated"),"hits",len(hits))
    for i in hits[:200]:
        print(" ",i.get("type"),i.get("size",""),i.get("path"))
