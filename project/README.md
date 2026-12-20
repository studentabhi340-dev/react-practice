# Smart Meter Analytics Prototype

This folder contains a working dashboard prototype and a dependency-free Python
analysis pipeline for the smart-meter brief.

## Web dashboard

Open `index.html` directly in a browser, or serve the folder:

```powershell
py -m http.server 8080
```

Then visit `http://localhost:8080`.

The dashboard starts with demonstration values because the challenge's released
dataset is not included. It supports:

- 7-, 30-, and 90-day range controls
- CSV upload with meter count and data coverage feedback
- Consumption and forecast chart
- Consumer segment summary
- Peak-period table with CSV export
- Actionable recommendations

## Python analysis pipeline

The pipeline accepts a CSV containing at least `meter_id`, `interval`, and
`kwh` columns:

```powershell
py analysis.py meter_load.csv --output peak-periods.csv
```

Optional columns: `energy` (alternative to `kwh`) and `meter_status`.

The script prints quality, coverage, consumption, peak-demand, segment, and
recommendation metrics, then writes the highest-demand intervals to CSV.
