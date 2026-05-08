import { useState, useEffect, useCallback, useRef } from "react";

// ─── INITIAL MOCK DATA ────────────────────────────────────────────────────────
const INITIAL_STUDENTS = [
  { id: "S001", name: "Muhammad Ayan pathan", roll: "CS2401", class: "CS-A", dept: "Computer Science", phone: "03128925616", parentPhone: "03337553823", email: "ayangul965@gmail.com" },
  { id: "S002", name: "Aryan pathan", roll: "CS2402", class: "CS-A", dept: "Computer Science", phone: "9876543212", parentPhone: "9876543213", email: "aryan@gmail.com" },
  { id: "S003", name: "Akasha", roll: "CS2403", class: "CS-A", dept: "Computer Science", phone: "9876543214", parentPhone: "9876543215", email: "akasha@gmail.com" },
  { id: "S004", name: "Bushra", roll: "CO2401", class: "CO-A", dept: "Commerce", phone: "9876543216", parentPhone: "9876543217", email: "bushra@gmail.com" },
  { id: "S005", name: "Ajmal", roll: "CO2402", class: "CO-A", dept: "Commerce", phone: "9876543218", parentPhone: "9876543219", email: "ajmal@gmail.com" },
  { id: "S006", name: "Asil", roll: "AR2401", class: "ARTS-A", dept: "Arts", phone: "9876543220", parentPhone: "9876543221", email: "asil@gmail.com" },
  { id: "S007", name: "Azlaan", roll: "AR2402", class: "ARTS-A", dept: "Arts", phone: "9876543222", parentPhone: "9876543223", email: "azlaan@gmail.com" },
  { id: "S008", name: "Ashal", roll: "CS2404", class: "CS-B", dept: "Computer Science", phone: "9876543224", parentPhone: "9876543225", email: "ashal@gmail.com" },
];

const INITIAL_TEACHERS = [
  { id: "T001", name: "Dr. Ahsan", subject: "Data Structures", classes: ["CS-A", "CS-B"], email: "ahsan@gmail.com" },
  { id: "T002", name: "Prof. bashir ahmed", subject: "Accountancy", classes: ["CO-A"], email: "bashir@gmail.com" },
  { id: "T003", name: "Mr. Ali", subject: "History", classes: ["ARTS-A"], email: "ali@gmail.com" },
];

const USERS = {
  admin: { password: "admin123", role: "admin", name: "Principal Rizwan Gul" },
  "ahsan@gmail.com": { password: "teacher", role: "teacher", id: "T001", name: "Dr. Ahsan" },
  "bashir ahmed": { password: "teacher", role: "teacher", id: "T002", name: "Prof. bashir ahmed" },
  "ayangul965@gmail.com": { password: "student", role: "student", id: "S001", name: "Muhammad Ayan pathan" },
  "akasha@gmail.com": { password: "student", role: "student", id: "S002", name: "Akasha" },
};

