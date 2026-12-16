"""FastAPI intake, newsletter digest, and sponsor ROI service for BC Egyptian Academy."""

from __future__ import annotations

import json
import os
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from .models import (
    AdZone,
    CareerApplication,
    CommunityBulletinListing,
    ContactInquiry,
    NewsArticle,
    NewsletterSubscriber,
    SponsorCampaign,
    StudentRegistrationApplication,
    VisitorSupportTicket,
)

DATA_DIR = Path(os.environ.get("BCEA_DATA_DIR", Path(__file__).resolve().parents[1] / "data"))
app = FastAPI(title="BC Egyptian Academy API", version="2.0.0")

COLLECTION_MODELS: dict[str, type[BaseModel]] = {
    "registrations": StudentRegistrationApplication,
    "careers": CareerApplication,
    "contact": ContactInquiry,
    "newsletter": NewsletterSubscriber,
    "bulletin_listings": CommunityBulletinListing,
    "tickets": VisitorSupportTicket,
}


def _append_jsonl(collection: str, payload: dict[str, Any]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    target = DATA_DIR / f"{collection}.jsonl"
    with target.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(payload, default=str, ensure_ascii=False) + "\n")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "bcea-backend", "version": "2.0.0"}


@app.post("/api/tickets")
def create_support_ticket(ticket: VisitorSupportTicket) -> dict[str, Any]:
    record = ticket.model_dump(mode="json")
    record["_ingested_at"] = datetime.now(timezone.utc).isoformat()
    _append_jsonl("tickets", record)
    return {"ok": True, "ticketId": ticket.ticketId}


@app.post("/intake/{collection}")
def intake(collection: str, body: dict[str, Any]) -> dict[str, Any]:
    model = COLLECTION_MODELS.get(collection)
    if model is not None:
        validated = model.model_validate(body)
        record = validated.model_dump(mode="json")
    else:
        record = body
    record["_ingested_at"] = datetime.now(timezone.utc).isoformat()
    _append_jsonl(collection, record)
    return {"ok": True, "collection": collection}


class AdEventIn(BaseModel):
    type: str
    zone: AdZone
    sponsor_id: str
    path: str = "/"


@app.post("/analytics/ad")
def record_ad_event(event: AdEventIn) -> dict[str, bool]:
    if event.type not in {"impression", "click"}:
        raise HTTPException(status_code=400, detail="type must be 'impression' or 'click'")
    payload = event.model_dump(mode="json")
    payload["ts"] = datetime.now(timezone.utc).isoformat()
    _append_jsonl("ad_events", payload)
    return {"ok": True}


class DigestRequest(BaseModel):
    issue_number: int
    subject_en: str
    subject_ar: str
    articles: list[NewsArticle]
    presenting_sponsor: SponsorCampaign | None = None


@app.post("/newsletter/digest")
def compile_newsletter_digest(req: DigestRequest) -> dict[str, str]:
    sponsor_html = ""
    if req.presenting_sponsor:
        s = req.presenting_sponsor
        sponsor_html = (
            f'<div style="background:#F5EAD3;border:1px solid #C59234;border-radius:12px;padding:16px;margin-bottom:20px;">'
            f'<div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#A97A24;font-weight:bold;">Presented by Community Partner</div>'
            f'<div style="font-size:18px;color:#0C2238;font-weight:bold;margin-top:4px;">{s.business_name}</div>'
            f'<p style="margin:6px 0;color:#151C24;font-size:14px;">{s.tagline.en}</p>'
            f'<a href="{s.destination_url}" style="color:#13735E;font-weight:bold;font-size:13px;">{s.cta_label.en} →</a>'
            f"</div>"
        )
    items_html = "".join(
        f'<div style="padding:14px 0;border-bottom:1px solid #E6DFD1;">'
        f'<h3 style="margin:0;color:#0C2238;font-size:18px;">{a.title.en}</h3>'
        f'<p style="margin:6px 0 0;color:#536170;font-size:14px;">{a.excerpt.en}</p>'
        f"</div>"
        for a in req.articles
    )
    html = (
        f'<div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;background:#F8F5EE;padding:24px;">'
        f'<div style="background:#0C2238;color:#fff;padding:24px;border-radius:16px 16px 0 0;">'
        f'<div style="font-size:11px;color:#C59234;text-transform:uppercase;letter-spacing:0.14em;">BC Egyptian Academy · Issue #{req.issue_number}</div>'
        f'<h1 style="margin:8px 0 0;font-size:22px;">{req.subject_en}</h1>'
        f"</div>"
        f'<div style="background:#fff;padding:24px;border-radius:0 0 16px 16px;border:1px solid #E6DFD1;">'
        f"{sponsor_html}{items_html}"
        f'<p style="margin-top:20px;font-size:12px;color:#536170;">Invergarry Adult Education Centre, 12772 88 Ave, Surrey, BC · Cookie-free reporting</p>'
        f"</div></div>"
    )
    text = f"BC Egyptian Academy — Issue #{req.issue_number}: {req.subject_en}\n\n" + "\n\n".join(
        f"- {a.title.en}\n  {a.excerpt.en}" for a in req.articles
    )
    return {"html": html, "text": text}


@app.get("/sponsors/{sponsor_id}/roi-report")
def sponsor_roi_report(sponsor_id: str) -> dict[str, Any]:
    events_path = DATA_DIR / "ad_events.jsonl"
    impressions = 0
    clicks = 0
    by_zone: Counter[str] = Counter()
    if events_path.exists():
        for line in events_path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            ev = json.loads(line)
            if ev.get("sponsor_id") != sponsor_id:
                continue
            if ev.get("type") == "impression":
                impressions += 1
                by_zone[f"{ev.get('zone')}:impressions"] += 1
            elif ev.get("type") == "click":
                clicks += 1
                by_zone[f"{ev.get('zone')}:clicks"] += 1
    ctr = round((clicks / impressions) * 100, 2) if impressions else 0.0
    return {
        "sponsor_id": sponsor_id,
        "impressions_count": impressions,
        "clicks_count": clicks,
        "ctr_percent": ctr,
        "zone_breakdown": dict(by_zone),
    }
