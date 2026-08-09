// DataPulse AI — Main Application Controller

let currentData = [];
let currentColumns = [];
let columnTypes = {}; // 'numeric' | 'categorical' | 'datetime'
let datasetName = "sales_analytics.csv";

// Chart instances
let overviewChartPrimary = null;
let overviewChartSecondary = null;
let studioChartInstance = null;

// Explorer state
let currentPage = 1;
let rowsPerPage = 25;
let searchQuery = "";
let filterColumn = "";
let filterValue = "";
let sortColumn = null;
let sortAscending = true;

// DOM Load Event
document.addEventListener("DOMContentLoaded", () => {
  initEventListeners();
  loadPresetData("sales");
});

function initEventListeners() {
  // Navigation Tabs
  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach(t => t.classList.remove("active"));
      
      item.classList.add("active");
      const tabId = item.getAttribute("data-tab");
      document.getElementById(`tab-${tabId}`).classList.add("active");
      
      // Update Header Title
      const titles = {
        overview: ["Analytics Overview", "Real-time dynamic data visualization & statistical analysis"],
        visualizer: ["Visual Studio", "Build custom interactive bar, line, pie, and scatter charts"],
        insights: ["AI & Data Intelligence", "Automated statistical anomalies, highlights, and distributions"],
        explorer: ["Data Explorer", "Inspect, filter, search, and paginate through raw data records"],
        pivot: ["Pivot Table Builder", "Multi-dimensional matrix aggregation and summarization"]
      };
      if (titles[tabId]) {
        document.getElementById("pageTitle").innerText = titles[tabId][0];
        document.getElementById("pageSubtitle").innerText = titles[tabId][1];
      }
    });
  });

  // Preset Dataset Select
  document.getElementById("presetSelect").addEventListener("change", (e) => {
    loadPresetData(e.target.value);
  });

  // File Upload Handlers
  const openUploadBtn = document.getElementById("openUploadBtn");
  const closeUploadBtn = document.getElementById("closeUploadBtn");
  const uploadContainer = document.getElementById("uploadContainer");
  const fileInput = document.getElementById("fileInput");
  const dropzone = document.getElementById("dropzone");

  openUploadBtn.addEventListener("click", () => uploadContainer.classList.add("show"));
  closeUploadBtn.addEventListener("click", () => uploadContainer.classList.remove("show"));

  fileInput.addEventListener("change", handleFileSelect);

  // Drag & Drop
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.style.borderColor = "var(--primary)";
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.style.borderColor = "rgba(99, 102, 241, 0.4)";
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.style.borderColor = "rgba(99, 102, 241, 0.4)";
    if (e.dataTransfer.files.length) {
      processFile(e.dataTransfer.files[0]);
    }
  });

  // Controls & Chart Studio
  document.getElementById("renderChartBtn").addEventListener("click", renderStudioChart);
  document.getElementById("downloadChartImgBtn").addEventListener("click", downloadChartImage);

  document.querySelectorAll(".chart-type-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chart-type-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderStudioChart();
    });
  });

  // Quick Overview Select
  document.getElementById("quickChartColSelect").addEventListener("change", (e) => {
    renderOverviewPrimaryChart(e.target.value);
  });

  // Data Explorer Controls
  document.getElementById("globalSearchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase();
    currentPage = 1;
    renderExplorerTable();
  });

  document.getElementById("filterColumnSelect").addEventListener("change", (e) => {
    filterColumn = e.target.value;
    currentPage = 1;
    renderExplorerTable();
  });

  document.getElementById("filterValueInput").addEventListener("input", (e) => {
    filterValue = e.target.value.toLowerCase();
    currentPage = 1;
    renderExplorerTable();
  });

  document.getElementById("rowsPerPageSelect").addEventListener("change", (e) => {
    rowsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderExplorerTable();
  });

  // Pivot Table
  document.getElementById("generatePivotBtn").addEventListener("click", generatePivotTable);

  // Export Buttons
  document.getElementById("exportCsvBtn").addEventListener("click", exportFilteredCsv);
  document.getElementById("printReportBtn").addEventListener("click", () => window.print());
}

