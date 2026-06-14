/* =========================================================
   Deadline Desk — script.js
   Mock data + scheduling logic + gamification + customization
   ========================================================= */

/* ---------- Mock task data ---------- */
const now = new Date();

function dOffset(days, hours, minutes) {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

let tasks = [
  {
    id: "t1",
    title: "ส่งรายงานเคมีอินทรีย์ บทที่ 5",
    subject: "เคมี",
    due: dOffset(0, 23, 59),
    notes: "ต้องแนบตารางผลการทดลองและสรุปผลภาคปฏิบัติ",
    pinned: true,
    done: false,
    submittedEarly: null
  },
  {
    id: "t2",
    title: "ทำแบบฝึกหัดแคลคูลัส บทอนุพันธ์",
    subject: "คณิตศาสตร์",
    due: dOffset(1, 8, 0),
    notes: "ทำข้อ 1-20 ในเอกสารที่อาจารย์แจก",
    pinned: false,
    done: false,
    submittedEarly: null
  },
  {
    id: "t3",
    title: "นำเสนองานกลุ่มวิชาประวัติศาสตร์",
    subject: "ประวัติศาสตร์",
    due: dOffset(2, 13, 30),
    notes: "เตรียมสไลด์ 10 หน้า แบ่งหน้าที่กับเพื่อนในกลุ่ม",
    pinned: true,
    done: false,
    submittedEarly: null
  },
  {
    id: "t4",
    title: "เขียนเรียงความภาษาอังกฤษ Essay 2",
    subject: "ภาษาอังกฤษ",
    due: dOffset(4, 16, 0),
    notes: "หัวข้อ: Climate change and youth responsibility (500 คำ)",
    pinned: false,
    done: false,
    submittedEarly: null
  },
  {
    id: "t5",
    title: "ส่งการบ้านฟิสิกส์ เรื่องการเคลื่อนที่",
    subject: "ฟิสิกส์",
    due: dOffset(-1, 12, 0),
    notes: "เลยกำหนดส่งแล้ว ติดต่ออาจารย์เพื่อขอส่งล่าช้า",
    pinned: false,
    done: false,
    submittedEarly: null
  },
  {
    id: "t6",
    title: "อ่านหนังสือเตรียมสอบชีววิทยา บทที่ 3-4",
    subject: "ชีววิทยา",
    due: dOffset(6, 9, 0),
    notes: "ทำสรุปย่อแบบ mind map",
    pinned: false,
    done: false,
    submittedEarly: null
  },
  {
    id: "t7",
    title: "ส่งแบบร่างโปรเจกต์ศิลปะ",
    subject: "ศิลปะ",
    due: dOffset(-2, 17, 0),
    notes: "ส่งไปแล้วก่อนเวลา ได้รับคะแนนพิเศษ",
    pinned: false,
    done: true,
    submittedEarly: true
  }
];

/* ---------- Reward / level definitions ---------- */
const REWARDS = [
  { id: "sticker_star", icon: "⭐", name: "สติกเกอร์ดาว", threshold: 1 },
  { id: "sticker_plant", icon: "🪴", name: "ต้นไม้ตั้งโต๊ะ", threshold: 2 },
  { id: "sticker_lamp", icon: "💡", name: "โคมไฟตั้งโต๊ะ", threshold: 3 },
  { id: "sticker_coffee", icon: "☕", name: "แก้วกาแฟ", threshold: 5 },
  { id: "sticker_cat", icon: "🐱", name: "แมวเพื่อนซี้", threshold: 8 },
  { id: "sticker_trophy", icon: "🏆", name: "ถ้วยรางวัล", threshold: 12 },
  { id: "sticker_crown", icon: "👑", name: "มงกุฎนักวางแผน", threshold: 18 },
  { id: "sticker_rocket", icon: "🚀", name: "จรวดผลงาน", threshold: 25 },
  { id: "sticker_book", icon: "📚", name: "กองหนังสือ", threshold: 32 },
  { id: "sticker_clock", icon: "⏰", name: "นาฬิกาทอง", threshold: 40 },
  { id: "sticker_medal", icon: "🎖️", name: "เหรียญเกียรติยศ", threshold: 50 },
  { id: "sticker_gem", icon: "💎", name: "อัญมณีล้ำค่า", threshold: 60 }
];

const LEVEL_TITLES = [
  "นักวางแผนมือใหม่",
  "นักจัดตารางฝึกหัด",
  "นักจัดการเวลามือดี",
  "ผู้เชี่ยวชาญด้านเดดไลน์",
  "เจ้าแห่งตารางงาน",
  "ปรมาจารย์การส่งงานตรงเวลา"
];

const XP_PER_LEVEL = 100;

/* ---------- Theme presets ---------- */
const THEMES = [
  {
    id: "default",
    name: "โต๊ะไม้อบอุ่น",
    swatches: ["#f4ede1", "#c1502e", "#5f7a4f"]
  },
  {
    id: "forest",
    name: "สวนหลังบ้าน",
    swatches: ["#eef1e6", "#5f7a4f", "#e3ead9"]
  },
  {
    id: "night",
    name: "โต๊ะกลางคืน",
    swatches: ["#20242e", "#e3a857", "#2a2f3b"]
  },
  {
    id: "sakura",
    name: "ซากุระอ่อนหวาน",
    swatches: ["#fdf1f3", "#d4537e", "#fbe4e9"]
  }
];

/* ---------- App state ---------- */
let state = {
  theme: "default",
  accent: null,
  radius: 16,
  earlySubmits: 0,
  xp: 0,
  placedStickers: [] // {id, icon, x, y}
};

let currentFilter = "all";

/* ---------- DOM refs ---------- */
const taskListEl = document.getElementById("taskList");
const emptyStateEl = document.getElementById("emptyState");
const alertListEl = document.getElementById("alertList");
const rewardGridEl = document.getElementById("rewardGrid");
const clockTimeEl = document.getElementById("clockTime");
const clockDateEl = document.getElementById("clockDate");
const levelNumEl = document.getElementById("levelNum");
const levelTitleEl = document.getElementById("levelTitle");
const xpFillEl = document.getElementById("xpFill");
const xpLabelEl = document.getElementById("xpLabel");
const toastStack = document.getElementById("toastStack");
const deskDecor = document.getElementById("deskDecor");

const statTotal = document.getElementById("statTotal");
const statDone = document.getElementById("statDone");
const statEarly = document.getElementById("statEarly");
const statOverdue = document.getElementById("statOverdue");

/* =========================================================
   Clock
   ========================================================= */
const THAI_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const THAI_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

function pad(n) { return n.toString().padStart(2, "0"); }

function updateClock() {
  const t = new Date();
  clockTimeEl.textContent = `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;
  const buddhistYear = t.getFullYear() + 543;
  clockDateEl.textContent = `${THAI_DAYS[t.getDay()]} ${t.getDate()} ${THAI_MONTHS[t.getMonth()]} ${buddhistYear}`;
}

/* =========================================================
   Sorting & rendering tasks
   ========================================================= */
function sortedTasks() {
  return [...tasks].sort((a, b) => {
    // unfinished first, by due date ascending; done tasks pushed to bottom
    if (a.done !== b.done) return a.done ? 1 : -1;
    return new Date(a.due) - new Date(b.due);
  });
}

function getUrgency(task) {
  if (task.done) return "done";
  const diffMs = new Date(task.due) - new Date();
  const hours = diffMs / (1000 * 60 * 60);
  if (hours < 0) return "overdue";
  if (hours <= 6) return "bad";
  if (hours <= 24) return "warn";
  return "ok";
}

function formatDue(dateStr) {
  const d = new Date(dateStr);
  const buddhistYear = d.getFullYear() + 543;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${buddhistYear} เวลา ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatCountdown(task) {
  const diffMs = new Date(task.due) - new Date();
  const abs = Math.abs(diffMs);
  const totalMin = Math.floor(abs / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;

  let label;
  if (days > 0) label = `${days} วัน ${hours} ชม.`;
  else if (hours > 0) label = `${hours} ชม. ${mins} นาที`;
  else label = `${mins} นาที`;

  if (diffMs < 0) return `เลยกำหนด ${label}`;
  return `เหลือเวลา ${label}`;
}

function renderTasks() {
  const sorted = sortedTasks();
  let filtered = sorted;

  if (currentFilter === "pinned") filtered = sorted.filter(t => t.pinned && !t.done);
  else if (currentFilter === "done") filtered = sorted.filter(t => t.done);
  else if (currentFilter === "overdue") filtered = sorted.filter(t => getUrgency(t) === "overdue");

  taskListEl.innerHTML = "";

  if (filtered.length === 0) {
    emptyStateEl.hidden = false;
  } else {
    emptyStateEl.hidden = true;
  }

  filtered.forEach(task => {
    const urgency = getUrgency(task);
    const li = document.createElement("li");
    li.className = `task-card ${task.done ? "done" : ""} ${urgency !== "ok" && urgency !== "done" ? "urgency-" + urgency : ""}`;
    li.dataset.id = task.id;

    li.innerHTML = `
      <button class="task-check ${task.done ? "checked" : ""}" aria-label="ติ๊กว่าส่งงานแล้ว" data-action="toggle">
        ${task.done ? '<i class="ti ti-check" aria-hidden="true"></i>' : ""}
      </button>
      <div class="task-main">
        <div class="task-title-row">
          <span class="task-title">${escapeHtml(task.title)}</span>
          ${task.pinned ? '<span class="sticker-pin"><i class="ti ti-pin" aria-hidden="true"></i> สำคัญ</span>' : ""}
        </div>
        <div class="task-meta">
          ${task.subject ? `<span class="task-subject">${escapeHtml(task.subject)}</span>` : ""}
          <span><i class="ti ti-calendar-event" aria-hidden="true"></i> ${formatDue(task.due)}</span>
          ${task.notes ? `<span><i class="ti ti-note" aria-hidden="true"></i> ${escapeHtml(task.notes)}</span>` : ""}
        </div>
      </div>
      <div class="countdown-pill ${urgency !== "ok" && urgency !== "done" ? "urgency-" + urgency : ""}">
        ${task.done ? (task.submittedEarly ? "ส่งก่อนเวลา ✓" : "ส่งแล้ว") : formatCountdown(task)}
      </div>
      <div class="task-actions">
        <button data-action="edit" aria-label="แก้ไขงาน"><i class="ti ti-edit" aria-hidden="true"></i></button>
        <button data-action="delete" aria-label="ลบงาน"><i class="ti ti-trash" aria-hidden="true"></i></button>
      </div>
    `;

    taskListEl.appendChild(li);
  });

  renderStats();
  renderAlerts();
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* =========================================================
   Alerts (near-deadline)
   ========================================================= */
function renderAlerts() {
  const upcoming = tasks
    .filter(t => !t.done)
    .map(t => ({ task: t, urgency: getUrgency(t) }))
    .filter(t => t.urgency === "bad" || t.urgency === "overdue")
    .sort((a, b) => new Date(a.task.due) - new Date(b.task.due));

  alertListEl.innerHTML = "";

  if (upcoming.length === 0) {
    alertListEl.innerHTML = `<li class="alert-empty">ยังไม่มีงานใกล้ถึงกำหนด สบายใจได้</li>`;
    return;
  }

  upcoming.forEach(({ task, urgency }) => {
    const li = document.createElement("li");
    li.className = "alert-item";
    const icon = urgency === "overdue" ? "ti-alert-triangle" : "ti-clock-exclamation";
    li.innerHTML = `<i class="ti ${icon}" aria-hidden="true"></i> <span><strong>${escapeHtml(task.title)}</strong><br>${formatCountdown(task)}</span>`;
    alertListEl.appendChild(li);
  });
}

/* =========================================================
   Stats
   ========================================================= */
function renderStats() {
  statTotal.textContent = tasks.length;
  statDone.textContent = tasks.filter(t => t.done).length;
  statEarly.textContent = tasks.filter(t => t.submittedEarly).length;
  statOverdue.textContent = tasks.filter(t => getUrgency(t) === "overdue").length;
}

/* =========================================================
   Notifications (toast)
   ========================================================= */
function showToast(message, icon = "ti-bell") {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="ti ${icon}" aria-hidden="true"></i> <span>${escapeHtml(message)}</span>`;
  toastStack.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

let notifiedTasks = new Set();

function checkDeadlineNotifications() {
  tasks.forEach(task => {
    if (task.done) return;
    const diffMs = new Date(task.due) - new Date();
    const minutesLeft = diffMs / 60000;
    const key30 = task.id + "_30";
    const key10 = task.id + "_10";

    if (minutesLeft <= 30 && minutesLeft > 10 && !notifiedTasks.has(key30)) {
      showToast(`"${task.title}" ใกล้หมดเวลาแล้ว (เหลือ ${Math.round(minutesLeft)} นาที)`, "ti-clock-exclamation");
      notifiedTasks.add(key30);
    }
    if (minutesLeft <= 10 && minutesLeft > 0 && !notifiedTasks.has(key10)) {
      showToast(`รีบด่วน! "${task.title}" เหลือเวลาไม่ถึง 10 นาที`, "ti-alert-triangle");
      notifiedTasks.add(key10);
    }
  });
}

/* =========================================================
   Leveling / XP / rewards
   ========================================================= */
function getLevel() {
  return Math.floor(state.xp / XP_PER_LEVEL) + 1;
}

function getLevelTitle(level) {
  const idx = Math.min(level - 1, LEVEL_TITLES.length - 1);
  return LEVEL_TITLES[idx];
}

function renderLevel() {
  const level = getLevel();
  const xpInLevel = state.xp % XP_PER_LEVEL;
  levelNumEl.textContent = level;
  levelTitleEl.textContent = getLevelTitle(level);
  xpFillEl.style.width = `${xpInLevel}%`;
  xpLabelEl.textContent = `${xpInLevel} / ${XP_PER_LEVEL} XP`;
}

function renderRewards() {
  rewardGridEl.innerHTML = "";
  REWARDS.forEach(reward => {
    const unlocked = state.earlySubmits >= reward.threshold;
    const div = document.createElement("div");
    div.className = `reward-item ${unlocked ? "unlocked" : ""}`;
    div.title = unlocked ? reward.name : `ปลดล็อกเมื่อส่งก่อนเวลา ${reward.threshold} ครั้ง`;
    div.textContent = unlocked ? reward.icon : "?";
    rewardGridEl.appendChild(div);
  });
}

function awardXp(amount, reasonMsg) {
  state.xp += amount;
  renderLevel();
  if (reasonMsg) showToast(reasonMsg, "ti-star");
}

/* =========================================================
   Task actions
   ========================================================= */
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  if (!task.done) {
    const wasEarly = new Date(task.due) > new Date();
    task.done = true;
    task.submittedEarly = wasEarly;

    if (wasEarly) {
      state.earlySubmits += 1;
      awardXp(20, `ส่งงาน "${task.title}" ก่อนเวลา! ได้รับ 20 XP`);

      REWARDS.forEach(reward => {
        if (state.earlySubmits === reward.threshold) {
          showToast(`ปลดล็อกของตกแต่งใหม่: ${reward.icon} ${reward.name}`, "ti-trophy");
        }
      });
    } else {
      awardXp(5, `ส่งงาน "${task.title}" สำเร็จ ได้รับ 5 XP`);
    }
    renderRewards();
  } else {
    task.done = false;
    task.submittedEarly = null;
  }

  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  renderTasks();
}

function openTaskModal(task = null) {
  const backdrop = document.getElementById("taskModalBackdrop");
  const form = document.getElementById("taskForm");
  const title = document.getElementById("modalTitle");
  const deleteBtn = document.getElementById("deleteTaskBtn");

  form.reset();

  if (task) {
    title.textContent = "แก้ไขงาน";
    document.getElementById("taskId").value = task.id;
    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskSubject").value = task.subject || "";
    document.getElementById("taskNotes").value = task.notes || "";
    document.getElementById("taskPinned").checked = task.pinned;

    const d = new Date(task.due);
    document.getElementById("taskDate").value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    document.getElementById("taskTime").value = `${pad(d.getHours())}:${pad(d.getMinutes())}`;

    deleteBtn.hidden = false;
  } else {
    title.textContent = "เพิ่มงานใหม่";
    document.getElementById("taskId").value = "";
    deleteBtn.hidden = true;
  }

  backdrop.hidden = false;
}

function closeTaskModal() {
  document.getElementById("taskModalBackdrop").hidden = true;
}

/* =========================================================
   Customization
   ========================================================= */
function applyTheme() {
  document.body.dataset.theme = state.theme;
  if (state.accent) {
    document.documentElement.style.setProperty("--accent", state.accent);
  } else {
    document.documentElement.style.removeProperty("--accent");
  }
  document.documentElement.style.setProperty("--radius", `${state.radius}px`);
}

function renderThemeGrid() {
  const grid = document.getElementById("themeGrid");
  grid.innerHTML = "";
  THEMES.forEach(theme => {
    const div = document.createElement("div");
    div.className = `theme-option ${state.theme === theme.id ? "active" : ""}`;
    div.innerHTML = `
      <div class="theme-swatches">
        ${theme.swatches.map(c => `<span style="background:${c}"></span>`).join("")}
      </div>
      <span class="theme-option-name">${theme.name}</span>
    `;
    div.addEventListener("click", () => {
      state.theme = theme.id;
      applyTheme();
      renderThemeGrid();
    });
    grid.appendChild(div);
  });
}

function renderCustomizeStickers() {
  const grid = document.getElementById("customizeStickerGrid");
  grid.innerHTML = "";
  REWARDS.forEach(reward => {
    const unlocked = state.earlySubmits >= reward.threshold;
    const placed = state.placedStickers.some(s => s.rewardId === reward.id);
    const div = document.createElement("div");
    div.className = `reward-item ${unlocked ? "unlocked" : ""} ${placed ? "placed" : ""}`;
    div.title = unlocked ? reward.name : `ปลดล็อกเมื่อส่งก่อนเวลา ${reward.threshold} ครั้ง`;
    div.textContent = unlocked ? reward.icon : "?";

    if (unlocked) {
      div.style.cursor = "pointer";
      div.addEventListener("click", () => {
        if (placed) {
          state.placedStickers = state.placedStickers.filter(s => s.rewardId !== reward.id);
        } else {
          state.placedStickers.push({
            rewardId: reward.id,
            icon: reward.icon,
            x: 5 + Math.random() * 85,
            y: 8 + Math.random() * 70
          });
        }
        renderCustomizeStickers();
        renderDeskDecor();
      });
    }

    grid.appendChild(div);
  });
}

function renderDeskDecor() {
  deskDecor.innerHTML = "";
  state.placedStickers.forEach(s => {
    const span = document.createElement("span");
    span.className = "desk-sticker";
    span.style.left = `${s.x}%`;
    span.style.top = `${s.y}%`;
    span.textContent = s.icon;
    deskDecor.appendChild(span);
  });
}

/* =========================================================
   Event listeners
   ========================================================= */
document.getElementById("addTaskBtn").addEventListener("click", () => openTaskModal());
document.getElementById("closeModalBtn").addEventListener("click", closeTaskModal);
document.getElementById("taskModalBackdrop").addEventListener("click", e => {
  if (e.target.id === "taskModalBackdrop") closeTaskModal();
});

document.getElementById("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const id = document.getElementById("taskId").value;
  const title = document.getElementById("taskTitle").value.trim();
  const subject = document.getElementById("taskSubject").value.trim();
  const notes = document.getElementById("taskNotes").value.trim();
  const date = document.getElementById("taskDate").value;
  const time = document.getElementById("taskTime").value;
  const pinned = document.getElementById("taskPinned").checked;

  if (!title || !date || !time) return;

  const due = new Date(`${date}T${time}:00`).toISOString();

  if (id) {
    const task = tasks.find(t => t.id === id);
    Object.assign(task, { title, subject, notes, due, pinned });
    showToast(`แก้ไขงาน "${title}" เรียบร้อย`, "ti-edit");
  } else {
    tasks.push({
      id: "t" + Date.now(),
      title, subject, notes, due, pinned,
      done: false,
      submittedEarly: null
    });
    showToast(`เพิ่มงาน "${title}" ลงในตารางแล้ว`, "ti-plus");
  }

  closeTaskModal();
  renderTasks();
});

