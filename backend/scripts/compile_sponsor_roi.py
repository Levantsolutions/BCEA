"""Compile monthly Community Partner ROI email reports from cookie-free ad logs.

Usage:
    python backend/scripts/compile_sponsor_roi.py \\
        --campaigns sponsors.json \\
        --events web/.data/analytics/ad_events.jsonl \\
        --month 2026-12 \\
        --out-dir backend/out/roi_emails
"""

from __future__ import annotations

import argparse
import json
from collections import defaultdict
from pathlib import Path
from typing import Any


def load_events(events_path: Path, month: str) -> dict[str, dict[str, Any]]:
    stats: dict[str, dict[str, Any]] = defaultdict(
        lambda: {"impressions": 0, "clicks": 0, "zones": defaultdict(lambda: {"impressions": 0, "clicks": 0})}
    )
    if not events_path.exists():
        return stats
    for line in events_path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        ev = json.loads(line)
        ts = str(ev.get("ts", ""))
        if month and not ts.startswith(month):
            continue
        sid = ev.get("sponsor_id")
        zone = ev.get("zone", "unknown")
        etype = ev.get("type")
        if not sid or etype not in {"impression", "click"}:
            continue
        key = "impressions" if etype == "impression" else "clicks"
        stats[sid][key] += 1
        stats[sid]["zones"][zone][key] += 1
    return stats


def render_report(campaign: dict[str, Any], s: dict[str, Any], month: str) -> tuple[str, str]:
    impressions = int(s["impressions"])
    clicks = int(s["clicks"])
    ctr = round((clicks / impressions) * 100, 2) if impressions else 0.0
    name = campaign["business_name"]
    tier = str(campaign.get("tier", "partner")).title()

    zone_rows_html = "".join(
        f"<tr><td style='padding:8px;border-bottom:1px solid #E6DFD1;'>{z}</td>"
        f"<td style='padding:8px;border-bottom:1px solid #E6DFD1;text-align:right;'>{d['impressions']}</td>"
        f"<td style='padding:8px;border-bottom:1px solid #E6DFD1;text-align:right;'>{d['clicks']}</td></tr>"
        for z, d in s["zones"].items()
    ) or "<tr><td colspan='3' style='padding:8px;color:#536170;'>No events recorded for this period.</td></tr>"

    html = f"""<!doctype html>
<html lang="en">
<body style="font-family:Inter,Arial,sans-serif;background:#F8F5EE;color:#151C24;padding:24px;">
  <div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #E6DFD1;border-radius:16px;overflow:hidden;">
    <div style="background:#0C2238;color:#fff;padding:24px;">
      <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#C59234;">BC Egyptian Academy · Monthly Partner Report</div>
      <h1 style="margin:8px 0 0;font-size:22px;">{name} — {month}</h1>
      <p style="margin:4px 0 0;font-size:13px;color:rgba(255,255,255,0.75);">{tier} Community Partner · Privacy-first, cookie-free aggregate stats</p>
    </div>
    <div style="padding:24px;">
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <tr>
          <td style="padding:12px;background:#F8F5EE;border-radius:10px;text-align:center;">
            <div style="font-size:11px;color:#536170;text-transform:uppercase;">Impressions</div>
            <div style="font-size:28px;font-weight:800;color:#0C2238;">{impressions:,}</div>
          </td>
          <td style="width:12px;"></td>
          <td style="padding:12px;background:#F8F5EE;border-radius:10px;text-align:center;">
            <div style="font-size:11px;color:#536170;text-transform:uppercase;">Clicks</div>
            <div style="font-size:28px;font-weight:800;color:#13735E;">{clicks:,}</div>
          </td>
          <td style="width:12px;"></td>
          <td style="padding:12px;background:#F8F5EE;border-radius:10px;text-align:center;">
            <div style="font-size:11px;color:#536170;text-transform:uppercase;">CTR</div>
            <div style="font-size:28px;font-weight:800;color:#C59234;">{ctr}%</div>
          </td>
        </tr>
      </table>
      <h2 style="font-size:15px;color:#0C2238;margin:0 0 8px;">Placement Zone Breakdown</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr style="background:#F2EDE3;">
            <th style="padding:8px;text-align:left;">Zone</th>
            <th style="padding:8px;text-align:right;">Impressions</th>
            <th style="padding:8px;text-align:right;">Clicks</th>
          </tr>
        </thead>
        <tbody>{zone_rows_html}</tbody>
      </table>
      <p style="margin-top:20px;font-size:12px;color:#536170;">Thank you for supporting Arabic &amp; Islamic education in Surrey, BC.</p>
    </div>
  </div>
</body>
</html>"""

    text = (
        f"BC Egyptian Academy — Monthly Community Partner Report ({month})\n"
        f"Partner: {name} ({tier})\n"
        f"Impressions: {impressions:,} | Clicks: {clicks:,} | CTR: {ctr}%\n"
        f"(Privacy-first, cookie-free aggregate counts only.)\n"
    )
    return html, text


def main() -> None:
    parser = argparse.ArgumentParser(description="Compile monthly Sponsor ROI emails.")
    parser.add_argument("--campaigns", type=Path, required=True, help="JSON file containing list of SponsorCampaign dicts.")
    parser.add_argument("--events", type=Path, required=True, help="Path to ad_events.jsonl.")
    parser.add_argument("--month", required=True, help="YYYY-MM period to summarize.")
    parser.add_argument("--out-dir", type=Path, default=Path("backend/out/roi_emails"))
    args = parser.parse_args()

    campaigns = json.loads(args.campaigns.read_text(encoding="utf-8"))
    stats = load_events(args.events, args.month)
    args.out_dir.mkdir(parents=True, exist_ok=True)

    for c in campaigns:
        sid = c["sponsor_id"]
        html, text = render_report(c, stats[sid], args.month)
        (args.out_dir / f"{sid}-{args.month}.html").write_text(html, encoding="utf-8")
        (args.out_dir / f"{sid}-{args.month}.txt").write_text(text, encoding="utf-8")
        print(f"Wrote ROI report for {sid} ({args.month})")


if __name__ == "__main__":
    main()