// Preset Loader
function loadPresetData(key) {
  if (typeof SAMPLE_DATASETS !== "undefined" && SAMPLE_DATASETS[key]) {
    const dataset = SAMPLE_DATASETS[key];
    datasetName = `${key}_dataset.csv`;
    processDataset(dataset.data);
  }
}

// File Processing
function handleFileSelect(e) {
  if (e.target.files.length) {
    processFile(e.target.files[0]);
  }
}

function processFile(file) {
  datasetName = file.name;
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === "csv") {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        processDataset(results.data);
        document.getElementById("uploadContainer").classList.remove("show");
      }
    });
  } else if (ext === "json") {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        const arrayData = Array.isArray(data) ? data : [data];
        processDataset(arrayData);
        document.getElementById("uploadContainer").classList.remove("show");
      } catch (err) {
        alert("Invalid JSON file formatting.");
      }
    };
    reader.readAsText(file);
  } else if (ext === "xlsx" || ext === "xls") {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.SheetNames[0];
      const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet]);
      processDataset(jsonData);
      document.getElementById("uploadContainer").classList.remove("show");
    };
    reader.readAsArrayBuffer(file);
  }
}

// Core Dataset Processor
function processDataset(data) {
  if (!data || !data.length) {
    alert("Loaded dataset is empty!");
    return;
  }

  currentData = data;
  currentColumns = Object.keys(data[0]);

  // Infer Column Types
  columnTypes = {};
  currentColumns.forEach(col => {
    let numericCount = 0;
    let validCount = 0;

    data.forEach(row => {
      const val = row[col];
      if (val !== null && val !== undefined && val !== "") {
        validCount++;
        if (typeof val === "number" || (!isNaN(val) && val !== "")) {
          numericCount++;
        }
      }
    });

    if (validCount > 0 && numericCount / validCount > 0.8) {
      columnTypes[col] = "numeric";
    } else {
      columnTypes[col] = "categorical";
    }
  });

  updateHeaderAndBadges();
  populateDropdownSelectors();
  renderKPICards();
  renderStatisticalSummary();
  renderOverviewCharts();
  renderStudioChart();
  generateAIInsights();
  renderExplorerTable();
  generatePivotTable();
}

function updateHeaderAndBadges() {
  document.getElementById("totalRowsBadge").innerText = currentData.length.toLocaleString();
  document.getElementById("totalColsBadge").innerText = currentColumns.length;
  document.getElementById("badgeFilename").innerText = datasetName;
}

function populateDropdownSelectors() {
  const numericCols = currentColumns.filter(c => columnTypes[c] === "numeric");
  const catCols = currentColumns.filter(c => columnTypes[c] === "categorical");

  // Quick Select
  const quickSelect = document.getElementById("quickChartColSelect");
  quickSelect.innerHTML = numericCols.map(c => `<option value="${c}">${c}</option>`).join("");

  // Studio Selects
  const xAxis = document.getElementById("xAxisSelect");
  const yAxis = document.getElementById("yAxisSelect");
  const groupBy = document.getElementById("groupBySelect");

  xAxis.innerHTML = currentColumns.map(c => `<option value="${c}">${c}</option>`).join("");
  yAxis.innerHTML = numericCols.map(c => `<option value="${c}">${c}</option>`).join("");
  
  // Auto select good defaults
  if (catCols.length) xAxis.value = catCols[0];
  if (numericCols.length) yAxis.value = numericCols[0];

  groupBy.innerHTML = `<option value="">-- None --</option>` + catCols.map(c => `<option value="${c}">${c}</option>`).join("");

  // Explorer Filter Column Select
  const filterColSelect = document.getElementById("filterColumnSelect");
  filterColSelect.innerHTML = `<option value="">All Columns</option>` + currentColumns.map(c => `<option value="${c}">${c}</option>`).join("");

  // Pivot Selects
  document.getElementById("pivotRowSelect").innerHTML = catCols.map(c => `<option value="${c}">${c}</option>`).join("");
  document.getElementById("pivotColSelect").innerHTML = `<option value="">-- None --</option>` + catCols.map(c => `<option value="${c}">${c}</option>`).join("");
  document.getElementById("pivotValSelect").innerHTML = numericCols.map(c => `<option value="${c}">${c}</option>`).join("");
}

