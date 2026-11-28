const $ = (id) => document.getElementById(id);

// Mobile navigation
const menuToggle = $("menuToggle");
const mainNav = $("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Green/brown material calculator: a starting guideline, not a fixed recipe.
const greenAmount = $("greenAmount");
const greenRange = $("greenRange");
const brownResult = $("brownResult");
function updateCalculator(value) {
  const amount = Math.max(0, Number(value) || 0);
  greenAmount.value = amount;
  greenRange.value = Math.min(40, amount);
  brownResult.innerHTML = `${(amount * 2.5).toLocaleString("en-IN", {maximumFractionDigits:1})} <small>L</small>`;
  $("calcTip").textContent = amount === 0
    ? "Enter the amount of green material to calculate a suggested brown material amount."
    : "Try dry leaves, shredded cardboard or small twigs. Add gradually and adjust based on the pile's condition.";
}
greenAmount.addEventListener("input", () => updateCalculator(greenAmount.value));
greenRange.addEventListener("input", () => updateCalculator(greenRange.value));

// Manual compost batch tracker. Data is stored only in this browser.
const STORAGE_KEY = "smartCompostingBatchV1";
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
$("startDate").value = localDate;
$("year").textContent = today.getFullYear();

function loadBatch() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
  catch { return null; }
}
function saveBatch(batch) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(batch));
}
function daysBetween(start, end) {
  return Math.max(0, Math.floor((end - start) / 86400000));
}
function renderBatch() {
  const batch = loadBatch();
  const container = $("trackerStatus");
  if (!batch) {
    container.innerHTML = `<div class="empty-state"><div>🌿</div><h3>Your compost story starts here.</h3><p>Add a batch to see its milestones and record your progress.</p></div>`;
    return;
  }
  const start = new Date(batch.start + "T00:00:00");
  const elapsed = daysBetween(start, new Date(today.getFullYear(),today.getMonth(),today.getDate()));
  const estimate = 60;
  const progress = Math.min(100, Math.round(elapsed / estimate * 100));
  const milestones = [
    ["Days 1–7", "Collect and balance materials", elapsed >= 7],
    ["Days 8–30", "Keep damp and turn regularly", elapsed >= 30],
    ["Days 31–60+", "Check texture and let it cure", elapsed >= 60]
  ];
  container.innerHTML = `
    <div class="batch-top"><h3>${escapeHtml(batch.name)}</h3><span class="batch-date">Started ${formatDate(batch.start)}</span></div>
    <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
    <div class="progress-meta"><span>${elapsed} day${elapsed===1?"":"s"} recorded</span><span>${progress}% of 60-day guide</span></div>
    <div class="milestones">${milestones.map(m=>`<div class="milestone"><b>${m[2]?"✓ ":"○ "}${m[0]}</b>${m[1]}</div>`).join("")}</div>
    ${batch.notes ? `<p class="calc-tip"><b>Notes:</b> ${escapeHtml(batch.notes)}</p>` : ""}
    <div class="batch-actions"><button class="small-btn" id="addDay">＋ Add a day</button><button class="small-btn danger" id="deleteBatch">Delete batch</button></div>
    <p class="calc-tip">This is a manual activity guide, not a measurement of actual decomposition. Check the compost itself before using it.</p>`;
  $("addDay").addEventListener("click", () => {
    batch.start = shiftDate(batch.start, -1);
    saveBatch(batch); renderBatch();
  });
  $("deleteBatch").addEventListener("click", () => {
    if (confirm("Delete this compost batch from this browser?")) {
      localStorage.removeItem(STORAGE_KEY); renderBatch();
    }
  });
}
$("startBatch").addEventListener("click", () => {
  const name = $("batchName").value.trim();
  const start = $("startDate").value;
  const notes = $("batchNotes").value.trim();
  if (!name) { alert("Please enter a batch name."); $("batchName").focus(); return; }
  if (!start) { alert("Please choose a start date."); $("startDate").focus(); return; }
  if (new Date(start + "T00:00:00") > new Date(today.getFullYear(),today.getMonth(),today.getDate())) {
    alert("Start date cannot be in the future."); return;
  }
  saveBatch({name,start,notes});
  renderBatch();
});
function shiftDate(dateString, days) {
  const d = new Date(dateString + "T00:00:00"); d.setDate(d.getDate()+days);
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function formatDate(dateString) {
  return new Date(dateString+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
renderBatch();