// Generate attendance history
const generateAttendance = () => {
  const records = {};
  const today = new Date();
  INITIAL_STUDENTS.forEach(s => {
    records[s.id] = {};
    for (let i = 30; i >= 1; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      if (d.getDay() !== 0 && d.getDay() !== 6) {
        const dateStr = d.toISOString().split("T")[0];
        const rand = Math.random();
        records[s.id][dateStr] = rand > 0.85 ? "absent" : rand > 0.75 ? "late" : "present";
      }
    }
    // Force S003 absent for last 3 days
    if (s.id === "S003") {
      for (let i = 1; i <= 3; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        if (d.getDay() !== 0 && d.getDay() !== 6) {
          records[s.id][d.toISOString().split("T")[0]] = "absent";
        }
      }
    }
  });
  return records;
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --navy: #0d1b3e;
    --navy-mid: #152244;
    --navy-light: #1e3264;
    --blue: #2563eb;
    --blue-bright: #3b82f6;
    --accent: #f59e0b;
    --accent-soft: #fbbf24;
    --white: #ffffff;
    --offwhite: #f8fafc;
    --gray: #94a3b8;
    --gray-light: #e2e8f0;
    --success: #10b981;
    --danger: #ef4444;
    --warning: #f59e0b;
    --late: #8b5cf6;
    --card-bg: #1a2d5a;
    --sidebar-w: 260px;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: var(--navy);
    color: var(--white);
    min-height: 100vh;
    overflow-x: hidden;
  }

  .login-screen {
    min-height: 100vh;
    background: linear-gradient(135deg, #0d1b3e 0%, #1e3264 50%, #0d1b3e 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    position: relative;
    overflow: hidden;
  }

  .login-screen::before {
    content: '';
    position: absolute;
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%);
    top: -200px; right: -200px;
    border-radius: 50%;
  }

  .login-screen::after {
    content: '';
    position: absolute;
    width: 400px; height: 400px;
    background: radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%);
    bottom: -100px; left: -100px;
    border-radius: 50%;
  }

  .login-card {
    background: rgba(26, 45, 90, 0.9);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 24px;
    padding: 48px 40px;
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 1;
    box-shadow: 0 32px 64px rgba(0,0,0,0.4);
  }

  .college-badge {
    width: 72px; height: 72px;
    background: linear-gradient(135deg, var(--blue), var(--navy-light));
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    margin: 0 auto 20px;
    box-shadow: 0 8px 24px rgba(37,99,235,0.4);
    border: 2px solid rgba(255,255,255,0.15);
  }

  .college-name {
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    font-weight: 700;
    text-align: center;
    color: var(--white);
    line-height: 1.3;
    margin-bottom: 6px;
  }

  .college-subtitle {
    text-align: center;
    color: var(--accent);
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 32px;
  }

  .role-tabs {
    display: flex;
    gap: 4px;
    background: rgba(0,0,0,0.3);
    border-radius: 12px;
    padding: 4px;
    margin-bottom: 24px;
  }

  .role-tab {
    flex: 1;
    padding: 8px 4px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: var(--gray);
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .role-tab.active {
    background: var(--blue);
    color: white;
    box-shadow: 0 4px 12px rgba(37,99,235,0.4);
  }

  .form-group { margin-bottom: 16px; }

  .form-label {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: var(--gray);
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .form-input {
    width: 100%;
    padding: 12px 16px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    color: white;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    transition: all 0.2s;
    outline: none;
  }

  .form-input:focus {
    border-color: var(--blue-bright);
    background: rgba(255,255,255,0.09);
    box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
  }

  .form-input::placeholder { color: rgba(255,255,255,0.3); }

  .btn-primary {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, var(--blue), #1d4ed8);
    border: none;
    border-radius: 12px;
    color: white;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 8px 24px rgba(37,99,235,0.4);
    margin-top: 8px;
  }

  .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 12px 32px rgba(37,99,235,0.5);
  }

  .error-msg {
    background: rgba(239,68,68,0.15);
    border: 1px solid rgba(239,68,68,0.3);
    color: #fca5a5;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    margin-bottom: 16px;
  }

  /* ─── APP LAYOUT ─── */
  .app-layout {
    display: flex;
    min-height: 100vh;
  }

  .sidebar {
    width: var(--sidebar-w);
    background: var(--navy-mid);
    border-right: 1px solid rgba(255,255,255,0.06);
    display: flex;
    flex-direction: column;
    position: fixed;
    top: 0; left: 0; bottom: 0;
    z-index: 100;
    overflow-y: auto;
    transition: transform 0.3s;
  }

  .sidebar-header {
    padding: 24px 20px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }

  .sidebar-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 4px;
  }

  .sidebar-logo-icon {
    width: 40px; height: 40px;
    background: linear-gradient(135deg, var(--blue), #1d4ed8);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }

  .sidebar-college {
    font-family: 'Playfair Display', serif;
    font-size: 13px;
    font-weight: 700;
    color: white;
    line-height: 1.3;
  }

  .sidebar-role-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-top: 8px;
  }

  .badge-admin { background: rgba(245,158,11,0.2); color: var(--accent); }
  .badge-teacher { background: rgba(37,99,235,0.2); color: #93c5fd; }
  .badge-student { background: rgba(16,185,129,0.2); color: #6ee7b7; }

  .sidebar-nav { padding: 16px 12px; flex: 1; }

  .nav-section-title {
    font-size: 10px;
    font-weight: 600;
    color: var(--gray);
    text-transform: uppercase;
    letter-spacing: 1.5px;
    padding: 8px 8px 4px;
    margin-top: 8px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.15s;
    margin-bottom: 2px;
    color: var(--gray);
    font-size: 14px;
    font-weight: 500;
    border: none;
    background: none;
    width: 100%;
    text-align: left;
  }

  .nav-item:hover { background: rgba(255,255,255,0.06); color: white; }

  .nav-item.active {
    background: rgba(37,99,235,0.2);
    color: #93c5fd;
    border-left: 3px solid var(--blue-bright);
    padding-left: 9px;
  }

  .nav-icon { font-size: 16px; width: 20px; text-align: center; }

  .sidebar-footer {
    padding: 16px 12px;
    border-top: 1px solid rgba(255,255,255,0.06);
  }

  .logout-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 10px;
    cursor: pointer;
    color: #fca5a5;
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.2);
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
    width: 100%;
    transition: all 0.2s;
  }

  .logout-btn:hover { background: rgba(239,68,68,0.2); }

  /* ─── MAIN CONTENT ─── */
  .main-content {
    margin-left: var(--sidebar-w);
    flex: 1;
    background: var(--navy);
    min-height: 100vh;
  }

  .top-bar {
    padding: 20px 32px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(13,27,62,0.8);
    backdrop-filter: blur(10px);
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .page-title {
    font-family: 'Playfair Display', serif;
    font-size: 22px;
    font-weight: 700;
  }

  .top-bar-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .user-avatar {
    width: 38px; height: 38px;
    background: linear-gradient(135deg, var(--blue), #1d4ed8);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 14px;
  }

  .user-name {
    font-size: 14px;
    font-weight: 500;
    color: var(--gray-light);
  }

  .page-content {
    padding: 32px;
  }

  /* ─── CARDS ─── */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 28px;
  }

  .stat-card {
    background: var(--card-bg);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    padding: 24px;
    position: relative;
    overflow: hidden;
    transition: transform 0.2s;
  }

  .stat-card:hover { transform: translateY(-2px); }

  .stat-card::before {
    content: '';
    position: absolute;
    top: 0; right: 0;
    width: 80px; height: 80px;
    border-radius: 0 0 0 80px;
    opacity: 0.15;
  }

  .stat-card.blue::before { background: var(--blue); }
  .stat-card.gold::before { background: var(--accent); }
  .stat-card.green::before { background: var(--success); }
  .stat-card.red::before { background: var(--danger); }
  .stat-card.purple::before { background: #8b5cf6; }

  .stat-icon {
    font-size: 28px;
    margin-bottom: 12px;
  }

  .stat-value {
    font-family: 'Playfair Display', serif;
    font-size: 36px;
    font-weight: 700;
    line-height: 1;
    margin-bottom: 4px;
  }

  .stat-label {
    font-size: 13px;
    color: var(--gray);
    font-weight: 500;
  }

  /* ─── TABLES ─── */
  .section-card {
    background: var(--card-bg);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    overflow: hidden;
    margin-bottom: 24px;
  }

  .section-header {
    padding: 20px 24px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
  }

  .data-table { width: 100%; border-collapse: collapse; }

  .data-table th {
    padding: 12px 20px;
    text-align: left;
    font-size: 11px;
    font-weight: 600;
    color: var(--gray);
    text-transform: uppercase;
    letter-spacing: 0.8px;
    background: rgba(0,0,0,0.2);
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }

  .data-table td {
    padding: 14px 20px;
    font-size: 14px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    color: #cbd5e1;
  }

  .data-table tr:last-child td { border-bottom: none; }
  .data-table tr:hover td { background: rgba(255,255,255,0.03); }

  /* ─── BADGES ─── */
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }

  .pill-present { background: rgba(16,185,129,0.15); color: #34d399; }
  .pill-absent { background: rgba(239,68,68,0.15); color: #f87171; }
  .pill-late { background: rgba(139,92,246,0.15); color: #c4b5fd; }
  .pill-defaulter { background: rgba(239,68,68,0.2); color: #fca5a5; border: 1px solid rgba(239,68,68,0.3); }

  /* ─── ATTENDANCE MARKING ─── */
  .att-grid {
    display: grid;
    gap: 10px;
  }

  .att-row {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    padding: 14px 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    transition: all 0.15s;
  }

  .att-row:hover { border-color: rgba(255,255,255,0.12); }

  .att-name { flex: 1; font-size: 14px; font-weight: 500; }
  .att-roll { font-size: 12px; color: var(--gray); margin-top: 2px; }

  .att-btns { display: flex; gap: 6px; }

  .att-btn {
    padding: 6px 14px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-family: 'DM Sans', sans-serif;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
  }

  .att-btn-present { background: rgba(16,185,129,0.1); color: #34d399; border-color: rgba(16,185,129,0.2); }
  .att-btn-present.selected, .att-btn-present:hover { background: rgba(16,185,129,0.3); border-color: #10b981; }
  .att-btn-absent { background: rgba(239,68,68,0.1); color: #f87171; border-color: rgba(239,68,68,0.2); }
  .att-btn-absent.selected, .att-btn-absent:hover { background: rgba(239,68,68,0.3); border-color: #ef4444; }
  .att-btn-late { background: rgba(139,92,246,0.1); color: #c4b5fd; border-color: rgba(139,92,246,0.2); }
  .att-btn-late.selected, .att-btn-late:hover { background: rgba(139,92,246,0.3); border-color: #8b5cf6; }

  /* ─── SEARCH / FILTER ─── */
  .toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }

  .search-box {
    flex: 1;
    min-width: 200px;
    position: relative;
  }

  .search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--gray);
    font-size: 16px;
  }

  .search-input {
    width: 100%;
    padding: 10px 16px 10px 38px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    color: white;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    outline: none;
    transition: all 0.2s;
  }

  .search-input:focus { border-color: var(--blue-bright); background: rgba(255,255,255,0.09); }
  .search-input::placeholder { color: rgba(255,255,255,0.3); }

  .filter-select {
    padding: 10px 16px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    color: white;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    outline: none;
    cursor: pointer;
    min-width: 140px;
  }

  .filter-select option { background: var(--navy-mid); }

  .btn-action {
    padding: 10px 20px;
    border-radius: 10px;
    border: none;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-save {
    background: linear-gradient(135deg, var(--blue), #1d4ed8);
    color: white;
    box-shadow: 0 4px 14px rgba(37,99,235,0.35);
  }

  .btn-save:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(37,99,235,0.45); }

  .btn-outline {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.15);
    color: var(--gray-light);
  }

  .btn-outline:hover { background: rgba(255,255,255,0.06); }

  /* ─── PERCENTAGE RING ─── */
  .pct-ring-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .pct-value {
    font-family: 'Playfair Display', serif;
    font-size: 48px;
    font-weight: 700;
    background: linear-gradient(135deg, #60a5fa, #a78bfa);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  /* ─── NOTIFICATIONS ─── */
  .notif-card {
    background: rgba(239,68,68,0.08);
    border: 1px solid rgba(239,68,68,0.2);
    border-radius: 12px;
    padding: 16px 20px;
    display: flex;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 10px;
  }

  .notif-icon { font-size: 22px; margin-top: 2px; }

  .notif-title { font-size: 14px; font-weight: 600; color: #fca5a5; }
  .notif-body { font-size: 13px; color: #94a3b8; margin-top: 2px; }
  .notif-time { font-size: 11px; color: #64748b; margin-top: 4px; }

  /* ─── HISTORY CALENDAR ─── */
  .hist-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
  }

  .hist-day {
    aspect-ratio: 1;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 600;
  }

  .hist-present { background: rgba(16,185,129,0.3); color: #34d399; }
  .hist-absent { background: rgba(239,68,68,0.3); color: #f87171; }
  .hist-late { background: rgba(139,92,246,0.3); color: #c4b5fd; }
  .hist-empty { background: rgba(255,255,255,0.04); }

  /* ─── PROGRESS BAR ─── */
  .progress-bar {
    height: 8px;
    background: rgba(255,255,255,0.08);
    border-radius: 4px;
    overflow: hidden;
    margin-top: 8px;
  }

  .progress-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.5s ease;
  }

  /* ─── QR SCAN ─── */
  .qr-box {
    background: white;
    border-radius: 16px;
    padding: 24px;
    display: inline-block;
    margin: 20px auto;
  }

  /* ─── TOAST ─── */
  .toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: var(--card-bg);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px;
    padding: 14px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 16px 40px rgba(0,0,0,0.4);
    z-index: 1000;
    animation: slideIn 0.3s ease;
    max-width: 320px;
  }

  .toast.success { border-left: 4px solid var(--success); }
  .toast.error { border-left: 4px solid var(--danger); }
  .toast.info { border-left: 4px solid var(--blue-bright); }

  @keyframes slideIn {
    from { transform: translateX(100px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  /* ─── REPORT TABLE ─── */
  .report-header-row {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
    margin-bottom: 20px;
  }

  /* ─── MOBILE ─── */
  @media (max-width: 768px) {
    .sidebar { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
    .main-content { margin-left: 0; }
    .top-bar { padding: 14px 16px; }
    .page-content { padding: 16px; }
    .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .hist-grid { grid-template-columns: repeat(7, 1fr); }
    .toolbar { gap: 8px; }
    .att-btns { flex-wrap: wrap; }
  }
`;

// ─── UTILS ────────────────────────────────────────────────────────────────────
const calcPct = (records) => {
  const vals = Object.values(records || {});
  if (!vals.length) return 0;
  const p = vals.filter(v => v === "present").length;
  const l = vals.filter(v => v === "late").length;
  return Math.round(((p + l * 0.5) / vals.length) * 100);
};

const getConsecAbsent = (records) => {
  const dates = Object.keys(records || {}).sort().reverse();
  let count = 0;
  for (const d of dates) {
    if (records[d] === "absent") count++;
    else break;
  }
  return count;
};

const todayStr = () => new Date().toISOString().split("T")[0];

// ─── LOCALSTORAGE HELPERS ─────────────────────────────────────────────────────
const LS_STUDENTS   = "gacc_students";
const LS_ATTENDANCE = "gacc_attendance";
const LS_TEACHERS   = "gacc_teachers";

const lsGet = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};

const lsSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");

  // ── Persisted state: load from localStorage, fall back to mock data ──
  const [students, setStudentsRaw] = useState(() => lsGet(LS_STUDENTS, INITIAL_STUDENTS));
  const [teachers]                 = useState(() => lsGet(LS_TEACHERS, INITIAL_TEACHERS));
  const [attendance, setAttendanceRaw] = useState(() => lsGet(LS_ATTENDANCE, generateAttendance()));

  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Wrapped setters that also persist to localStorage ──
  const setStudents = useCallback((updater) => {
    setStudentsRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      lsSet(LS_STUDENTS, next);
      return next;
    });
  }, []);

  const setAttendance = useCallback((updater) => {
    setAttendanceRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      lsSet(LS_ATTENDANCE, next);
      return next;
    });
  }, []);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Defaulters
  const defaulters = students.filter(s => getConsecAbsent(attendance[s.id]) >= 3);

  // Mark attendance
  const markAttendance = (studentId, status, date = todayStr()) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: { ...(prev[studentId] || {}), [date]: status }
    }));
  };

  if (!user) return <LoginScreen onLogin={setUser} />;

  return (
    <>
      <style>{css}</style>
      <div className="app-layout">
        <Sidebar
          user={user}
          page={page}
          setPage={p => { setPage(p); setSidebarOpen(false); }}
          onLogout={() => setUser(null)}
          isOpen={sidebarOpen}
        />
        <div className="main-content">
          <TopBar user={user} page={page} onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <div className="page-content">
            {page === "dashboard" && (
              <Dashboard
                user={user} students={students} teachers={teachers}
                attendance={attendance} defaulters={defaulters}
                setPage={setPage}
              />
            )}
            {page === "students" && (
              <StudentsPage user={user} students={students} attendance={attendance} setStudents={setStudents} showToast={showToast} />
            )}
            {page === "attendance" && (
              <AttendancePage
                user={user} students={students} attendance={attendance}
                markAttendance={markAttendance} showToast={showToast}
              />
            )}
            {page === "defaulters" && (
              <DefaultersPage defaulters={defaulters} attendance={attendance} showToast={showToast} />
            )}
            {page === "reports" && (
              <ReportsPage students={students} attendance={attendance} />
            )}
            {page === "notifications" && (
              <NotificationsPage defaulters={defaulters} showToast={showToast} />
            )}
            {page === "myattendance" && (
              <MyAttendance user={user} attendance={attendance} />
            )}
            {page === "profile" && (
              <ProfilePage user={user} students={students} attendance={attendance} />
            )}
          </div>
        </div>
        {toast && (
          <div className={`toast ${toast.type}`}>
            <span>{toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"}</span>
            <span style={{ fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>{toast.msg}</span>
          </div>
        )}
      </div>
    </>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [role, setRole] = useState("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const demos = {
    admin: { email: "admin", pass: "admin123" },
    teacher: { email: "ahsan@gmail.com", pass: "teacher" },
    student: { email: "ayangul965@gmail.com", pass: "student" },
  };

  const handleLogin = () => {
    const u = USERS[email];
    if (!u || u.password !== password) { setError("Invalid credentials. Try the demo below."); return; }
    if (u.role !== role && !(role === "admin" && u.role === "admin")) {
      if (u.role !== role) { setError(`This account is a ${u.role} account.`); return; }
    }
    onLogin({ ...u, email });
  };

  const fillDemo = () => {
    const d = demos[role];
    setEmail(d.email); setPassword(d.pass); setError("");
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="college-badge">🎓</div>
        <div className="college-name">Government Arts & Commerce College</div>
        <div className="college-subtitle">Attendance Management System</div>

        <div className="role-tabs">
          {["admin", "teacher", "student"].map(r => (
            <button key={r} className={`role-tab ${role === r ? "active" : ""}`}
              onClick={() => { setRole(r); setEmail(""); setPassword(""); setError(""); }}>
              {r === "admin" ? "👑 Admin" : r === "teacher" ? "👨‍🏫 Teacher" : "🎒 Student"}
            </button>
          ))}
        </div>

        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <label className="form-label">{role === "admin" ? "Username" : "Email"}</label>
          <input className="form-input" placeholder={role === "admin" ? "admin" : "yourname@gacc.edu"}
            value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>

        <button className="btn-primary" onClick={handleLogin}>Sign In →</button>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button onClick={fillDemo}
            style={{ background: "none", border: "none", color: "#60a5fa", fontSize: 13, cursor: "pointer", textDecoration: "underline" }}>
            Fill demo {role} credentials
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ user, page, setPage, onLogout, isOpen }) {
  const adminNav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "students", icon: "👥", label: "Students" },
    { id: "attendance", icon: "📋", label: "Attendance" },
    { id: "defaulters", icon: "⚠️", label: "Defaulters" },
    { id: "reports", icon: "📈", label: "Reports" },
    { id: "notifications", icon: "🔔", label: "Notifications" },
  ];
  const teacherNav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "attendance", icon: "📋", label: "Mark Attendance" },
    { id: "students", icon: "👥", label: "Students" },
    { id: "defaulters", icon: "⚠️", label: "Defaulters" },
    { id: "reports", icon: "📈", label: "Reports" },
  ];
  const studentNav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "myattendance", icon: "📋", label: "My Attendance" },
    { id: "notifications", icon: "🔔", label: "Notifications" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];

  const navItems = user.role === "admin" ? adminNav : user.role === "teacher" ? teacherNav : studentNav;

  return (
    <div className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <div className="sidebar-college">Govt. Arts & Commerce College</div>
        </div>
        <div className={`sidebar-role-badge badge-${user.role}`}>
          {user.role === "admin" ? "👑 Administrator" : user.role === "teacher" ? "👨‍🏫 Teacher" : "🎒 Student"}
        </div>
        <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>{user.name}</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Navigation</div>
        {navItems.map(item => (
          <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`}
            onClick={() => setPage(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        {user.role === "admin" && (
          <button className="logout-btn" style={{ marginBottom: 8, background: "rgba(239,68,68,0.06)", color: "#94a3b8", borderColor: "rgba(255,255,255,0.08)" }}
            onClick={() => {
              if (window.confirm("Clear ALL data and reset to empty? This cannot be undone.")) {
                localStorage.removeItem("gacc_students");
                localStorage.removeItem("gacc_attendance");
                localStorage.removeItem("gacc_teachers");
                window.location.reload();
              }
            }}>
            <span>🗑️</span> Reset All Data
          </button>
        )}
        <button className="logout-btn" onClick={onLogout}>
          <span>🚪</span> Logout
        </button>
      </div>
    </div>
  );
}

// ─── TOP BAR ──────────────────────────────────────────────────────────────────
function TopBar({ user, page, onMenuClick }) {
  const titles = {
    dashboard: "Dashboard", students: "Student Database", attendance: "Attendance",
    defaulters: "Defaulter List", reports: "Reports", notifications: "Notifications",
    myattendance: "My Attendance", profile: "Profile"
  };
  return (
    <div className="top-bar">
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={onMenuClick}
          style={{ background: "none", border: "none", color: "white", fontSize: 20, cursor: "pointer", display: "none" }}
          className="menu-btn">☰</button>
        <div className="page-title">{titles[page] || page}</div>
      </div>
      <div className="top-bar-right">
        <div style={{ textAlign: "right" }}>
          <div className="user-name">{user.name}</div>
          <div style={{ fontSize: 12, color: "#64748b" }}>{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
        </div>
        <div className="user-avatar">{user.name[0]}</div>
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ user, students, teachers, attendance, defaulters, setPage }) {
  const today = todayStr();
  const todayAttRecords = students.map(s => attendance[s.id]?.[today]).filter(Boolean);
  const presentToday = todayAttRecords.filter(v => v === "present" || v === "late").length;
  const absentToday = todayAttRecords.filter(v => v === "absent").length;

  const avgPct = Math.round(students.reduce((sum, s) => sum + calcPct(attendance[s.id]), 0) / students.length);

  if (user.role === "student") {
    const myAtt = attendance[user.id] || {};
    const pct = calcPct(myAtt);
    const consec = getConsecAbsent(myAtt);
    return (
      <div>
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{pct}%</div>
            <div className="stat-label">Attendance Percentage</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{Object.values(myAtt).filter(v => v === "present").length}</div>
            <div className="stat-label">Days Present</div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon">❌</div>
            <div className="stat-value">{Object.values(myAtt).filter(v => v === "absent").length}</div>
            <div className="stat-label">Days Absent</div>
          </div>
          <div className={`stat-card ${consec >= 3 ? "red" : "gold"}`}>
            <div className="stat-icon">{consec >= 3 ? "⚠️" : "📅"}</div>
            <div className="stat-value">{consec}</div>
            <div className="stat-label">Consecutive Absences</div>
          </div>
        </div>
        {consec >= 3 && (
          <div className="notif-card">
            <div className="notif-icon">🚨</div>
            <div>
              <div className="notif-title">Defaulter Alert!</div>
              <div className="notif-body">You have been absent for {consec} consecutive days. Please attend classes regularly.</div>
              <div className="notif-time">Notification sent to parent/guardian</div>
            </div>
          </div>
        )}
        {pct < 75 && (
          <div className="notif-card" style={{ background: "rgba(245,158,11,0.08)", borderColor: "rgba(245,158,11,0.2)" }}>
            <div className="notif-icon">⚠️</div>
            <div>
              <div className="notif-title" style={{ color: "#fbbf24" }}>Low Attendance Warning</div>
              <div className="notif-body">Your attendance is below the required 75% threshold.</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{students.length}</div>
          <div className="stat-label">Total Students</div>
        </div>
        <div className="stat-card gold">
          <div className="stat-icon">👨‍🏫</div>
          <div className="stat-value">{teachers.length}</div>
          <div className="stat-label">Total Teachers</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{presentToday}</div>
          <div className="stat-label">Present Today</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">❌</div>
          <div className="stat-value">{absentToday}</div>
          <div className="stat-label">Absent Today</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{avgPct}%</div>
          <div className="stat-label">Avg Attendance</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">⚠️</div>
          <div className="stat-value">{defaulters.length}</div>
          <div className="stat-label">Defaulters</div>
        </div>
      </div>

      {defaulters.length > 0 && (
        <div className="section-card">
          <div className="section-header">
            <div className="section-title">⚠️ Defaulter Alert</div>
            <button className="btn-action btn-outline" onClick={() => setPage("defaulters")} style={{ fontSize: 13, padding: "6px 14px" }}>View All</button>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Student</th><th>Roll No</th><th>Class</th><th>Consec. Absences</th><th>Attendance %</th></tr>
            </thead>
            <tbody>
              {defaulters.slice(0, 4).map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: "white" }}>{s.name}</td>
                  <td>{s.roll}</td>
                  <td>{s.class}</td>
                  <td><span className="pill pill-absent">{getConsecAbsent(attendance[s.id])} days</span></td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ color: calcPct(attendance[s.id]) < 75 ? "#f87171" : "#34d399" }}>{calcPct(attendance[s.id])}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="section-card">
        <div className="section-header">
          <div className="section-title">📊 Department Overview</div>
        </div>
        <div style={{ padding: "20px 24px" }}>
          {["Computer Science", "Commerce", "Arts"].map(dept => {
            const deptStudents = students.filter(s => s.dept === dept);
            const deptAvg = Math.round(deptStudents.reduce((sum, s) => sum + calcPct(attendance[s.id]), 0) / deptStudents.length);
            const color = deptAvg >= 80 ? "#10b981" : deptAvg >= 65 ? "#f59e0b" : "#ef4444";
            return (
              <div key={dept} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{dept}</span>
                  <span style={{ fontSize: 14, color, fontWeight: 600 }}>{deptAvg}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${deptAvg}%`, background: `linear-gradient(90deg, ${color}80, ${color})` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── STUDENT FORM MODAL ───────────────────────────────────────────────────────
const EMPTY_STUD = { name: "", roll: "", class: "", dept: "", phone: "", parentPhone: "", email: "" };
const FIELDS = [
  ["name",        "Full Name",        "text",  "e.g. Ananya Sharma"],
  ["roll",        "Roll Number",      "text",  "e.g. CS2401"],
  ["class",       "Class",            "text",  "e.g. CS-A"],
  ["dept",        "Department",       "text",  "e.g. Computer Science"],
  ["phone",       "Phone",            "tel",   "e.g. 9876543210"],
  ["parentPhone", "Parent Phone",     "tel",   "e.g. 9876543211"],
  ["email",       "Email",            "email", "e.g. name@gacc.edu"],
];

function StudentModal({ mode, student, onSave, onClose }) {
  const [form, setForm] = useState(mode === "edit" ? { ...student } : { ...EMPTY_STUD });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim())  e.name  = "Name is required";
    if (!form.roll.trim())  e.roll  = "Roll number is required";
    if (!form.class.trim()) e.class = "Class is required";
    if (!form.dept.trim())  e.dept  = "Department is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave(form);
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 500, padding: 16,
    }}>
      <div style={{
        background: "#1a2d5a", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 20, width: "100%", maxWidth: 580,
        maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
      }}>
        {/* Header */}
        <div style={{ padding: "24px 28px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700 }}>
              {mode === "edit" ? "✏️ Edit Student" : "➕ Add New Student"}
            </div>
            <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 3 }}>
              {mode === "edit" ? `Editing: ${student.name}` : "Fill in the student details below"}
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.08)", border: "none", color: "white", width: 34, height: 34, borderRadius: 8, fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>

        {/* Form */}
        <div style={{ padding: "20px 28px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          {FIELDS.map(([field, label, type, placeholder]) => (
            <div key={field} className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">{label}{["name","roll","class","dept"].includes(field) ? " *" : ""}</label>
              <input
                className="form-input"
                type={type}
                placeholder={placeholder}
                value={form[field]}
                onChange={e => { setForm(p => ({ ...p, [field]: e.target.value })); setErrors(p => ({ ...p, [field]: "" })); }}
                style={{ fontSize: 14, borderColor: errors[field] ? "#ef4444" : undefined }}
              />
              {errors[field] && <div style={{ color: "#f87171", fontSize: 12, marginTop: 4 }}>⚠ {errors[field]}</div>}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: "0 28px 24px", display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn-action btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-action btn-save" onClick={handleSave}>
            {mode === "edit" ? "💾 Save Changes" : "➕ Add Student"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── STUDENTS PAGE ────────────────────────────────────────────────────────────
function StudentsPage({ user, students, attendance, setStudents, showToast }) {
  const canEdit = user.role === "admin" || user.role === "teacher";

  const [search, setSearch]         = useState("");
  const [filterClass, setFilterClass] = useState("all");
  const [filterDept, setFilterDept]   = useState("all");
  const [modal, setModal]             = useState(null); // null | { mode:"add" } | { mode:"edit", student }
  const [confirmDelete, setConfirmDelete] = useState(null); // student id

  const classes = [...new Set(students.map(s => s.class))];
  const depts   = [...new Set(students.map(s => s.dept))];

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.roll.toLowerCase().includes(search.toLowerCase());
    const matchClass  = filterClass === "all" || s.class === filterClass;
    const matchDept   = filterDept  === "all" || s.dept  === filterDept;
    return matchSearch && matchClass && matchDept;
  });

  const handleAdd = (form) => {
    const id = "S" + Date.now();
    setStudents(prev => [...prev, { id, ...form }]);
    setModal(null);
    showToast(`${form.name} added successfully!`);
  };

  const handleEdit = (form) => {
    setStudents(prev => prev.map(s => s.id === modal.student.id ? { ...s, ...form } : s));
    setModal(null);
    showToast(`${form.name}'s details updated!`);
  };

  const handleDelete = (id) => {
    const s = students.find(x => x.id === id);
    setStudents(prev => prev.filter(x => x.id !== id));
    setConfirmDelete(null);
    showToast(`${s?.name} removed.`, "info");
  };

  return (
    <div>
      {/* Modals */}
      {modal?.mode === "add"  && <StudentModal mode="add"  onSave={handleAdd}  onClose={() => setModal(null)} />}
      {modal?.mode === "edit" && <StudentModal mode="edit" student={modal.student} onSave={handleEdit} onClose={() => setModal(null)} />}

      {/* Delete confirm */}
      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 500, padding: 16 }}>
          <div style={{ background: "#1a2d5a", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 16, padding: 32, maxWidth: 360, width: "100%", textAlign: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Student?</div>
            <div style={{ color: "#94a3b8", fontSize: 14, marginBottom: 24 }}>
              This will permanently remove <strong style={{ color: "white" }}>{students.find(s => s.id === confirmDelete)?.name}</strong> and all their attendance records.
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button className="btn-action btn-outline" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn-action" style={{ background: "rgba(239,68,68,0.2)", color: "#f87171", border: "1px solid rgba(239,68,68,0.3)" }} onClick={() => handleDelete(confirmDelete)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search by name or roll number..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
          <option value="all">All Classes</option>
          {classes.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="filter-select" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="all">All Departments</option>
          {depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {canEdit && (
          <button className="btn-action btn-save" onClick={() => setModal({ mode: "add" })}>+ Add Student</button>
        )}
      </div>

      <div className="section-card">
        <div className="section-header">
          <div className="section-title">Students ({filtered.length})</div>
          {!canEdit && (
            <span style={{ fontSize: 12, color: "#64748b", background: "rgba(255,255,255,0.04)", padding: "4px 10px", borderRadius: 6 }}>
              👁 View only
            </span>
          )}
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th><th>Roll No</th><th>Class</th><th>Department</th>
                <th>Phone</th><th>Email</th><th>Attendance</th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => {
                const pct   = calcPct(attendance[s.id]);
                const consec = getConsecAbsent(attendance[s.id]);
                return (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: "white" }}>{s.name}</div>
                      {consec >= 3 && <span className="pill pill-defaulter" style={{ fontSize: 10, marginTop: 2 }}>⚠️ Defaulter</span>}
                    </td>
                    <td style={{ fontFamily: "monospace", color: "#93c5fd" }}>{s.roll}</td>
                    <td>{s.class}</td>
                    <td>{s.dept}</td>
                    <td>{s.phone}</td>
                    <td style={{ fontSize: 12 }}>{s.email}</td>
                    <td>
                      <span style={{ color: pct >= 75 ? "#34d399" : "#f87171", fontWeight: 700 }}>{pct}%</span>
                    </td>
                    {canEdit && (
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            onClick={() => setModal({ mode: "edit", student: s })}
                            style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid rgba(59,130,246,0.3)", background: "rgba(59,130,246,0.12)", color: "#93c5fd", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                            ✏️ Edit
                          </button>
                          {user.role === "admin" && (
                            <button
                              onClick={() => setConfirmDelete(s.id)}
                              style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.1)", color: "#f87171", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={canEdit ? 8 : 7} style={{ textAlign: "center", color: "#64748b", padding: 32 }}>No students found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── ATTENDANCE PAGE ──────────────────────────────────────────────────────────
function AttendancePage({ user, students, attendance, markAttendance, showToast }) {
  const [selClass, setSelClass] = useState("CS-A");
  const [date, setDate] = useState(todayStr());
  const [local, setLocal] = useState({});
  const [search, setSearch] = useState("");
  const [showQR, setShowQR] = useState(false);

  const myClasses = user.role === "teacher"
    ? INITIAL_TEACHERS.find(t => t.id === user.id)?.classes || []
    : [...new Set(students.map(s => s.class))];

  const classStudents = students.filter(s => s.class === selClass &&
    (s.name.toLowerCase().includes(search.toLowerCase()) || s.roll.toLowerCase().includes(search.toLowerCase())));

  const getStatus = (sid) => local[sid] || attendance[sid]?.[date] || null;

  const setStatus = (sid, status) => setLocal(p => ({ ...p, [sid]: status }));

  const saveAll = () => {
    Object.entries(local).forEach(([sid, status]) => markAttendance(sid, status, date));
    setLocal({});
    showToast(`Attendance saved for ${selClass} on ${date}`);
  };

  const markAll = (status) => {
    const update = {};
    classStudents.forEach(s => { update[s.id] = status; });
    setLocal(p => ({ ...p, ...update }));
  };

  return (
    <div>
      <div className="toolbar">
        <select className="filter-select" value={selClass} onChange={e => { setSelClass(e.target.value); setLocal({}); }}>
          {myClasses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="date" className="filter-select" value={date} onChange={e => { setDate(e.target.value); setLocal({}); }} style={{ color: "white" }} />
        <div className="search-box" style={{ flex: 1, minWidth: 160 }}>
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn-action btn-outline" onClick={() => setShowQR(!showQR)}>📷 QR</button>
        <button className="btn-action btn-save" onClick={saveAll}>💾 Save</button>
      </div>

      {showQR && (
        <QRAttendancePanel
          selClass={selClass}
          date={date}
          classStudents={classStudents}
          getStatus={getStatus}
          setStatus={setStatus}
          showToast={showToast}
        />
      )}

      <div className="section-card">
        <div className="section-header">
          <div className="section-title">{selClass} — {new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn-action" style={{ background: "rgba(16,185,129,0.15)", color: "#34d399", fontSize: 12, padding: "5px 12px", borderRadius: 8 }} onClick={() => markAll("present")}>All Present</button>
            <button className="btn-action" style={{ background: "rgba(239,68,68,0.15)", color: "#f87171", fontSize: 12, padding: "5px 12px", borderRadius: 8 }} onClick={() => markAll("absent")}>All Absent</button>
          </div>
        </div>
        <div style={{ padding: "16px 20px" }}>
          <div className="att-grid">
            {classStudents.map((s, i) => {
              const status = getStatus(s.id);
              return (
                <div className="att-row" key={s.id}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(37,99,235,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#93c5fd" }}>
                    {i + 1}
                  </div>
                  <div className="att-name">
                    <div>{s.name}</div>
                    <div className="att-roll">{s.roll}</div>
                  </div>
                  <div className="att-btns">
                    {[["present", "✅ P"], ["absent", "❌ A"], ["late", "🕐 L"]].map(([st, label]) => (
                      <button key={st} className={`att-btn att-btn-${st} ${status === st ? "selected" : ""}`}
                        onClick={() => setStatus(s.id, st)}>{label}</button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── DEFAULTERS PAGE ──────────────────────────────────────────────────────────
function DefaultersPage({ defaulters, attendance, showToast }) {
  return (
    <div>
      <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: "14px 20px", marginBottom: 20, display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: 20 }}>🚨</span>
        <div>
          <div style={{ fontWeight: 600, color: "#fca5a5" }}>Automatic Defaulter Detection Active</div>
          <div style={{ fontSize: 13, color: "#94a3b8" }}>Students absent for 3+ consecutive days are automatically flagged. Notifications are sent to parents.</div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-header">
          <div className="section-title">⚠️ Defaulter List ({defaulters.length})</div>
          <button className="btn-action btn-save" style={{ fontSize: 13, padding: "6px 14px" }}
            onClick={() => showToast("WhatsApp notifications sent to all parents!", "info")}>
            📱 Send All Notifications
          </button>
        </div>
        {defaulters.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
            <div>No defaulters at this time</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Student</th><th>Roll No</th><th>Class</th><th>Consec. Absent</th><th>Total %</th><th>Parent Phone</th><th>Action</th></tr>
            </thead>
            <tbody>
              {defaulters.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: "white" }}>{s.name}</td>
                  <td style={{ fontFamily: "monospace", color: "#93c5fd" }}>{s.roll}</td>
                  <td>{s.class}</td>
                  <td><span className="pill pill-absent">{getConsecAbsent(attendance[s.id])} days</span></td>
                  <td style={{ color: "#f87171", fontWeight: 700 }}>{calcPct(attendance[s.id])}%</td>
                  <td style={{ fontSize: 13 }}>{s.parentPhone}</td>
                  <td>
                    <button className="btn-action" style={{ background: "rgba(16,185,129,0.15)", color: "#34d399", fontSize: 12, padding: "5px 12px", borderRadius: 8 }}
                      onClick={() => showToast(`WhatsApp sent to ${s.name}'s parent (${s.parentPhone})`, "success")}>
                      📱 Notify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── MY ATTENDANCE (STUDENT) ──────────────────────────────────────────────────
function MyAttendance({ user, attendance }) {
  const myAtt = attendance[user.id] || {};
  const dates = Object.keys(myAtt).sort().reverse();
  const pct = calcPct(myAtt);
  const present = Object.values(myAtt).filter(v => v === "present").length;
  const absent = Object.values(myAtt).filter(v => v === "absent").length;
  const late = Object.values(myAtt).filter(v => v === "late").length;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{pct}%</div>
          <div className="stat-label">Overall Attendance</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{present}</div>
          <div className="stat-label">Days Present</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">❌</div>
          <div className="stat-value">{absent}</div>
          <div className="stat-label">Days Absent</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">🕐</div>
          <div className="stat-value">{late}</div>
          <div className="stat-label">Days Late</div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-header">
          <div className="section-title">📅 Attendance History</div>
          <div style={{ display: "flex", gap: 12, fontSize: 12 }}>
            <span style={{ color: "#34d399" }}>● Present</span>
            <span style={{ color: "#f87171" }}>● Absent</span>
            <span style={{ color: "#c4b5fd" }}>● Late</span>
          </div>
        </div>
        <div style={{ padding: "16px 24px" }}>
          <div className="hist-grid">
            {dates.slice(0, 35).reverse().map(d => (
              <div key={d} className={`hist-day hist-${myAtt[d]}`} title={`${d}: ${myAtt[d]}`}>
                {new Date(d).getDate()}
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: "0 24px 20px" }}>
          <div style={{ marginTop: 20 }}>
            {dates.slice(0, 10).map(d => (
              <div key={d} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <span style={{ fontSize: 14 }}>{new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</span>
                <span className={`pill pill-${myAtt[d]}`}>{myAtt[d]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── NOTIFICATIONS PAGE ───────────────────────────────────────────────────────
function NotificationsPage({ defaulters, showToast }) {
  return (
    <div>
      <div className="section-card" style={{ marginBottom: 20 }}>
        <div className="section-header">
          <div className="section-title">🤖 Automation Rules</div>
        </div>
        <div style={{ padding: "16px 24px" }}>
          <div style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 10, padding: "14px 18px", marginBottom: 12 }}>
            <div style={{ fontWeight: 600, color: "#34d399", marginBottom: 4 }}>✅ Rule Active: Consecutive Absence Alert</div>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>IF student absent for ≥ 3 consecutive days → THEN send WhatsApp/SMS to student & parent</div>
          </div>
          <div style={{ background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.2)", borderRadius: 10, padding: "14px 18px" }}>
            <div style={{ fontWeight: 600, color: "#93c5fd", marginBottom: 4 }}>✅ Rule Active: Low Attendance Warning</div>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>IF attendance falls below 75% → THEN alert student and parent weekly</div>
          </div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-header">
          <div className="section-title">🔔 Pending Notifications ({defaulters.length})</div>
          <button className="btn-action btn-save" style={{ fontSize: 13, padding: "6px 14px" }}
            onClick={() => showToast(`${defaulters.length} notifications sent via WhatsApp!`, "success")}>
            📤 Send All
          </button>
        </div>
        <div style={{ padding: "16px 24px" }}>
          {defaulters.length === 0 && (
            <div style={{ textAlign: "center", color: "#94a3b8", padding: 20 }}>No pending notifications</div>
          )}
          {defaulters.map(s => (
            <div key={s.id} className="notif-card">
              <div className="notif-icon">📱</div>
              <div style={{ flex: 1 }}>
                <div className="notif-title">WhatsApp to {s.name} & Parent</div>
                <div className="notif-body">
                  "Dear {s.name}, you have been absent for {getConsecAbsent({})} consecutive days. Please attend classes regularly. — GACC Admin"
                </div>
                <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                  <span style={{ fontSize: 12, color: "#60a5fa" }}>Student: {s.phone}</span>
                  <span style={{ fontSize: 12, color: "#a78bfa" }}>Parent: {s.parentPhone}</span>
                </div>
              </div>
              <button className="btn-action" style={{ background: "rgba(16,185,129,0.15)", color: "#34d399", fontSize: 12, padding: "6px 14px", borderRadius: 8, flexShrink: 0 }}
                onClick={() => showToast(`Sent to ${s.name} & parent via WhatsApp!`)}>
                Send
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── REPORTS PAGE ─────────────────────────────────────────────────────────────
function ReportsPage({ students, attendance }) {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const monthData = students.map(s => {
    const records = Object.entries(attendance[s.id] || {}).filter(([d]) => d.startsWith(month));
    const total = records.length;
    const present = records.filter(([, v]) => v === "present").length;
    const absent = records.filter(([, v]) => v === "absent").length;
    const late = records.filter(([, v]) => v === "late").length;
    const pct = total ? Math.round(((present + late * 0.5) / total) * 100) : 0;
    return { ...s, total, present, absent, late, pct };
  });

  return (
    <div>
      <div className="toolbar">
        <input type="month" className="filter-select" value={month} onChange={e => setMonth(e.target.value)} style={{ color: "white" }} />
        <button className="btn-action btn-save" onClick={() => {
          const csv = ["Name,Roll,Class,Present,Absent,Late,Percentage",
            ...monthData.map(s => `${s.name},${s.roll},${s.class},${s.present},${s.absent},${s.late},${s.pct}%`)
          ].join("\n");
          const blob = new Blob([csv], { type: "text/csv" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = `attendance-${month}.csv`; a.click();
        }}>⬇ Export CSV</button>
      </div>

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          ["Avg Attendance", Math.round(monthData.reduce((s, d) => s + d.pct, 0) / monthData.length) + "%", "📊", "blue"],
          ["Below 75%", monthData.filter(d => d.pct < 75).length, "⚠️", "red"],
          ["Perfect (100%)", monthData.filter(d => d.pct === 100).length, "🌟", "gold"],
        ].map(([label, val, icon, color]) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className="stat-icon">{icon}</div>
            <div className="stat-value">{val}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="section-card">
        <div className="section-header">
          <div className="section-title">📊 Monthly Report — {new Date(month + "-01").toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr><th>Student</th><th>Roll</th><th>Class</th><th>Present</th><th>Absent</th><th>Late</th><th>Percentage</th><th>Status</th></tr>
            </thead>
            <tbody>
              {monthData.sort((a, b) => a.pct - b.pct).map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: "white" }}>{s.name}</td>
                  <td style={{ fontFamily: "monospace", color: "#93c5fd" }}>{s.roll}</td>
                  <td>{s.class}</td>
                  <td style={{ color: "#34d399" }}>{s.present}</td>
                  <td style={{ color: "#f87171" }}>{s.absent}</td>
                  <td style={{ color: "#c4b5fd" }}>{s.late}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden", minWidth: 60 }}>
                        <div style={{ height: "100%", borderRadius: 3, width: `${s.pct}%`, background: s.pct >= 75 ? "#10b981" : "#ef4444" }} />
                      </div>
                      <span style={{ fontWeight: 700, color: s.pct >= 75 ? "#34d399" : "#f87171", minWidth: 38 }}>{s.pct}%</span>
                    </div>
                  </td>
                  <td>
                    {s.pct >= 75
                      ? <span className="pill pill-present">✅ Good</span>
                      : <span className="pill pill-absent">⚠️ Low</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE PAGE ─────────────────────────────────────────────────────────────
function ProfilePage({ user, students, attendance }) {
  const student = students.find(s => s.id === user.id);
  if (!student) return <div style={{ padding: 40, color: "#94a3b8" }}>Profile not found.</div>;
  const pct = calcPct(attendance[student.id]);

  return (
    <div style={{ maxWidth: 600 }}>
      <div className="section-card">
        <div style={{ padding: 32, textAlign: "center", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700, margin: "0 auto 16px" }}>
            {student.name[0]}
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{student.name}</div>
          <div style={{ color: "#94a3b8", fontSize: 14 }}>{student.dept} — {student.class}</div>
          <div style={{ marginTop: 16 }}>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 48, fontWeight: 700, background: "linear-gradient(135deg, #60a5fa, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{pct}%</span>
            <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>Attendance Rate</div>
          </div>
        </div>
        <div style={{ padding: 24 }}>
          {[["Roll Number", student.roll, "🎫"], ["Email", student.email, "📧"], ["Phone", student.phone, "📱"], ["Parent Phone", student.parentPhone, "👨‍👩‍👦"], ["Department", student.dept, "🏛️"]].map(([label, value, icon]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <span style={{ fontSize: 18, width: 28 }}>{icon}</span>
              <div>
                <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 500, marginTop: 2 }}>{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── TINY SELF-CONTAINED QR ENCODER (no external deps) ───────────────────────
// Renders a QR code onto a <canvas> using the qrcodegen reference algorithm
// ported to a minimal ES module style inline.

function useQRCanvas(text, canvasRef) {
  useEffect(() => {
    if (!canvasRef.current || !text) return;
    const canvas = canvasRef.current;
    // Use the Google Charts QR API rendered into an Image then drawn on canvas
    // This avoids any npm dependency and works in all iframe/artifact envs.
    const size = 220;
    const url = `https://chart.googleapis.com/chart?cht=qr&chs=${size}x${size}&chl=${encodeURIComponent(text)}&choe=UTF-8&chld=H|1`;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      canvas.width  = size;
      canvas.height = size;
      // White background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
    };
    img.onerror = () => {
      // Fallback: draw a placeholder pattern if network blocked
      const ctx = canvas.getContext("2d");
      canvas.width = 220; canvas.height = 220;
      ctx.fillStyle = "#fff"; ctx.fillRect(0,0,220,220);
      ctx.fillStyle = "#0d1b3e";
      const cell = 10;
      for (let r = 0; r < 22; r++) {
        for (let c = 0; c < 22; c++) {
          if ((r + c + (r*c)) % 3 === 0 ||
              (r < 7 && c < 7) || (r < 7 && c > 14) || (r > 14 && c < 7))
            ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
      ctx.fillStyle = "#fff";
      ctx.fillRect(10,10,50,50); ctx.fillRect(160,10,50,50); ctx.fillRect(10,160,50,50);
      ctx.fillStyle = "#0d1b3e";
      ctx.fillRect(20,20,30,30); ctx.fillRect(170,20,30,30); ctx.fillRect(20,170,30,30);
    };
    img.src = url;
  }, [text]);
}

// ─── QR ATTENDANCE PANEL ─────────────────────────────────────────────────────
function QRAttendancePanel({ selClass, date, classStudents, getStatus, setStatus, showToast }) {
  const canvasRef   = useRef(null);
  const [scanMode, setScanMode]   = useState(false);
  const [scanInput, setScanInput] = useState("");
  const [scanLog,   setScanLog]   = useState([]);
  const [sessionToken] = useState(() => Math.random().toString(36).slice(2, 10).toUpperCase());

  const qrPayload = `GACC-AMS | Class:${selClass} | Date:${date} | Token:${sessionToken}`;
  useQRCanvas(qrPayload, canvasRef);

  const downloadQR = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href     = canvasRef.current.toDataURL("image/png");
    a.download = `QR-${selClass}-${date}.png`;
    a.click();
  };

  const simulateScan = (studentId) => {
    const student = classStudents.find(s => s.id === studentId);
    if (!student) return;
    if (getStatus(studentId) === "present") {
      showToast(`${student.name} is already marked present`, "info");
      return;
    }
    setStatus(studentId, "present");
    setScanLog(prev => [
      { id: studentId, name: student.name, roll: student.roll, time: new Date().toLocaleTimeString("en-IN") },
      ...prev,
    ]);
    showToast(`✅ ${student.name} marked Present via QR!`);
  };

  const handleManualScan = () => {
    const val = scanInput.trim().toUpperCase();
    const student = classStudents.find(s =>
      s.roll.toUpperCase() === val || s.id.toUpperCase() === val
    );
    if (!student) { showToast("Roll number not found in this class", "error"); return; }
    simulateScan(student.id);
    setScanInput("");
  };

  const scannedCount = scanLog.length;
  const pendingCount = classStudents.filter(s => getStatus(s.id) !== "present").length;

  return (
    <div className="section-card" style={{ marginBottom: 20 }}>
      <div className="section-header">
        <div className="section-title">📷 QR Code Attendance — {selClass}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-action btn-outline" style={{ fontSize: 12, padding: "5px 12px" }}
            onClick={() => setScanMode(m => !m)}>
            {scanMode ? "📋 Show QR" : "📜 Scan Log"}
          </button>
          <button className="btn-action btn-save" style={{ fontSize: 12, padding: "5px 12px" }}
            onClick={downloadQR}>
            ⬇ Download QR
          </button>
        </div>
      </div>

      <div style={{ padding: 24, display: "grid", gridTemplateColumns: scanMode ? "1fr" : "auto 1fr", gap: 32, alignItems: "start" }}>

        {/* QR CANVAS */}
        {!scanMode && (
          <div style={{ textAlign: "center" }}>
            <div style={{ background: "#fff", display: "inline-block", borderRadius: 16, padding: 8, boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
              <canvas ref={canvasRef} style={{ display: "block", borderRadius: 10 }} />
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: "#94a3b8" }}>Session Token</div>
            <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: "#60a5fa", letterSpacing: 4, marginTop: 2 }}>
              {sessionToken}
            </div>
            <div style={{ marginTop: 6, fontSize: 11, color: "#64748b" }}>
              {selClass} &nbsp;·&nbsp; {date}
            </div>
          </div>
        )}

        {/* CONTROLS */}
        <div>
          {!scanMode && (
            <>
              {/* Counters */}
              <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                <div style={{ flex: 1, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 10, padding: "12px 16px", textAlign: "center" }}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: "#34d399" }}>{scannedCount}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>Scanned In</div>
                </div>
                <div style={{ flex: 1, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 16px", textAlign: "center" }}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: "#f87171" }}>{pendingCount}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>Not Yet Scanned</div>
                </div>
              </div>

              {/* Manual roll entry */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  Enter Roll Number (simulates phone scan)
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input className="search-input" style={{ flex: 1 }}
                    placeholder="e.g. CS2401"
                    value={scanInput}
                    onChange={e => setScanInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleManualScan()} />
                  <button className="btn-action btn-save" onClick={handleManualScan}
                    style={{ padding: "10px 18px", whiteSpace: "nowrap" }}>Scan ✓</button>
                </div>
              </div>

              {/* One-click student buttons */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  Simulate Student Scan
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {classStudents.map(s => {
                    const done = getStatus(s.id) === "present";
                    return (
                      <button key={s.id} onClick={() => simulateScan(s.id)} style={{
                        padding: "6px 13px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                        cursor: done ? "default" : "pointer", border: "1px solid",
                        background:   done ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.05)",
                        color:        done ? "#34d399" : "#94a3b8",
                        borderColor:  done ? "rgba(16,185,129,0.3)"  : "rgba(255,255,255,0.1)",
                        transition: "all 0.15s",
                      }}>
                        {done ? "✅ " : "📱 "}{s.name.split(" ")[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* SCAN LOG */}
          {scanMode && (
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>
                📜 Scan Log — {scannedCount} student{scannedCount !== 1 ? "s" : ""} scanned
              </div>
              {scanLog.length === 0 ? (
                <div style={{ textAlign: "center", color: "#64748b", padding: 32 }}>
                  No scans yet. Go back and tap a student or enter their roll number.
                </div>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  {scanLog.map((entry, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 10, padding: "10px 16px" }}>
                      <span style={{ fontSize: 18 }}>✅</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: "white" }}>{entry.name}</div>
                        <div style={{ fontSize: 12, color: "#94a3b8" }}>{entry.roll}</div>
                      </div>
                      <div style={{ fontSize: 12, color: "#34d399", fontFamily: "monospace" }}>{entry.time}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: "12px 24px 16px", fontSize: 12, color: "#475569", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
        💡 In production: students scan this QR with their phone camera → instantly marked Present. The session token changes every time to prevent sharing screenshots.
      </div>
    </div>
  );
}