// KPI Grid
function renderKPICards() {
  const kpiGrid = document.getElementById("kpiGrid");
  const numericCols = currentColumns.filter(c => columnTypes[c] === "numeric");
  
  let cardsHTML = `
    <div class="card kpi-card">
      <div class="kpi-icon primary"><i class="fa-solid fa-database"></i></div>
      <div class="kpi-info">
        <label>Total Dataset Records</label>
        <div class="kpi-value">${currentData.length.toLocaleString()}</div>
        <div class="kpi-subtext">${currentColumns.length} Total Columns</div>
      </div>
    </div>
  `;

  // Calculate top numeric summary metrics
  numericCols.slice(0, 3).forEach((col, idx) => {
    const values = currentData.map(r => Number(r[col]) || 0);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;
    const icons = ['accent', 'warning', 'purple'];
    const faIcons = ['fa-coins', 'fa-chart-line', 'fa-arrow-trend-up'];

    cardsHTML += `
      <div class="card kpi-card">
        <div class="kpi-icon ${icons[idx % 3]}"><i class="fa-solid ${faIcons[idx % 3]}"></i></div>
        <div class="kpi-info">
          <label>Total ${col}</label>
          <div class="kpi-value">${sum >= 10000 ? sum.toLocaleString(undefined, {maximumFractionDigits: 0}) : sum.toFixed(2)}</div>
          <div class="kpi-subtext">Avg: ${avg.toFixed(2)} per record</div>
        </div>
      </div>
    `;
  });

  kpiGrid.innerHTML = cardsHTML;
}

// Statistical Summary Table
function renderStatisticalSummary() {
  const tbody = document.querySelector("#summaryStatsTable tbody");
  const numericCols = currentColumns.filter(c => columnTypes[c] === "numeric");

  const rowsHTML = numericCols.map(col => {
    const vals = currentData.map(r => Number(r[col])).filter(v => !isNaN(v)).sort((a, b) => a - b);
    if (!vals.length) return "";

    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const median = vals.length % 2 === 0 ? (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2 : vals[Math.floor(vals.length / 2)];
    const min = vals[0];
    const max = vals[vals.length - 1];
    
    const stdDev = Math.sqrt(vals.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / vals.length);

    return `
      <tr>
        <td><strong>${col}</strong></td>
        <td>${mean.toFixed(2)}</td>
        <td>${median.toFixed(2)}</td>
        <td>${min.toFixed(2)}</td>
        <td>${max.toFixed(2)}</td>
        <td>${stdDev.toFixed(2)}</td>
      </tr>
    `;
  }).join("");

  tbody.innerHTML = rowsHTML;
}

// Overview Charts
function renderOverviewCharts() {
  const numericCols = currentColumns.filter(c => columnTypes[c] === "numeric");
  if (numericCols.length) {
    document.getElementById("quickChartColSelect").value = numericCols[0];
    renderOverviewPrimaryChart(numericCols[0]);
  }
  renderOverviewSecondaryChart();
}

function renderOverviewPrimaryChart(selectedCol) {
  const ctx = document.getElementById("overviewPrimaryChart").getContext("2d");
  if (overviewChartPrimary) overviewChartPrimary.destroy();

  const catCol = currentColumns.find(c => columnTypes[c] === "categorical") || currentColumns[0];
  
  // Aggregate data by category
  const agg = {};
  currentData.forEach(row => {
    const cat = row[catCol] || "Unknown";
    const val = Number(row[selectedCol]) || 0;
    agg[cat] = (agg[cat] || 0) + val;
  });

  const labels = Object.keys(agg).slice(0, 12);
  const dataVals = labels.map(l => agg[l]);

  overviewChartPrimary = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: `Total ${selectedCol} by ${catCol}`,
        data: dataVals,
        backgroundColor: "rgba(99, 102, 241, 0.75)",
        borderColor: "#6366f1",
        borderWidth: 1.5,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#94a3b8" } }
      },
      scales: {
        x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
        y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } }
      }
    }
  });
}

