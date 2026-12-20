import os, sqlite3, secrets, hmac
from datetime import datetime, timezone
from urllib.parse import urlsplit
from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel, Field

app = FastAPI(title="NORTRIVE Assessment Requests")
DB = os.getenv("DATABASE_PATH", "requests.sqlite3")

def connect():
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    db.execute("CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, target TEXT NOT NULL, status TEXT NOT NULL, created TEXT NOT NULL)")
    return db

class Request(BaseModel):
    target: str = Field(max_length=2048)
    authorized: bool

def authenticate(authorization):
    key = os.getenv("ADMIN_TOKEN")
    if not key or not hmac.compare_digest(authorization or "", "Bearer " + key):
        raise HTTPException(401, "Authentication required")

@app.get("/health")
def health():
    return {"status":"ok","scanner_enabled":False}

@app.post("/requests", status_code=201)
def create_request(body: Request, authorization: str = Header(default="")):
    authenticate(authorization)
    try:
        url = urlsplit(body.target)
        if url.scheme not in ("https","http") or not url.hostname or url.username or url.password:
            raise ValueError()
    except ValueError:
        raise HTTPException(400,"Invalid target")
    if not body.authorized:
        raise HTTPException(400,"Authorization required")
    ident = secrets.token_urlsafe(24)
    with connect() as db:
        db.execute("INSERT INTO requests VALUES (?, ?, ?, ?)", (ident, body.target, "Pending verification", datetime.now(timezone.utc).isoformat()))
    return {"id":ident,"status":"Pending verification","scan_started":False}

@app.get("/requests")
def requests(authorization: str = Header(default="")):
    authenticate(authorization)
    with connect() as db:
        return [dict(row) for row in db.execute("SELECT * FROM requests ORDER BY created DESC LIMIT 100")]

from fastapi.responses import HTMLResponse
from pathlib import Path
from typing import Literal

class StatusUpdate(BaseModel):
    status: Literal["Pending verification", "In review", "Closed"]

@app.patch("/requests/{ident}")
def update_status(ident: str, body: StatusUpdate, authorization: str = Header(default="")):
    authenticate(authorization)
    with connect() as db:
        cursor = db.execute("UPDATE requests SET status=? WHERE id=?", (body.status, ident))
        if cursor.rowcount != 1:
            raise HTTPException(404, "Request not found")
    return {"id":ident,"status":body.status}

@app.get("/admin/stats")
def stats(authorization: str = Header(default="")):
    authenticate(authorization)
    with connect() as db:
        return {"total":db.execute("SELECT COUNT(*) FROM requests").fetchone()[0],
                "by_status":{row[0]:row[1] for row in db.execute("SELECT status, COUNT(*) FROM requests GROUP BY status")}}

@app.get("/admin", response_class=HTMLResponse)
def admin():
    return HTMLResponse(Path(__file__).with_name("admin.html").read_text(encoding="utf-8"), headers={"Cache-Control":"no-store","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer"})
