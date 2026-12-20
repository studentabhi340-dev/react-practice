import argparse
import csv
import math
from collections import defaultdict
from pathlib import Path


def read_load_csv(path):
    rows = []
    with open(path, "r", newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        required = {"meter_id", "interval"}
        missing = required - set(reader.fieldnames or [])
        if missing:
            raise ValueError(f"Missing required columns: {', '.join(sorted(missing))}")
        for row in reader:
            try:
                rows.append({
                    "meter_id": str(row["meter_id"]),
                    "interval": str(row["interval"]),
                    "kwh": float(row.get("kwh", row.get("energy", 0)) or 0),
                    "meter_status": str(row.get("meter_status", "ok")).lower(),
                })
            except (TypeError, ValueError):
                continue
    return rows


def analyze(rows):
    valid = [row for row in rows if row["meter_status"] not in {"missing", "fault"}]
    if not valid:
        return {
            "total_kwh": 0,
            "average_kwh": 0,
            "peak_kwh": 0,
            "coverage_pct": 0,
            "quality_pct": 0,
            "meter_count": 0,
            "top_peaks": [],
        }

    meter_ids = {row["meter_id"] for row in valid}
    all_meter_ids = {row["meter_id"] for row in rows}
    total = sum(row["kwh"] for row in valid)
    peak = max(row["kwh"] for row in valid)
    interval_totals = defaultdict(float)
    for row in valid:
        interval_totals[row["interval"]] += row["kwh"]

    top_peaks = [
        {"interval": interval, "demand_kwh": round(demand, 3)}
        for interval, demand in sorted(
            interval_totals.items(), key=lambda item: item[1], reverse=True
        )[:5]
    ]
    coverage = 100 * len(meter_ids) / max(len(all_meter_ids), 1)
    quality = 100 * len(valid) / max(len(rows), 1)

    return {
        "total_kwh": round(total, 3),
        "average_kwh": round(total / len(valid), 3),
        "peak_kwh": round(peak, 3),
        "coverage_pct": round(coverage, 2),
        "quality_pct": round(quality, 2),
        "meter_count": len(all_meter_ids),
        "top_peaks": top_peaks,
    }


def segment_consumers(rows):
    meter_usage = defaultdict(float)
    for row in rows:
        meter_usage[row["meter_id"]] += row["kwh"]

    bands = {"low": 0, "medium": 0, "high": 0}
    for usage in meter_usage.values():
        if usage < 500:
            bands["low"] += 1
        elif usage < 2000:
            bands["medium"] += 1
        else:
            bands["high"] += 1
    return dict(bands)


def recommendations(metrics):
    actions = []
    top_peak = metrics["top_peaks"][0]["demand_kwh"] if metrics["top_peaks"] else 0
    actions.append({
        "action": "Shift flexible loads",
        "detail": "Target eligible consumers outside the top interval.",
        "impact": f"Potential peak reduction: {round(top_peak * 0.08, 2)} kWh",
    })
    if metrics["quality_pct"] < 98:
        actions.append({
            "action": "Repair missing or faulty readings",
            "detail": f"Data quality is currently {metrics['quality_pct']}%.",
            "impact": "Improve demand forecast reliability",
        })
    actions.append({
        "action": "Review highest-load feeders",
        "detail": "Inspect intervals with the largest aggregate demand.",
        "impact": "Reduce overload and outage risk",
    })
    return actions


def main():
    parser = argparse.ArgumentParser(description="Smart meter data analytics")
    parser.add_argument("csv_file", type=Path)
    parser.add_argument("--output", type=Path, default=Path("analysis_output.csv"))
    args = parser.parse_args()

    rows = read_load_csv(args.csv_file)
    metrics = analyze(rows)
    segments = segment_consumers(rows)
    actions = recommendations(metrics)

    print("Smart Meter Analytics Summary")
    print("-" * 32)
    for key, value in metrics.items():
        if key != "top_peaks":
            print(f"{key}: {value}")
    print("consumer_segments:", segments)
    print("recommendations:")
    for action in actions:
        print(f"  - {action['action']}: {action['detail']} ({action['impact']})")

    with open(args.output, "w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=[
            "interval", "demand_kwh", "meter_count"
        ])
        writer.writeheader()
        meter_counts = defaultdict(set)
        for row in rows:
            meter_counts[row["interval"]].add(row["meter_id"])
        for peak in metrics["top_peaks"]:
            writer.writerow({
                "interval": peak["interval"],
                "demand_kwh": peak["demand_kwh"],
                "meter_count": len(meter_counts[peak["interval"]]),
            })
    print(f"\nPeak-period output: {args.output}")


if __name__ == "__main__":
    main()