document.getElementById("deleteTaskBtn").addEventListener("click", () => {
  const id = document.getElementById("taskId").value;
  if (id) deleteTask(id);
  closeTaskModal();
});

taskListEl.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const li = btn.closest(".task-card");
  const id = li.dataset.id;
  const action = btn.dataset.action;

  if (action === "toggle") toggleTask(id);
  else if (action === "edit") openTaskModal(tasks.find(t => t.id === id));
  else if (action === "delete") deleteTask(id);
});

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    currentFilter = chip.dataset.filter;
    renderTasks();
  });
});

/* Customize panel */
const customizeBackdrop = document.getElementById("customizeBackdrop");
document.getElementById("customizeBtn").addEventListener("click", () => {
  renderThemeGrid();
  renderCustomizeStickers();
  document.getElementById("customAccent").value = state.accent || getComputedAccent();
  document.getElementById("cornerRadius").value = state.radius;
  customizeBackdrop.hidden = false;
});
document.getElementById("closeCustomizeBtn").addEventListener("click", () => {
  customizeBackdrop.hidden = true;
});
customizeBackdrop.addEventListener("click", e => {
  if (e.target.id === "customizeBackdrop") customizeBackdrop.hidden = true;
});

function getComputedAccent() {
  return getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#c1502e";
}

document.getElementById("customAccent").addEventListener("input", e => {
  state.accent = e.target.value;
  applyTheme();
});

document.getElementById("cornerRadius").addEventListener("input", e => {
  state.radius = Number(e.target.value);
  applyTheme();
});

document.getElementById("resetThemeBtn").addEventListener("click", () => {
  state.theme = "default";
  state.accent = null;
  state.radius = 16;
  applyTheme();
  renderThemeGrid();
  document.getElementById("customAccent").value = "#c1502e";
  document.getElementById("cornerRadius").value = 16;
});

/* =========================================================
   Init
   ========================================================= */
function init() {
  applyTheme();
  updateClock();
  renderLevel();
  renderRewards();
  renderTasks();
  renderDeskDecor();

  setInterval(() => {
    updateClock();
    renderTasks();
    checkDeadlineNotifications();
  }, 1000);
}

init();
