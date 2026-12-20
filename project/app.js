const demoProfile = [
  38, 34, 31, 29, 30, 36, 48, 57, 62, 67, 65, 69,
  72, 70, 68, 66, 64, 61, 58, 53, 49, 44, 41, 39
];
const demoForecast = [
  36, 33, 30, 28, 29, 35, 46, 54, 60, 64, 66, 68,
  70, 69, 67, 65, 63, 60, 57, 52, 48, 43, 40, 38
];

const peakRows = [
  ["17:00–19:00", "78.4 MW", "High", "high"],
  ["12:00–14:00", "71.2 MW", "Normal", "normal"],
  ["07:00–09:00", "64.8 MW", "Normal", "normal"]
];

const recommendations = [
  ["EV charging shift", "Move eligible residential charging after 22:00", "Est. 8% peak reduction"],
  ["Commercial demand response", "Target 312 flexible commercial accounts", "Est. 4.6 MW capacity"],
  ["Transformer review", "Inspect 18 high-load feeder segments", "High priority"]
];

function drawChart(actual, forecast) {
  const canvas = document.getElementById("loadChart");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const pad = { left: 42, right: 10, top: 12, bottom: 28 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;
  const max = Math.max(...actual, ...forecast) * 1.15;

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#edf0f4";
  ctx.fillStyle = "#98a2b3";
  ctx.font = "10px DM Sans";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= 4; i++) {
    const y = pad.top + ch * i / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(max * (4 - i) / 4)} MW`, pad.left - 8, y);
  }

  const xLabels = ["00", "04", "08", "12", "16", "20", "24"];
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  xLabels.forEach((label, i) => {
    const x = pad.left + cw * i / (xLabels.length - 1);
    ctx.fillText(label, x, h - 16);
  });

  function plot(values, color, dash = []) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    values.forEach((value, i) => {
      const x = pad.left + cw * i / (values.length - 1);
      const y = pad.top + ch - (value / max) * ch;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const gradient = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
  gradient.addColorStop(0, "rgba(61,99,221,.16)");
  gradient.addColorStop(1, "rgba(61,99,221,0)");
  ctx.beginPath();
  actual.forEach((value, i) => {
    const x = pad.left + cw * i / (actual.length - 1);
    const y = pad.top + ch - (value / max) * ch;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(pad.left + cw, pad.top + ch);
  ctx.lineTo(pad.left, pad.top + ch);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  plot(forecast, "#b7c1dc", [5, 5]);
  plot(actual, "#3d63dd");
}

function renderPeaks() {
  document.getElementById("peakRows").innerHTML = peakRows.map(row => `
    <div class="peak-row">
      <span>${row[0]}</span>
      <strong>${row[1]}</strong>
      <span class="condition ${row[3]}">${row[2]}</span>
    </div>
  `).join("");
}

function renderRecommendations() {
  document.getElementById("recommendationList").innerHTML = recommendations.map((item, i) => `
    <div class="recommendation-item">
      <div class="rec-icon">
        <svg viewBox="0 0 24 24"><path d="${i === 0 ? "M13 2 4.09 12.14A1 1 0 0 0 4.85 13.7H11l-1 8.3 8.91-10.14A1 1 0 0 0 18.15 10H12l1-8Z" : i === 1 ? "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 17h-2v-2h2v2Zm2.07-7.75-.9.92A3.49 3.49 0 0 0 13 14.5h-2v-.5a4 4 0 0 1 1.17-2.83l1.24-1.26A1.99 1.99 0 1 0 9.76 8.1L8.34 6.67A4 4 0 1 1 15.07 11.25Z" : "M9 21h6v-1H9v1Zm3-19a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2Z"}"/></svg>
      </div>
      <div><strong>${item[0]}</strong><span>${item[1]}</span></div>
      <div class="impact">${item[2]}</div>
    </div>
  `).join("");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const target = document.querySelector(`[id="${button.dataset.section}"]`);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.querySelectorAll(".segmented button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segmented button").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const factor = Number(button.dataset.range) / 30;
    document.getElementById("totalConsumption").textContent =
      `${Math.round(1842 * factor).toLocaleString()} MWh`;
    showToast(`Showing ${button.dataset.range}-day view`);
  });
});

document.getElementById("csvInput").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const lines = reader.result.trim().split(/\r?\n/).filter(Boolean);
    const headers = lines.shift().split(",").map(v => v.trim().toLowerCase());
    if (!headers.includes("meter_id") && !headers.includes("meterid")) {
      showToast("CSV missing meter_id");
      return;
    }
    document.getElementById("dataStatus").textContent = file.name;
    document.getElementById("meterCoverage").textContent =
      `${Math.min(99.9, 88 + Math.min(lines.length / 1000, 11)).toFixed(1)}%`;
    showToast(`Loaded ${lines.length.toLocaleString()} meter records`);
  };
  reader.readAsText(file);
});

document.getElementById("exportPeaks").addEventListener("click", () => {
  const csv = "Period,Peak demand,Condition\n" + peakRows.map(row => row.slice(0, 3).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "peak-demand.csv";
  link.click();
  URL.revokeObjectURL(url);
});

renderPeaks();
renderRecommendations();
drawChart(demoProfile, demoForecast);
window.addEventListener("resize", () => drawChart(demoProfile, demoForecast));
