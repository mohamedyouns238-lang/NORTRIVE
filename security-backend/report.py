"""Import an authorized, locally generated ZAP JSON report without initiating network scans."""
import json
from pathlib import Path

def summarize(report):
    findings = []
    levels = {"0":"info","1":"low","2":"medium","3":"high"}
    for site in report.get("site", []):
        for alert in site.get("alerts", []):
            findings.append({"name":str(alert.get("name", alert.get("alert","Unknown")))[:300],
                             "severity":levels.get(str(alert.get("riskcode")), "unclassified"),
                             "confidence":str(alert.get("confidence","unknown")),
                             "description":str(alert.get("desc",""))[:4000],
                             "recommendation":str(alert.get("solution",""))[:4000]})
    counts = {level:sum(f["severity"] == level for f in findings) for level in (*levels.values(),"unclassified")}
    return {"findings":findings,"counts":counts,"score":None,"coverage":"Imported ZAP report; scope and authorization require operator review."}

def load_report(path):
    with Path(path).open(encoding="utf-8") as f:
        return summarize(json.load(f))
