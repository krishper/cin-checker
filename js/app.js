(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const input = $("identifierInput");
  const resultsSection = $("resultsSection");
  let results = [];
  let activeFilter = "all";
  let selectedIndex = null;

  function parseLines(text) {
    return text.split(/\r?\n/).map((line, index) => ({ value: line.trim(), line: index + 1 }))
      .filter(item => item.value.length > 0);
  }

  function validate(value) {
    const normalized = value.trim().toUpperCase();
    if (/^[A-Z]{3}-?\d{4}$/.test(normalized) || /^[A-Z]{3}/.test(normalized)) return validateLLPIN(value);
    return validateCIN(value);
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  }

  function updateLineCount() {
    const count = parseLines(input.value).length;
    $("lineCount").textContent = `${count} / 500`;
    $("lineCount").style.color = count > 500 ? "#c94c54" : "";
  }

  function runCheck() {
    const entries = parseLines(input.value);
    $("inputError").hidden = true;
    if (!entries.length) {
      $("inputError").textContent = "Add at least one CIN or LLPIN to begin.";
      $("inputError").hidden = false;
      input.focus();
      return;
    }
    if (entries.length > 500) {
      $("inputError").textContent = `You entered ${entries.length} non-empty lines. The limit is 500 identifiers per check.`;
      $("inputError").hidden = false;
      return;
    }
    results = entries.map(item => ({ ...validate(item.value), line: item.line }));
    activeFilter = "all";
    selectedIndex = results.findIndex(item => item.valid);
    resultsSection.hidden = false;
    render();
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function getCounts() {
    const valid = results.filter(r => r.valid).length;
    const invalid = results.length - valid;
    return { valid, invalid };
  }

  function renderSummary() {
    const counts = getCounts();
    $("summaryGrid").innerHTML = `
      <div class="summary-card"><span>TOTAL CHECKED</span><strong>${results.length}</strong><small>Non-empty input lines</small></div>
      <div class="summary-card"><span>VALID FORMAT</span><strong style="color:#13865f">${counts.valid}</strong><small>Structure and known codes passed</small></div>
      <div class="summary-card"><span>INVALID FORMAT</span><strong style="color:#c94c54">${counts.invalid}</strong><small>Needs correction or review</small></div>
      <div class="summary-card"><span>PASS RATE</span><strong>${Math.round(counts.valid / results.length * 100)}%</strong><small>Of identifiers checked</small></div>`;
    $("resultsSubtitle").textContent = `${results.length} identifier${results.length === 1 ? "" : "s"} checked · Format validation only`;
    $("allCount").textContent = results.length;
    $("validCount").textContent = counts.valid;
    $("invalidCount").textContent = counts.invalid;
    document.querySelectorAll(".filter-tab").forEach(btn => btn.classList.toggle("active", btn.dataset.filter === activeFilter));
  }

  function renderRows() {
    const visible = results.map((r, i) => ({ ...r, index: i })).filter(r => activeFilter === "all" || (activeFilter === "valid" ? r.valid : !r.valid));
    $("resultsBody").innerHTML = visible.map(r => {
      const f = r.fields || {};
      return `<tr data-index="${r.index}" class="${selectedIndex === r.index ? "selected" : ""}">
        <td class="identifier-cell">${escapeHTML(r.normalized)}</td>
        <td><span class="type-pill">${r.kind.startsWith("Company") ? "COMPANY" : "LLP"}</span></td>
        <td><span class="status-pill ${r.valid ? "valid" : "invalid"}"><i class="status-dot"></i>${r.valid ? "Valid format" : "Invalid"}</span></td>
        <td>${escapeHTML(f.listing || "—")}</td><td>${escapeHTML(f.state || "—")}</td><td>${escapeHTML(f.year || "—")}</td>
        <td class="row-arrow">›</td></tr>`;
    }).join("");
    $("mobileResults").innerHTML = visible.map(r => {
      const f = r.fields || {};
      return `<div class="mobile-result ${selectedIndex === r.index ? "selected" : ""}" data-index="${r.index}">
        <div class="mobile-result-top"><strong class="identifier-cell">${escapeHTML(r.normalized)}</strong><span class="status-pill ${r.valid ? "valid" : "invalid"}"><i class="status-dot"></i>${r.valid ? "Valid format" : "Invalid"}</span></div>
        <div class="mobile-result-meta"><span>${r.kind.startsWith("Company") ? "Company" : "LLP"}</span><span>${escapeHTML(f.state || "State unavailable")}</span><span>${escapeHTML(f.year || "Year —")}</span></div>
      </div>`;
    }).join("");
    document.querySelectorAll("[data-index]").forEach(row => row.addEventListener("click", () => {
      selectedIndex = Number(row.dataset.index);
      renderRows();
      renderDetail();
    }));
    if (selectedIndex !== null && !visible.some(r => r.index === selectedIndex)) selectedIndex = visible[0]?.index ?? null;
    renderDetail();
  }

  function renderDetail() {
    const panel = $("detailPanel");
    if (selectedIndex === null || !results[selectedIndex]) { panel.hidden = true; return; }
    const r = results[selectedIndex];
    panel.hidden = false;
    const fields = r.fields || {};
    let content = "";
    if (r.valid && r.kind.startsWith("Company")) {
      const items = [
        ["LISTING STATUS", fields.listing], ["INDUSTRY CODE", fields.industry],
        ["STATE / UT", fields.state], ["STATE CODE", fields.stateCode],
        ["INCORPORATION YEAR", fields.year], ["COMPANY TYPE", fields.companyType],
        ["TYPE CODE", fields.typeCode], ["ROC REGISTRATION NO.", fields.rocNumber]
      ];
      content = `<div class="detail-grid">${items.map(([label,value]) => `<div class="detail-item"><span>${label}</span><strong>${escapeHTML(value)}</strong></div>`).join("")}</div>`;
    } else if (r.valid) {
      content = `<div class="detail-grid"><div class="detail-item"><span>IDENTIFIER TYPE</span><strong>Limited Liability Partnership</strong></div><div class="detail-item"><span>LLPIN PREFIX</span><strong>${escapeHTML(fields.prefix)}</strong></div><div class="detail-item"><span>SERIAL NUMBER</span><strong>${escapeHTML(fields.serial)}</strong></div><div class="detail-item"><span>FORMAT</span><strong>${escapeHTML(fields.format)}</strong></div></div><p class="input-hint">State, incorporation year and listing status are not encoded in the LLPIN.</p>`;
    } else {
      content = `<ul class="error-list">${r.errors.map(e => `<li>${escapeHTML(e)}</li>`).join("")}</ul>`;
    }
    panel.innerHTML = `<div class="detail-head"><strong>${escapeHTML(r.normalized)}</strong><span class="status-pill ${r.valid ? "valid" : "invalid"}"><i class="status-dot"></i>${r.valid ? "Valid format" : "Invalid format"}</span></div>${content}`;
  }

  function render() { renderSummary(); renderRows(); }

  function csvCell(value) { return `"${String(value ?? "").replace(/"/g, '""')}"`; }
  function exportCSV() {
    const headers = ["Input line","Identifier","Entity type","Format valid","Listing status","Industry code","State","State code","Incorporation year","Company type","ROC number","Errors"];
    const rows = results.map(r => {
      const f = r.fields || {};
      return [r.line, r.normalized, r.kind, r.valid ? "Yes" : "No", f.listing, f.industry, f.state, f.stateCode, f.year, f.companyType, f.rocNumber, r.errors.join("; ")].map(csvCell).join(",");
    });
    const blob = new Blob(["\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "cin-checker-results.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  async function copyResults() {
    const lines = results.map(r => `${r.normalized}: ${r.valid ? "Valid format" : "Invalid — " + r.errors.join(" ")}`);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      $("copyBtn").textContent = "Copied!";
      setTimeout(() => $("copyBtn").textContent = "Copy results", 1600);
    } catch {
      $("copyBtn").textContent = "Copy unavailable";
      setTimeout(() => $("copyBtn").textContent = "Copy results", 1600);
    }
  }

  input.addEventListener("input", updateLineCount);
  $("checkBtn").addEventListener("click", runCheck);
  $("clearBtn").addEventListener("click", () => {
    input.value = ""; results = []; selectedIndex = null;
    updateLineCount(); $("inputError").hidden = true; resultsSection.hidden = true; input.focus();
  });
  $("sampleBtn").addEventListener("click", () => {
    input.value = "L17110MH1973PLC019786\nAAA-1234\nU72900KA2020PTC134567\n12345\nU12345XX2020PTC123456";
    updateLineCount();
  });
  $("exportBtn").addEventListener("click", exportCSV);
  $("copyBtn").addEventListener("click", copyResults);
  document.querySelectorAll(".filter-tab").forEach(btn => btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    const visible = results.map((r, i) => ({r, i})).filter(x => activeFilter === "all" || (activeFilter === "valid" ? x.r.valid : !x.r.valid));
    selectedIndex = visible[0]?.i ?? null;
    render();
  }));

  // Theme preference: remember the visitor's choice on this device.
  const themeToggle = $("themeToggle");
  const themeIcon = $("themeIcon");
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeIcon.textContent = dark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem("filesure-theme") || "light"; } catch (_) {}
  applyTheme(savedTheme === "dark" ? "dark" : "light");
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("filesure-theme", next); } catch (_) {}
  });

  updateLineCount();
})();