function renderOverviewSecondaryChart() {
  const ctx = document.getElementById("overviewSecondaryChart").getContext("2d");
  if (overviewChartSecondary) overviewChartSecondary.destroy();

  const catCol = currentColumns.find(c => columnTypes[c] === "categorical") || currentColumns[0];
  
  // Count frequency of categories
  const counts = {};
  currentData.forEach(row => {
    const cat = row[catCol] || "Other";
    counts[cat] = (counts[cat] || 0) + 1;
  });

  const labels = Object.keys(counts).slice(0, 6);
  const dataVals = labels.map(l => counts[l]);

  overviewChartSecondary = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [{
        data: dataVals,
        backgroundColor: [
          "#6366f1", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#3b82f6"
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "right", labels: { color: "#94a3b8", font: { size: 11 } } }
      }
    }
  });
}

// Visual Studio Custom Chart Engine
function renderStudioChart() {
  const ctx = document.getElementById("studioChartCanvas").getContext("2d");
  if (studioChartInstance) studioChartInstance.destroy();

  const chartType = document.querySelector(".chart-type-btn.active")?.getAttribute("data-type") || "bar";
  const xAxisCol = document.getElementById("xAxisSelect").value;
  const yAxisCol = document.getElementById("yAxisSelect").value;
  const aggFunc = document.getElementById("aggregationSelect").value;
  const groupByCol = document.getElementById("groupBySelect").value;

  if (!xAxisCol || !yAxisCol) return;

  // Aggregation Engine
  const aggregatedData = {};
  const counts = {};

  currentData.forEach(row => {
    const xVal = row[xAxisCol] || "N/A";
    const yVal = Number(row[yAxisCol]) || 0;

    if (!aggregatedData[xVal]) {
      aggregatedData[xVal] = 0;
      counts[xVal] = 0;
    }

    counts[xVal]++;

    if (aggFunc === "sum" || aggFunc === "avg") aggregatedData[xVal] += yVal;
    else if (aggFunc === "count") aggregatedData[xVal] = counts[xVal];
    else if (aggFunc === "min") aggregatedData[xVal] = Math.min(aggregatedData[xVal], yVal);
    else if (aggFunc === "max") aggregatedData[xVal] = Math.max(aggregatedData[xVal], yVal);
  });

  if (aggFunc === "avg") {
    Object.keys(aggregatedData).forEach(k => {
      aggregatedData[k] = aggregatedData[k] / counts[k];
    });
  }

  const labels = Object.keys(aggregatedData);
  const values = labels.map(l => aggregatedData[l]);

  document.getElementById("studioChartTitle").innerHTML = `
    <i class="fa-solid fa-chart-area"></i> ${aggFunc.toUpperCase()} of ${yAxisCol} grouped by ${xAxisCol}
  `;

  studioChartInstance = new Chart(ctx, {
    type: chartType,
    data: {
      labels: labels,
      datasets: [{
        label: `${aggFunc.toUpperCase()} (${yAxisCol})`,
        data: values,
        backgroundColor: chartType === "pie" || chartType === "doughnut" ? [
          "#6366f1", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#3b82f6", "#ec4899", "#14b8a6"
        ] : "rgba(99, 102, 241, 0.8)",
        borderColor: "#6366f1",
        borderWidth: 2,
        tension: 0.35,
        fill: chartType === "line" ? true : false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#94a3b8" } }
      },
      scales: (chartType === "pie" || chartType === "doughnut" || chartType === "radar") ? {} : {
        x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
        y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } }
      }
    }
  });
}

function downloadChartImage() {
  const canvas = document.getElementById("studioChartCanvas");
  const link = document.createElement("a");
  link.download = `${datasetName}_chart.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

// Smart AI Insights Generator
function generateAIInsights() {
  const container = document.getElementById("aiInsightsContainer");
  const numericCols = currentColumns.filter(c => columnTypes[c] === "numeric");
  const catCols = currentColumns.filter(c => columnTypes[c] === "categorical");

  let insightsHTML = "";

  // 1. Dominant Category Insight
  if (catCols.length && numericCols.length) {
    const catCol = catCols[0];
    const numCol = numericCols[0];
    const agg = {};
    let totalSum = 0;

    currentData.forEach(row => {
      const cat = row[catCol] || "Other";
      const val = Number(row[numCol]) || 0;
      agg[cat] = (agg[cat] || 0) + val;
      totalSum += val;
    });

    const sorted = Object.entries(agg).sort((a, b) => b[1] - a[1]);
    if (sorted.length) {
      const topCat = sorted[0][0];
      const topVal = sorted[0][1];
      const pct = ((topVal / totalSum) * 100).toFixed(1);

      insightsHTML += `
        <div class="card insight-card">
          <div class="insight-card-header text-primary">
            <i class="fa-solid fa-crown"></i> Dominant Category Analysis
          </div>
          <p>Category <strong>${topCat}</strong> generates the highest concentration of <strong>${numCol}</strong> at <strong>${topVal.toLocaleString()}</strong>, contributing <strong>${pct}%</strong> of total volume across all records.</p>
        </div>
      `;
    }
  }

  // 2. High Variance / Range Insight
  if (numericCols.length) {
    const col = numericCols[0];
    const vals = currentData.map(r => Number(r[col])).filter(v => !isNaN(v));
    const max = Math.max(...vals);
    const min = Math.min(...vals);
    const ratio = min !== 0 ? (max / min).toFixed(1) : max;

    insightsHTML += `
      <div class="card insight-card purple">
        <div class="insight-card-header text-purple">
          <i class="fa-solid fa-bolt"></i> Metric Distribution Spread
        </div>
        <p>For metric <strong>${col}</strong>, peak value recorded is <strong>${max.toLocaleString()}</strong> while minimum is <strong>${min.toLocaleString()}</strong> (a <strong>${ratio}x</strong> spread gap).</p>
      </div>
    `;
  }

  // 3. Outlier / Anomaly Warning
  if (numericCols.length) {
    const col = numericCols[0];
    const vals = currentData.map(r => Number(r[col])).filter(v => !isNaN(v));
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const stdDev = Math.sqrt(vals.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / vals.length);
    
    const outliers = vals.filter(v => Math.abs(v - mean) > 2 * stdDev);

    insightsHTML += `
      <div class="card insight-card warning">
        <div class="insight-card-header text-warning">
          <i class="fa-solid fa-triangle-exclamation"></i> Outlier & Variance Detection
        </div>
        <p>Detected <strong>${outliers.length} statistical outliers</strong> (> 2 std dev from mean) in <strong>${col}</strong>. Average standard deviation across dataset is ±${stdDev.toFixed(2)}.</p>
      </div>
    `;
  }

  container.innerHTML = insightsHTML;
}

// Data Explorer Table Engine
function renderExplorerTable() {
  const header = document.getElementById("tableHeader");
  const body = document.getElementById("tableBody");

  // Render Header
  header.innerHTML = `
    <tr>
      ${currentColumns.map(col => `
        <th onclick="sortTable('${col}')" style="cursor:pointer;">
          ${col} ${sortColumn === col ? (sortAscending ? '▲' : '▼') : ''}
        </th>
      `).join("")}
    </tr>
  `;

  // Filter Data
  let filtered = currentData.filter(row => {
    // Global Search
    if (searchQuery) {
      const matchesSearch = currentColumns.some(col => String(row[col]).toLowerCase().includes(searchQuery));
      if (!matchesSearch) return false;
    }
    // Column Filter
    if (filterColumn && filterValue) {
      const val = String(row[filterColumn]).toLowerCase();
      if (!val.includes(filterValue)) return false;
    }
    return true;
  });

  // Sort Data
  if (sortColumn) {
    filtered.sort((a, b) => {
      let valA = a[sortColumn];
      let valB = b[sortColumn];
      if (typeof valA === "number" && typeof valB === "number") {
        return sortAscending ? valA - valB : valB - valA;
      } else {
        return sortAscending ? String(valA).localeCompare(String(valB)) : String(valB).localeCompare(String(valA));
      }
    });
  }

  // Pagination Slice
  const totalEntries = filtered.length;
  const startIdx = (currentPage - 1) * rowsPerPage;
  const endIdx = Math.min(startIdx + rowsPerPage, totalEntries);
  const pageData = filtered.slice(startIdx, endIdx);

  // Render Body
  body.innerHTML = pageData.map(row => `
    <tr>
      ${currentColumns.map(col => `<td>${row[col] !== undefined && row[col] !== null ? row[col] : '-'}</td>`).join("")}
    </tr>
  `).join("");

  // Update Pagination Bar
  document.getElementById("paginationInfo").innerText = `Showing ${totalEntries ? startIdx + 1 : 0} to ${endIdx} of ${totalEntries} entries`;

  renderPaginationControls(Math.ceil(totalEntries / rowsPerPage));
}

function sortTable(col) {
  if (sortColumn === col) {
    sortAscending = !sortAscending;
  } else {
    sortColumn = col;
    sortAscending = true;
  }
  renderExplorerTable();
}

function renderPaginationControls(totalPages) {
  const container = document.getElementById("paginationControls");
  let btnsHTML = "";

  if (totalPages > 1) {
    btnsHTML += `<button class="btn btn-sm btn-secondary" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">Prev</button>`;
    
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
      btnsHTML += `<button class="btn btn-sm ${currentPage === i ? 'btn-primary' : 'btn-secondary'}" onclick="changePage(${i})">${i}</button>`;
    }

    btnsHTML += `<button class="btn btn-sm btn-secondary" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">Next</button>`;
  }

  container.innerHTML = btnsHTML;
}

function changePage(page) {
  currentPage = page;
  renderExplorerTable();
}

// Pivot Table Engine
function generatePivotTable() {
  const rowCol = document.getElementById("pivotRowSelect").value;
  const colCol = document.getElementById("pivotColSelect").value;
  const valCol = document.getElementById("pivotValSelect").value;
  const aggFunc = document.getElementById("pivotAggSelect").value;

  if (!rowCol || !valCol) return;

  const rowValues = [...new Set(currentData.map(r => r[rowCol]))];
  const colValues = colCol ? [...new Set(currentData.map(r => r[colCol]))] : ["Total"];

  const matrix = {};

  rowValues.forEach(rVal => {
    matrix[rVal] = {};
    colValues.forEach(cVal => {
      matrix[rVal][cVal] = { sum: 0, count: 0 };
    });
  });

  currentData.forEach(row => {
    const rVal = row[rowCol];
    const cVal = colCol ? row[colCol] : "Total";
    const val = Number(row[valCol]) || 0;

    if (matrix[rVal] && matrix[rVal][cVal]) {
      matrix[rVal][cVal].sum += val;
      matrix[rVal][cVal].count += 1;
    }
  });

  // Render Pivot Header
  const pHeader = document.getElementById("pivotTableHeader");
  pHeader.innerHTML = `
    <tr>
      <th>${rowCol}</th>
      ${colValues.map(c => `<th>${c}</th>`).join("")}
    </tr>
  `;

  // Render Pivot Body
  const pBody = document.getElementById("pivotTableBody");
  pBody.innerHTML = rowValues.map(rVal => `
    <tr>
      <td><strong>${rVal}</strong></td>
      ${colValues.map(cVal => {
        const item = matrix[rVal][cVal];
        let displayVal = 0;
        if (aggFunc === "sum") displayVal = item.sum;
        else if (aggFunc === "avg") displayVal = item.count ? (item.sum / item.count) : 0;
        else if (aggFunc === "count") displayVal = item.count;

        return `<td>${displayVal.toFixed(2)}</td>`;
      }).join("")}
    </tr>
  `).join("");
}

// Export Filtered CSV
function exportFilteredCsv() {
  const csv = Papa.unparse(currentData);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `exported_${datasetName}`;
  link.click();
}
