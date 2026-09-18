import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Clock, Coffee, FileText, CalendarDays, Bell, User, LogOut, LogIn,
  CheckCircle2, AlertTriangle, XCircle, Circle, Search, Filter,
  Users, Activity, ChevronRight, TrendingUp, ClipboardList, Building2,
  Download, Plus, X, Paperclip
} from "lucide-react";

/* ---------------------------------------------------------------
   DESIGN TOKENS
   Ink:      #12233F  (deep navy — primary text / headers)
   Surface:  #FFFFFF
   Canvas:   #F3F5F8  (soft slate background)
   Line:     #E2E6EC
   Accent:   #0E7C7B  (deep teal — "on the clock" / primary actions)
   Amber:    #B7791F  (break / late / pending)
   Rose:     #B3261E  (absent / missing / reject)
   Muted:    #6B7688
   Display font: "Space Grotesk"  |  Body: "Inter"  |  Data: "JetBrains Mono"
----------------------------------------------------------------*/

const FONT_LINK_ID = "ops-dashboard-fonts";
function useFonts() {
  useEffect(() => {
    if (document.getElementById(FONT_LINK_ID)) return;
    const link = document.createElement("link");
    link.id = FONT_LINK_ID;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap";
    document.head.appendChild(link);
  }, []);
}

const tokens = {
  ink: "#12233F",
  surface: "#FFFFFF",
  canvas: "#F3F5F8",
  line: "#E2E6EC",
  accent: "#0E7C7B",
  accentSoft: "#E4F1F0",
  amber: "#B7791F",
  amberSoft: "#FBF0DE",
  rose: "#B3261E",
  roseSoft: "#FBE7E5",
  muted: "#6B7688",
};

function fmtClock(d) {
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}
function fmtHM(mins) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}
let idCounter = 1000;
function nextId() { idCounter += 1; return idCounter; }

/* ---------------------------------------------------------------
   STATUS PILL — the shared vocabulary for every status in the app
----------------------------------------------------------------*/
const STATUS_MAP = {
  working: { label: "Working", color: tokens.accent, bg: tokens.accentSoft, icon: Circle, pulse: true },
  break: { label: "On Break", color: tokens.amber, bg: tokens.amberSoft, icon: Coffee, pulse: true },
  leave: { label: "On Leave", color: tokens.muted, bg: "#EDEFF3", icon: CalendarDays, pulse: false },
  not_checked_in: { label: "Not Checked In", color: tokens.rose, bg: tokens.roseSoft, icon: XCircle, pulse: false },
  checked_out: { label: "Checked Out", color: tokens.muted, bg: "#EDEFF3", icon: CheckCircle2, pulse: false },
  submitted: { label: "Submitted", color: tokens.accent, bg: tokens.accentSoft, icon: CheckCircle2, pulse: false },
  pending: { label: "Pending", color: tokens.muted, bg: "#EDEFF3", icon: Circle, pulse: false },
  late: { label: "Late", color: tokens.amber, bg: tokens.amberSoft, icon: AlertTriangle, pulse: false },
  missing: { label: "Missing", color: tokens.rose, bg: tokens.roseSoft, icon: XCircle, pulse: false },
  approved: { label: "Approved", color: tokens.accent, bg: tokens.accentSoft, icon: CheckCircle2, pulse: false },
  rejected: { label: "Rejected", color: tokens.rose, bg: tokens.roseSoft, icon: XCircle, pulse: false },
};

function StatusPill({ status, small }) {
  const s = STATUS_MAP[status] || STATUS_MAP.pending;
  const Icon = s.icon;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: small ? "3px 8px" : "5px 11px",
        borderRadius: 999,
        background: s.bg,
        color: s.color,
        fontSize: small ? 11 : 12.5,
        fontWeight: 600,
        fontFamily: "Inter, sans-serif",
        letterSpacing: 0.1,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ position: "relative", display: "inline-flex", width: 7, height: 7 }}>
        {s.pulse && (
          <span
            className="pulse-ring"
            style={{ position: "absolute", inset: 0, borderRadius: "50%", background: s.color, opacity: 0.5 }}
          />
        )}
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.color }} />
      </span>
      {s.label}
    </span>
  );
}

/* ---------------------------------------------------------------
   MOCK DATA
----------------------------------------------------------------*/
const DEPARTMENTS = ["Operations", "Engineering", "Sales", "Design"];
const SELF_ID = "E-014";

const MOCK_EMPLOYEES = [
  { id: "E-014", name: "Rahul Mehta", dept: "Operations", role: "Ops Executive", status: "working", since: 204, fh: "submitted", sh: "pending", late: false,
    email: "rahul.mehta@company.com", phone: "+91 98200 11223", address: "B-42, Sector 15, Gurugram, Haryana", joined: "Mar 12, 2023", manager: "Divya Rao",
    basic: 42000, allowances: 9000, deductions: 2100 },
  { id: "E-021", name: "Priya Nair", dept: "Engineering", role: "Frontend Dev", status: "break", since: 12, fh: "submitted", sh: "pending", late: false,
    email: "priya.nair@company.com", phone: "+91 90040 55667", address: "14/B Koramangala 5th Block, Bengaluru, Karnataka", joined: "Jul 4, 2022", manager: "Ravi Shastri",
    basic: 68000, allowances: 14000, deductions: 3400 },
  { id: "E-009", name: "Aman Gupta", dept: "Operations", role: "Ops Executive", status: "working", since: 178, fh: "missing", sh: "pending", late: true,
    email: "aman.gupta@company.com", phone: "+91 88991 22334", address: "22, Model Town, Ambala, Haryana", joined: "Jan 9, 2024", manager: "Divya Rao",
    basic: 38000, allowances: 7000, deductions: 1900 },
  { id: "E-031", name: "Sana Iqbal", dept: "Sales", role: "Sales Associate", status: "leave", since: 0, fh: "pending", sh: "pending", late: false,
    email: "sana.iqbal@company.com", phone: "+91 99887 44556", address: "7 Park View Apartments, Andheri West, Mumbai", joined: "Sep 21, 2023", manager: "Neha Kulkarni",
    basic: 40000, allowances: 8000, deductions: 2000 },
  { id: "E-006", name: "Karan Verma", dept: "Design", role: "Product Designer", status: "not_checked_in", since: 0, fh: "missing", sh: "missing", late: false,
    email: "karan.verma@company.com", phone: "+91 97120 88990", address: "18, Civil Lines, Ambala Cantt, Haryana", joined: "Feb 2, 2022", manager: "Ravi Shastri",
    basic: 55000, allowances: 11000, deductions: 2700 },
  { id: "E-018", name: "Divya Rao", dept: "Operations", role: "Ops Lead", status: "checked_out", since: 0, fh: "submitted", sh: "submitted", late: false,
    email: "divya.rao@company.com", phone: "+91 96501 33221", address: "9 Lake Terrace, Whitefield, Bengaluru", joined: "Nov 18, 2021", manager: "—",
    basic: 82000, allowances: 16000, deductions: 4100 },
  { id: "E-027", name: "Farhan Sheikh", dept: "Engineering", role: "Backend Dev", status: "working", since: 96, fh: "submitted", sh: "pending", late: false,
    email: "farhan.sheikh@company.com", phone: "+91 91234 66778", address: "45 Green Avenue, Hinjewadi, Pune", joined: "May 30, 2023", manager: "Ravi Shastri",
    basic: 64000, allowances: 12500, deductions: 3200 },
  { id: "E-012", name: "Neha Kulkarni", dept: "Sales", role: "Sales Lead", status: "working", since: 231, fh: "submitted", sh: "late", late: false,
    email: "neha.kulkarni@company.com", phone: "+91 90210 99887", address: "3 MG Road Residency, Pune, Maharashtra", joined: "Aug 14, 2020", manager: "—",
    basic: 76000, allowances: 15000, deductions: 3800 },
];

/* Per-employee report content, keyed by employee id — this is what
   the employee actually writes, and what Admin reads back. */
const INITIAL_REPORTS = {
  "E-014": {
    first: { tasksWorkedOn: "Vendor invoice reconciliation for August; coordinated with finance on 3 pending POs.", tasksCompleted: "Closed PO #4468 and #4469; updated vendor tracker sheet.", tasksPending: "PO #4471 awaiting finance sign-off.", blockers: "Finance sign-off delayed on PO #4471.", notes: "Will follow up with finance again post-lunch." },
    second: { tasksWorkedOn: "", tasksCompleted: "", tasksPending: "", blockers: "", notes: "" },
  },
  "E-009": {
    first: { tasksWorkedOn: "", tasksCompleted: "", tasksPending: "", blockers: "", notes: "" },
    second: { tasksWorkedOn: "", tasksCompleted: "", tasksPending: "", blockers: "", notes: "" },
  },
  "E-021": {
    first: { tasksWorkedOn: "Built the leave-approval UI; paired with backend on API contract.", tasksCompleted: "Leave approval form + validation shipped to staging.", tasksPending: "Loading/error states for the approval queue.", blockers: "None.", notes: "" },
    second: { tasksWorkedOn: "", tasksCompleted: "", tasksPending: "", blockers: "", notes: "" },
  },
  "E-018": {
    first: { tasksWorkedOn: "Reviewed team's morning reports; resolved a vendor escalation.", tasksCompleted: "Vendor escalation closed; team stand-up completed.", tasksPending: "Weekly ops summary for management.", blockers: "None.", notes: "" },
    second: { tasksWorkedOn: "Prepared weekly ops summary; reviewed Aman's pending PO issue.", tasksCompleted: "Weekly ops summary sent to management.", tasksPending: "None.", blockers: "None.", notes: "Smooth day overall." },
  },
  "E-027": {
    first: { tasksWorkedOn: "Fixed pagination bug on the employee directory API.", tasksCompleted: "Pagination bug fixed and deployed.", tasksPending: "Add index on daily_reports table for faster queries.", blockers: "None.", notes: "" },
    second: { tasksWorkedOn: "", tasksCompleted: "", tasksPending: "", blockers: "", notes: "" },
  },
  "E-012": {
    first: { tasksWorkedOn: "Client calls for Q3 renewal pipeline.", tasksCompleted: "2 renewals confirmed verbally, contracts to follow.", tasksPending: "Send contracts to legal for review.", blockers: "None.", notes: "" },
    second: { tasksWorkedOn: "Sent contracts to legal; updated CRM pipeline stages.", tasksCompleted: "CRM updated for all 6 active deals.", tasksPending: "Awaiting legal turnaround.", blockers: "Legal review queue is backed up.", notes: "Submitted a little late — stuck in a client call till 7:10." },
  },
};
function emptyHalf() { return { tasksWorkedOn: "", tasksCompleted: "", tasksPending: "", blockers: "", notes: "" }; }

const PAST_REPORTS = [
  { date: "Aug 13", fh: "submitted", sh: "submitted" },
  { date: "Aug 12", fh: "submitted", sh: "late" },
  { date: "Aug 11", fh: "submitted", sh: "submitted" },
  { date: "Aug 08", fh: "missing", sh: "submitted" },
  { date: "Aug 07", fh: "submitted", sh: "submitted" },
];

const WORK_HISTORY = [
  { time: "09:18", type: "check_in", label: "Checked in" },
  { time: "11:02", type: "break", label: "Started break" },
  { time: "11:17", type: "resume", label: "Resumed work — 15m break" },
  { time: "13:41", type: "report", label: "Submitted First Half report" },
  { time: "18:40", type: "report", label: "Submitted Second Half report" },
  { time: "18:46", type: "check_out", label: "Checked out — 9h 12m worked" },
];

const INITIAL_LEAVE_REQUESTS = [
  { id: nextId(), employeeId: "E-031", name: "Sana Iqbal", type: "Casual", dates: "Aug 18 – Aug 19", duration: "Full Day", reason: "Family function", status: "pending" },
  { id: nextId(), employeeId: "E-027", name: "Farhan Sheikh", type: "Sick", dates: "Aug 21", duration: "First Half", reason: "Doctor appointment", status: "pending" },
];

const INITIAL_NOTIFICATIONS = [
  { id: nextId(), audience: "employee", icon: "alert", color: tokens.amber, text: "Second Half report due in 40 minutes", read: false, time: "6:20 PM" },
  { id: nextId(), audience: "employee", icon: "check", color: tokens.accent, text: "Your leave for Aug 21 was approved", read: false, time: "9:02 AM" },
  { id: nextId(), audience: "employee", icon: "bell", color: tokens.muted, text: "Admin posted a company announcement", read: true, time: "Yesterday" },
  { id: nextId(), audience: "admin", icon: "alert", color: tokens.rose, text: "Aman Gupta is late and First Half report is missing", read: false, time: "10:05 AM" },
  { id: nextId(), audience: "admin", icon: "leave", color: tokens.muted, text: "Sana Iqbal applied for leave (Aug 18 – Aug 19)", read: false, time: "8:40 AM" },
  { id: nextId(), audience: "admin", icon: "leave", color: tokens.muted, text: "Farhan Sheikh applied for leave (Aug 21)", read: false, time: "Yesterday" },
];
function notifIcon(key) {
  return { alert: AlertTriangle, check: CheckCircle2, bell: Bell, leave: CalendarDays }[key] || Bell;
}

const LEAVE_TYPES = ["Casual", "Sick", "Earned", "Unpaid"];

/* ---------------------------------------------------------------
   SHARED SHELL
----------------------------------------------------------------*/
function Sidebar({ role, active, setActive, employeeNav, adminNav }) {
  const items = role === "employee" ? employeeNav : adminNav;
  return (
    <aside
      style={{
        width: 236,
        flexShrink: 0,
        background: tokens.ink,
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        padding: "22px 14px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 10px 26px" }}>
        <div
          style={{
            width: 30, height: 30, borderRadius: 8, background: tokens.accent,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}
        >
          <Activity size={16} color="#fff" strokeWidth={2.4} />
        </div>
        <div>
          <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 14.5, lineHeight: 1.1 }}>
            Basecamp
          </div>
          <div style={{ fontSize: 10.5, color: "#8C97AC", letterSpacing: 0.4, textTransform: "uppercase" }}>
            Ops Console
          </div>
        </div>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {items.map((it) => {
          const isActive = active === it.key;
          const Icon = it.icon;
          return (
            <button
              key={it.key}
              onClick={() => setActive(it.key)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 11px", borderRadius: 8, border: "none",
                background: isActive ? "rgba(255,255,255,0.08)" : "transparent",
                color: isActive ? "#fff" : "#A6B0C3",
                fontFamily: "Inter, sans-serif", fontSize: 13.5, fontWeight: 500,
                cursor: "pointer", textAlign: "left",
              }}
            >
              <Icon size={16} strokeWidth={2} />
              {it.label}
              {it.badge ? (
                <span
                  style={{
                    marginLeft: "auto", background: tokens.rose, color: "#fff",
                    fontSize: 10.5, fontWeight: 700, borderRadius: 999, padding: "1px 6px",
                  }}
                >
                  {it.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div style={{ marginTop: "auto", padding: "14px 10px 0", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ fontSize: 11.5, color: "#7C879C", fontFamily: "Inter, sans-serif" }}>
          Signed in as
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
          {role === "employee" ? "Rahul Mehta" : "Admin — Divya Rao"}
        </div>
      </div>
    </aside>
  );
}

function NotificationBell({ notifications, role, onMarkRead, onMarkAllRead }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const mine = notifications.filter((n) => n.audience === role);
  const unread = mine.filter((n) => !n.read).length;

  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: 34, height: 34, borderRadius: 9, border: `1px solid ${tokens.line}`,
          background: tokens.surface, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", position: "relative",
        }}
      >
        <Bell size={16} color={tokens.ink} />
        {unread > 0 && (
          <span style={{ position: "absolute", top: 5, right: 5, width: 7, height: 7, borderRadius: "50%", background: tokens.rose }} />
        )}
      </button>
      {open && (
        <div
          style={{
            position: "absolute", right: 0, top: 42, width: 320, background: tokens.surface,
            border: `1px solid ${tokens.line}`, borderRadius: 12, boxShadow: "0 12px 28px rgba(18,35,63,0.16)",
            zIndex: 50, overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderBottom: `1px solid ${tokens.line}` }}>
            <div style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 13, color: tokens.ink }}>Notifications</div>
            {unread > 0 && (
              <button onClick={onMarkAllRead} style={{ border: "none", background: "none", color: tokens.accent, fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>
                Mark all read
              </button>
            )}
          </div>
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {mine.length === 0 && (
              <div style={{ padding: 16, fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>Nothing here yet.</div>
            )}
            {mine.map((n) => {
              const Icon = notifIcon(n.icon);
              return (
                <button
                  key={n.id}
                  onClick={() => onMarkRead(n.id)}
                  style={{
                    display: "flex", gap: 10, width: "100%", textAlign: "left", padding: "11px 14px",
                    border: "none", borderBottom: `1px solid ${tokens.line}`, cursor: "pointer",
                    background: n.read ? tokens.surface : tokens.accentSoft,
                  }}
                >
                  <Icon size={14} color={n.color} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontFamily: "Inter, sans-serif", color: tokens.ink, lineHeight: 1.4, fontWeight: n.read ? 400 : 600 }}>{n.text}</div>
                    <div style={{ fontSize: 11, color: tokens.muted, fontFamily: "JetBrains Mono, monospace", marginTop: 3 }}>{n.time}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function TopBar({ role, setRole, title, notifications, onMarkRead, onMarkAllRead }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "18px 28px", borderBottom: `1px solid ${tokens.line}`, background: tokens.surface,
      }}
    >
      <div>
        <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 21, color: tokens.ink, margin: 0 }}>
          {title}
        </h1>
        <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 12, color: tokens.muted, marginTop: 3 }}>
          {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · {fmtClock(now)}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            display: "flex", background: tokens.canvas, borderRadius: 9, padding: 3,
            border: `1px solid ${tokens.line}`,
          }}
        >
          {["employee", "admin"].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              style={{
                border: "none", cursor: "pointer", padding: "6px 13px", borderRadius: 7,
                fontFamily: "Inter, sans-serif", fontSize: 12.5, fontWeight: 600,
                background: role === r ? tokens.surface : "transparent",
                color: role === r ? tokens.ink : tokens.muted,
                boxShadow: role === r ? "0 1px 2px rgba(18,35,63,0.12)" : "none",
                textTransform: "capitalize",
              }}
            >
              {r} view
            </button>
          ))}
        </div>
        <NotificationBell notifications={notifications} role={role} onMarkRead={onMarkRead} onMarkAllRead={onMarkAllRead} />
      </div>
    </div>
  );
}

function Card({ children, style, padding = 18 }) {
  return (
    <div
      style={{
        background: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 12,
        padding, ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, color: tokens.muted, letterSpacing: 0.4, textTransform: "uppercase" }}>
        {children}
      </div>
      {right}
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        border: "none", cursor: disabled ? "default" : "pointer", borderRadius: 9,
        background: disabled ? tokens.canvas : tokens.ink, color: disabled ? tokens.muted : "#fff",
        fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 13, padding: "9px 16px",
        display: "flex", alignItems: "center", gap: 7, ...style,
      }}
    >
      {children}
    </button>
  );
}
function GhostButton({ children, onClick, color, style }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: `1px solid ${tokens.line}`, background: "#fff", cursor: "pointer", borderRadius: 9,
        color: color || tokens.ink, fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 12.5,
        padding: "8px 14px", display: "flex", alignItems: "center", gap: 6, ...style,
      }}
    >
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------
   EMPLOYEE VIEW
----------------------------------------------------------------*/
function ReportForm({ half, value, onChange, onSubmit, onCancel }) {
  const fields = [
    ["tasksWorkedOn", "Tasks worked on"],
    ["tasksCompleted", "Tasks completed"],
    ["tasksPending", "Tasks pending"],
    ["blockers", "Problems / blockers"],
    ["notes", "Additional notes"],
  ];
  return (
    <div style={{ marginTop: 10, padding: 14, borderRadius: 10, border: `1px solid ${tokens.line}`, background: "#fff" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {fields.map(([key, label]) => (
          <div key={key}>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase", letterSpacing: 0.3 }}>
              {label}
            </label>
            <textarea
              value={value[key]}
              onChange={(e) => onChange({ ...value, [key]: e.target.value })}
              rows={key === "tasksWorkedOn" || key === "tasksCompleted" ? 2 : 1}
              placeholder={`What did you ${label.toLowerCase()}?`}
              style={{
                width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`,
                fontFamily: "Inter, sans-serif", fontSize: 12.5, color: tokens.ink, resize: "vertical", outline: "none",
              }}
            />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "flex-end" }}>
        <GhostButton onClick={onCancel}>Save Draft</GhostButton>
        <PrimaryButton onClick={onSubmit}>Submit {half}</PrimaryButton>
      </div>
    </div>
  );
}

function EmployeeHome({ reports, setReports, onSubmitReport, goToLeave, leaveBalance, notifications }) {
  const [status, setStatus] = useState("working");
  const [checkInAt] = useState(new Date(Date.now() - 3 * 3600e3 - 24 * 60e3));
  const [elapsedBreak, setElapsedBreak] = useState(0);
  const [elapsedWork, setElapsedWork] = useState(0);
  const [openForm, setOpenForm] = useState(null); // "first" | "second" | null

  useEffect(() => {
    const t = setInterval(() => {
      if (status === "working") setElapsedWork((e) => e + 1);
      if (status === "break") setElapsedBreak((e) => e + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [status]);

  const workMins = Math.floor(elapsedWork / 60) + 204; // seeded so it doesn't start at zero
  const breakMins = Math.floor(elapsedBreak / 60);
  const fh = reports.first.status;
  const sh = reports.second.status;
  const employeeNotifs = notifications.filter((n) => n.audience === "employee").slice(0, 3);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 18 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Attendance card */}
        <Card>
          <SectionLabel right={<StatusPill status={status === "break" ? "break" : status} />}>
            Today's Attendance
          </SectionLabel>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 34, fontWeight: 500, color: tokens.ink }}>
                {status === "not_checked_in" ? "—" : fmtHM(workMins)}
              </div>
              <div style={{ fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif", marginTop: 2 }}>
                {status === "not_checked_in" ? "Not checked in yet today" : `Checked in at ${fmtClock(checkInAt)} · worked so far`}
              </div>
            </div>
            {status === "not_checked_in" ? (
              <PrimaryButton onClick={() => setStatus("working")}>
                <LogIn size={15} /> Check In
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={() => setStatus("checked_out")} disabled={status === "checked_out"}>
                <LogOut size={15} /> {status === "checked_out" ? "Checked Out" : "Check Out"}
              </PrimaryButton>
            )}
          </div>
        </Card>

        {/* Break card */}
        <Card>
          <SectionLabel>Break</SectionLabel>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 22, fontWeight: 500, color: tokens.ink }}>
                {status === "break" ? fmtHM(breakMins) : "15m today"}
              </div>
              <div style={{ fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif", marginTop: 2 }}>
                {status === "break" ? "Break in progress" : "1 break taken today"}
              </div>
            </div>
            <GhostButton
              onClick={() => {
                if (status === "working") { setStatus("break"); setElapsedBreak(0); }
                else if (status === "break") { setStatus("working"); }
              }}
              color={status === "break" ? tokens.amber : tokens.ink}
              style={{
                border: `1.5px solid ${status === "break" ? tokens.amber : tokens.line}`,
                background: status === "break" ? tokens.amberSoft : tokens.surface,
                opacity: status === "checked_out" || status === "not_checked_in" ? 0.5 : 1,
                pointerEvents: status === "checked_out" || status === "not_checked_in" ? "none" : "auto",
              }}
            >
              <Coffee size={15} /> {status === "break" ? "End Break" : "Start Break"}
            </GhostButton>
          </div>
        </Card>

        {/* Work history feed */}
        <Card>
          <SectionLabel>Today's Timeline</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {WORK_HISTORY.map((h, i) => (
              <div key={i} style={{ display: "flex", gap: 12, paddingBottom: i < WORK_HISTORY.length - 1 ? 14 : 0 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: tokens.accent, marginTop: 5 }} />
                  {i < WORK_HISTORY.length - 1 && <div style={{ width: 1, flex: 1, background: tokens.line, marginTop: 3 }} />}
                </div>
                <div>
                  <div style={{ fontFamily: "Inter, sans-serif", fontSize: 13.5, color: tokens.ink, fontWeight: 500 }}>{h.label}</div>
                  <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11.5, color: tokens.muted }}>{h.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Reports */}
        <Card>
          <SectionLabel>Daily Reports</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { key: "first", label: "First Half", due: "2:00 PM" },
              { key: "second", label: "Second Half", due: "7:00 PM" },
            ].map((r) => {
              const rep = reports[r.key];
              return (
                <div key={r.key} style={{ borderRadius: 10, border: `1px solid ${tokens.line}`, background: tokens.canvas, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 13.5, fontWeight: 600, color: tokens.ink }}>{r.label}</div>
                      <div style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>Due {r.due}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <StatusPill status={rep.status} small />
                      {rep.status !== "submitted" && (
                        <button
                          onClick={() => setOpenForm(openForm === r.key ? null : r.key)}
                          style={{
                            border: "none", background: tokens.ink, color: "#fff", borderRadius: 7,
                            padding: "6px 11px", fontSize: 12, fontWeight: 600, fontFamily: "Inter, sans-serif", cursor: "pointer",
                          }}
                        >
                          {openForm === r.key ? "Close" : "Write Report"}
                        </button>
                      )}
                    </div>
                  </div>
                  {openForm === r.key && rep.status !== "submitted" && (
                    <ReportForm
                      half={r.label}
                      value={rep}
                      onChange={(v) => setReports((prev) => ({ ...prev, [r.key]: { ...v, status: prev[r.key].status } }))}
                      onCancel={() => setOpenForm(null)}
                      onSubmit={() => { onSubmitReport(r.key, r.label); setOpenForm(null); }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Leave balance */}
        <Card>
          <SectionLabel right={<button onClick={goToLeave} style={{ border: "none", background: "none", color: tokens.accent, fontSize: 12.5, fontWeight: 600, fontFamily: "Inter, sans-serif", cursor: "pointer" }}>Apply →</button>}>
            Leave Balance
          </SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {LEAVE_TYPES.map((t) => (
              <div key={t} style={{ border: `1px solid ${tokens.line}`, borderRadius: 10, padding: "10px 12px" }}>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 20, fontWeight: 500, color: tokens.ink }}>
                  {t === "Unpaid" ? "—" : leaveBalance[t]}
                </div>
                <div style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>{t} days left</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <SectionLabel>Notifications</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            {employeeNotifs.map((n) => {
              const Icon = notifIcon(n.icon);
              return (
                <div key={n.id} style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                  <Icon size={14} color={n.color} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div style={{ fontSize: 12.5, fontFamily: "Inter, sans-serif", color: tokens.ink, lineHeight: 1.4, fontWeight: n.read ? 400 : 600 }}>{n.text}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function EmployeeAttendancePage() {
  const rows = [
    { date: "Aug 13", in: "09:18", out: "18:46", hrs: "9h 12m", status: "present" },
    { date: "Aug 12", in: "09:41", out: "18:30", hrs: "8h 34m", status: "late" },
    { date: "Aug 11", in: "09:20", out: "13:50", hrs: "4h 12m", status: "half_day" },
    { date: "Aug 10", in: "—", out: "—", hrs: "—", status: "leave" },
    { date: "Aug 08", in: "09:12", out: "18:40", hrs: "9h 12m", status: "present" },
  ];
  const statusMap = { present: "submitted", late: "late", half_day: "break", leave: "leave" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", gap: 14 }}>
        <TileStat label="Present (Aug)" value={21} color={tokens.accent} />
        <TileStat label="Late" value={1} color={tokens.amber} />
        <TileStat label="Half-day" value={1} color={tokens.amber} />
        <TileStat label="Absent" value={0} color={tokens.rose} />
        <TileStat label="On Leave" value={2} />
      </div>
      <Card padding={0}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: tokens.canvas }}>
              {["Date", "Check-in", "Check-out", "Worked", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 11, fontWeight: 700, color: tokens.muted, textTransform: "uppercase", letterSpacing: 0.3, fontFamily: "Inter, sans-serif" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.date} style={{ borderTop: `1px solid ${tokens.line}` }}>
                <td style={{ padding: "11px 16px", fontFamily: "Inter, sans-serif", fontSize: 13, color: tokens.ink, fontWeight: 600 }}>{r.date}</td>
                <td style={{ padding: "11px 16px", fontFamily: "JetBrains Mono, monospace", fontSize: 12.5, color: tokens.ink }}>{r.in}</td>
                <td style={{ padding: "11px 16px", fontFamily: "JetBrains Mono, monospace", fontSize: 12.5, color: tokens.ink }}>{r.out}</td>
                <td style={{ padding: "11px 16px", fontFamily: "JetBrains Mono, monospace", fontSize: 12.5, color: tokens.ink }}>{r.hrs}</td>
                <td style={{ padding: "11px 16px" }}><StatusPill status={r.status === "present" ? "submitted" : r.status === "half_day" ? "break" : r.status} small /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function EmployeeReportsPage({ reports }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Card>
        <SectionLabel>Today</SectionLabel>
        {["first", "second"].map((k) => {
          const r = reports[k];
          const has = r.tasksWorkedOn || r.tasksCompleted;
          return (
            <div key={k} style={{ padding: "10px 0", borderBottom: k === "first" ? `1px solid ${tokens.line}` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 13, color: tokens.ink }}>{k === "first" ? "First Half" : "Second Half"}</span>
                <StatusPill status={r.status} small />
              </div>
              {has ? (
                <div style={{ fontSize: 12.5, color: tokens.ink, fontFamily: "Inter, sans-serif", lineHeight: 1.4 }}>{r.tasksWorkedOn || r.tasksCompleted}</div>
              ) : (
                <div style={{ fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>Nothing written yet.</div>
              )}
            </div>
          );
        })}
      </Card>
      <Card padding={0}>
        <div style={{ padding: "14px 16px 6px" }}>
          <SectionLabel>Report History</SectionLabel>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: tokens.canvas }}>
              {["Date", "First Half", "Second Half"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 11, fontWeight: 700, color: tokens.muted, textTransform: "uppercase", letterSpacing: 0.3, fontFamily: "Inter, sans-serif" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PAST_REPORTS.map((r) => (
              <tr key={r.date} style={{ borderTop: `1px solid ${tokens.line}` }}>
                <td style={{ padding: "11px 16px", fontFamily: "Inter, sans-serif", fontSize: 13, color: tokens.ink, fontWeight: 600 }}>{r.date}</td>
                <td style={{ padding: "11px 16px" }}><StatusPill status={r.fh} small /></td>
                <td style={{ padding: "11px 16px" }}><StatusPill status={r.sh} small /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function EmployeeLeavePage({ leaveRequests, leaveBalance, onApply }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "Casual", start: "", end: "", duration: "Full Day", reason: "", attachment: "" });
  const mine = leaveRequests.filter((r) => r.employeeId === SELF_ID);

  function submit() {
    if (!form.start) return;
    const dates = form.end && form.end !== form.start ? `${form.start} – ${form.end}` : form.start;
    onApply({ type: form.type, dates, duration: form.duration, reason: form.reason || "—", attachment: form.attachment });
    setForm({ type: "Casual", start: "", end: "", duration: "Full Day", reason: "", attachment: "" });
    setShowForm(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Card>
        <SectionLabel right={
          <GhostButton onClick={() => setShowForm((s) => !s)} color={tokens.accent}>
            {showForm ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Apply for Leave</>}
          </GhostButton>
        }>
          Leave Balance
        </SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
          {LEAVE_TYPES.map((t) => (
            <div key={t} style={{ border: `1px solid ${tokens.line}`, borderRadius: 10, padding: "10px 12px" }}>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 20, fontWeight: 500, color: tokens.ink }}>
                {t === "Unpaid" ? "—" : leaveBalance[t]}
              </div>
              <div style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>{t} days left</div>
            </div>
          ))}
        </div>

        {showForm && (
          <div style={{ marginTop: 16, padding: 14, borderRadius: 10, border: `1px solid ${tokens.line}`, background: tokens.canvas }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase" }}>Leave type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 12.5 }}>
                  {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase" }}>Duration</label>
                <select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 12.5 }}>
                  {["Full Day", "First Half", "Second Half"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase" }}>Start date</label>
                <input type="date" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 12.5 }} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase" }}>End date</label>
                <input type="date" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 12.5 }} />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase" }}>Reason</label>
                <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={2} style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 12.5, resize: "vertical" }} />
              </div>
              <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: 8 }}>
                <Paperclip size={14} color={tokens.muted} />
                <input placeholder="Attachment filename (optional)" value={form.attachment} onChange={(e) => setForm({ ...form, attachment: e.target.value })} style={{ flex: 1, padding: "7px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 12.5 }} />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
              <PrimaryButton onClick={submit} disabled={!form.start}>Submit Application</PrimaryButton>
            </div>
          </div>
        )}
      </Card>

      <Card padding={0}>
        <div style={{ padding: "14px 16px 6px" }}><SectionLabel>My Leave History</SectionLabel></div>
        {mine.length === 0 ? (
          <div style={{ padding: "0 16px 16px", fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>No leave applications yet.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: tokens.canvas }}>
                {["Type", "Dates", "Duration", "Status"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 11, fontWeight: 700, color: tokens.muted, textTransform: "uppercase", letterSpacing: 0.3, fontFamily: "Inter, sans-serif" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mine.map((r) => (
                <tr key={r.id} style={{ borderTop: `1px solid ${tokens.line}` }}>
                  <td style={{ padding: "11px 16px", fontFamily: "Inter, sans-serif", fontSize: 13, color: tokens.ink }}>{r.type}</td>
                  <td style={{ padding: "11px 16px", fontFamily: "Inter, sans-serif", fontSize: 13, color: tokens.ink }}>{r.dates}</td>
                  <td style={{ padding: "11px 16px", fontFamily: "Inter, sans-serif", fontSize: 13, color: tokens.ink }}>{r.duration}</td>
                  <td style={{ padding: "11px 16px" }}><StatusPill status={r.status} small /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

function ProfileCard({ employee }) {
  return (
    <Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {[
          ["Full name", employee.name],
          ["Employee ID", employee.id],
          ["Department", employee.dept],
          ["Designation", employee.role],
          ["Reporting manager", employee.manager],
          ["Joining date", employee.joined],
          ["Email", employee.email],
          ["Phone", employee.phone],
        ].map(([l, v]) => (
          <div key={l}>
            <div style={{ fontSize: 11, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase", fontWeight: 700, letterSpacing: 0.3 }}>{l}</div>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: tokens.ink, marginTop: 3 }}>{v}</div>
          </div>
        ))}
        <div style={{ gridColumn: "1 / -1" }}>
          <div style={{ fontSize: 11, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase", fontWeight: 700, letterSpacing: 0.3 }}>Address</div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: tokens.ink, marginTop: 3 }}>{employee.address}</div>
        </div>
      </div>
    </Card>
  );
}

function EmployeeProfilePage() {
  const self = MOCK_EMPLOYEES.find((e) => e.id === SELF_ID);
  const [phone, setPhone] = useState(self.phone);
  const [saved, setSaved] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <ProfileCard employee={{ ...self, phone }} />
      <Card>
        <SectionLabel>Edit Contact Info</SectionLabel>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase" }}>Phone</label>
            <input value={phone} onChange={(e) => { setPhone(e.target.value); setSaved(false); }} style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 13 }} />
          </div>
          <PrimaryButton onClick={() => setSaved(true)}>Save</PrimaryButton>
        </div>
        {saved && <div style={{ marginTop: 8, fontSize: 12, color: tokens.accent, fontFamily: "Inter, sans-serif", fontWeight: 600 }}>Saved.</div>}
        <div style={{ marginTop: 4, fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>Department, designation, and salary are managed by Admin.</div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------
   ADMIN VIEW
----------------------------------------------------------------*/
function TileStat({ label, value, color }) {
  return (
    <Card padding={16} style={{ flex: 1, minWidth: 130 }}>
      <div style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.3 }}>
        {label}
      </div>
      <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 26, fontWeight: 500, color: color || tokens.ink, marginTop: 5 }}>
        {value}
      </div>
    </Card>
  );
}

function LeaveRow({ req, onApprove, onReject }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${tokens.line}` }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: tokens.ink, fontFamily: "Inter, sans-serif" }}>{req.name}</div>
        <div style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>{req.dates} · {req.type} · {req.duration}</div>
      </div>
      {req.status === "pending" ? (
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => onReject(req.id)} style={{ border: `1px solid ${tokens.line}`, background: "#fff", borderRadius: 7, padding: "5px 10px", fontSize: 12, fontWeight: 600, color: tokens.rose, cursor: "pointer" }}>Reject</button>
          <button onClick={() => onApprove(req.id)} style={{ border: "none", background: tokens.accent, borderRadius: 7, padding: "5px 10px", fontSize: 12, fontWeight: 600, color: "#fff", cursor: "pointer" }}>Approve</button>
        </div>
      ) : (
        <StatusPill status={req.status} small />
      )}
    </div>
  );
}

function AdminOverview({ onSelectEmployee, leaveRequests, onApprove, onReject }) {
  const counts = useMemo(() => {
    const c = { working: 0, break: 0, leave: 0, not_checked_in: 0, checked_out: 0, fhMissing: 0, shMissing: 0, late: 0 };
    MOCK_EMPLOYEES.forEach((e) => {
      c[e.status] = (c[e.status] || 0) + 1;
      if (e.fh === "missing") c.fhMissing++;
      if (e.sh === "missing" || e.sh === "pending") c.shMissing++;
      if (e.late) c.late++;
    });
    return c;
  }, []);
  const pending = leaveRequests.filter((r) => r.status === "pending");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <TileStat label="Total Employees" value={MOCK_EMPLOYEES.length} />
        <TileStat label="Working Now" value={counts.working} color={tokens.accent} />
        <TileStat label="On Break" value={counts.break} color={tokens.amber} />
        <TileStat label="On Leave" value={counts.leave} />
        <TileStat label="Not Checked In" value={counts.not_checked_in} color={tokens.rose} />
        <TileStat label="Late Today" value={counts.late} color={tokens.amber} />
        <TileStat label="FH Missing" value={counts.fhMissing} color={tokens.rose} />
        <TileStat label="SH Not Submitted" value={counts.shMissing} color={tokens.rose} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <Card>
          <SectionLabel right={<span style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>Live · updates every 30s</span>}>
            Live Workforce
          </SectionLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {MOCK_EMPLOYEES.map((e) => (
              <button
                key={e.id}
                onClick={() => onSelectEmployee(e)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 8px", borderRadius: 8, border: "none", background: "transparent",
                  cursor: "pointer", textAlign: "left", borderBottom: `1px solid ${tokens.line}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 30, height: 30, borderRadius: "50%", background: tokens.canvas,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11.5, fontWeight: 700, color: tokens.ink, fontFamily: "Space Grotesk, sans-serif",
                    }}
                  >
                    {e.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: tokens.ink, fontFamily: "Inter, sans-serif" }}>{e.name}</div>
                    <div style={{ fontSize: 11, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>
                      {e.dept}
                      {e.fh === "missing" && <span style={{ color: tokens.rose, fontWeight: 600 }}> · First Half missing</span>}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {e.status === "working" && (
                    <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11.5, color: tokens.muted }}>
                      {fmtHM(e.since)}
                    </span>
                  )}
                  <StatusPill status={e.status} small />
                  <ChevronRight size={14} color={tokens.muted} />
                </div>
              </button>
            ))}
          </div>
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Card>
            <SectionLabel right={pending.length > 0 && <span style={{ fontSize: 11, color: tokens.rose, fontWeight: 700, fontFamily: "Inter, sans-serif" }}>{pending.length} pending</span>}>
              Pending Leave Requests
            </SectionLabel>
            {pending.length === 0 ? (
              <div style={{ fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>No pending requests. All caught up.</div>
            ) : (
              pending.map((l) => <LeaveRow key={l.id} req={l} onApprove={onApprove} onReject={onReject} />)
            )}
          </Card>

          <Card>
            <SectionLabel>Department Snapshot</SectionLabel>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {DEPARTMENTS.map((d) => {
                const list = MOCK_EMPLOYEES.filter((e) => e.dept === d);
                const active = list.filter((e) => e.status === "working" || e.status === "break").length;
                const pct = Math.round((active / list.length) * 100) || 0;
                return (
                  <div key={d}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontFamily: "Inter, sans-serif", marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, color: tokens.ink }}>{d}</span>
                      <span style={{ color: tokens.muted, fontFamily: "JetBrains Mono, monospace" }}>{active}/{list.length}</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: tokens.canvas, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: tokens.accent, borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function AdminDirectory({ onSelectEmployee }) {
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("All");
  const filtered = MOCK_EMPLOYEES.filter(
    (e) => (dept === "All" || e.dept === dept) && e.name.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <Card padding={0}>
      <div style={{ display: "flex", gap: 10, padding: 16, borderBottom: `1px solid ${tokens.line}` }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, border: `1px solid ${tokens.line}`, borderRadius: 9, padding: "8px 12px" }}>
          <Search size={15} color={tokens.muted} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employees..."
            style={{ border: "none", outline: "none", fontSize: 13, fontFamily: "Inter, sans-serif", width: "100%" }}
          />
        </div>
        <select
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          style={{ border: `1px solid ${tokens.line}`, borderRadius: 9, padding: "0 10px", fontSize: 13, fontFamily: "Inter, sans-serif", color: tokens.ink }}
        >
          <option>All</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      {filtered.length === 0 ? (
        <div style={{ padding: 24, textAlign: "center", fontSize: 13, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>No employees match your search.</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: tokens.canvas }}>
              {["Employee", "Department", "Status", "First Half", "Second Half", ""].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 11, fontWeight: 700, color: tokens.muted, textTransform: "uppercase", letterSpacing: 0.3, fontFamily: "Inter, sans-serif" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} style={{ borderTop: `1px solid ${tokens.line}` }}>
                <td style={{ padding: "12px 16px" }}>
                  <button onClick={() => onSelectEmployee(e)} style={{ border: "none", background: "none", cursor: "pointer", textAlign: "left", padding: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: tokens.ink, fontFamily: "Inter, sans-serif" }}>{e.name}</div>
                    <div style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>{e.id} · {e.role}</div>
                  </button>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: tokens.ink, fontFamily: "Inter, sans-serif" }}>{e.dept}</td>
                <td style={{ padding: "12px 16px" }}><StatusPill status={e.status} small /></td>
                <td style={{ padding: "12px 16px" }}><StatusPill status={e.fh} small /></td>
                <td style={{ padding: "12px 16px" }}><StatusPill status={e.sh} small /></td>
                <td style={{ padding: "12px 16px", textAlign: "right" }}>
                  <button
                    onClick={() => onSelectEmployee(e)}
                    style={{ border: `1px solid ${tokens.line}`, background: "#fff", borderRadius: 7, padding: "6px 12px", fontSize: 12, fontWeight: 600, color: tokens.ink, cursor: "pointer" }}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

function EmployeeDetail({ employee, onBack, leaveRequests, onApprove, onReject }) {
  const [tab, setTab] = useState("profile");
  const tabs = [
    { key: "profile", label: "Profile" },
    { key: "attendance", label: "Attendance" },
    { key: "breaks", label: "Breaks" },
    { key: "reports", label: "Reports" },
    { key: "leave", label: "Leave" },
    { key: "history", label: "Work History" },
  ];
  const employeeReport = INITIAL_REPORTS[employee.id] || { first: emptyHalf(), second: emptyHalf() };
  const empLeave = leaveRequests.filter((r) => r.employeeId === employee.id);
  const pendingLeave = empLeave.filter((r) => r.status === "pending");

  return (
    <div>
      <button onClick={onBack} style={{ border: "none", background: "none", color: tokens.muted, fontSize: 12.5, fontFamily: "Inter, sans-serif", cursor: "pointer", marginBottom: 12, display: "flex", alignItems: "center", gap: 4 }}>
        ← Back to directory
      </button>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: "50%", background: tokens.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, color: tokens.accent, fontSize: 15 }}>
            {employee.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 17, color: tokens.ink }}>{employee.name}</div>
            <div style={{ fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>{employee.id} · {employee.role} · {employee.dept}</div>
          </div>
          <StatusPill status={employee.status} />
        </div>
      </Card>

      <div style={{ display: "flex", gap: 4, marginBottom: 16, borderBottom: `1px solid ${tokens.line}`, flexWrap: "wrap" }}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              border: "none", background: "none", cursor: "pointer", padding: "9px 4px", marginRight: 18,
              fontFamily: "Inter, sans-serif", fontSize: 13, fontWeight: 600,
              color: tab === t.key ? tokens.ink : tokens.muted,
              borderBottom: tab === t.key ? `2px solid ${tokens.accent}` : "2px solid transparent",
            }}
          >
            {t.label}
            {t.key === "leave" && pendingLeave.length > 0 && (
              <span style={{ marginLeft: 6, background: tokens.rose, color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 999, padding: "1px 6px" }}>{pendingLeave.length}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "profile" && <ProfileCard employee={employee} />}

      {tab === "attendance" && (
        <Card>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 16 }}>
            {[["Check-in", "09:18"], ["Check-out", "18:46"], ["Worked", "9h 12m"], ["Late", employee.late ? "Yes" : "No"]].map(([l, v]) => (
              <div key={l}>
                <div style={{ fontSize: 11, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase", fontWeight: 700 }}>{l}</div>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 17, color: tokens.ink, marginTop: 3 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>Monthly history: 21 present · 1 late · 1 half-day · 0 absent</div>
        </Card>
      )}

      {tab === "breaks" && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 13 }}>
            <span>11:02 → 11:17</span><span style={{ color: tokens.muted, fontFamily: "JetBrains Mono, monospace" }}>15m</span>
          </div>
          <div style={{ fontSize: 12, color: tokens.muted, fontFamily: "Inter, sans-serif", marginTop: 10 }}>1 break today · 15m total</div>
        </Card>
      )}

      {tab === "reports" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { half: "First Half", status: employee.fh, data: employeeReport.first, submittedAt: "1:41 PM" },
            { half: "Second Half", status: employee.sh, data: employeeReport.second, submittedAt: "7:10 PM" },
          ].map((r) => (
            <Card key={r.half}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ fontWeight: 700, fontFamily: "Inter, sans-serif", fontSize: 13.5, color: tokens.ink }}>{r.half}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {(r.status === "submitted" || r.status === "late") && (
                    <span style={{ fontSize: 11.5, color: tokens.muted, fontFamily: "JetBrains Mono, monospace" }}>submitted {r.submittedAt}</span>
                  )}
                  <StatusPill status={r.status} small />
                </div>
              </div>
              {r.status === "submitted" || r.status === "late" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    ["Tasks worked on", r.data.tasksWorkedOn],
                    ["Tasks completed", r.data.tasksCompleted],
                    ["Tasks pending", r.data.tasksPending],
                    ["Problems / blockers", r.data.blockers],
                    ["Additional notes", r.data.notes],
                  ].filter(([, v]) => v).map(([l, v]) => (
                    <div key={l}>
                      <div style={{ fontSize: 11, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase", fontWeight: 700, letterSpacing: 0.3 }}>{l}</div>
                      <div style={{ fontSize: 13, color: tokens.ink, fontFamily: "Inter, sans-serif", marginTop: 2, lineHeight: 1.45 }}>{v}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12.5, color: tokens.rose, fontFamily: "Inter, sans-serif" }}>Not submitted yet.</div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "leave" && (
        <Card padding={0}>
          <div style={{ padding: "14px 16px 6px" }}><SectionLabel>Leave Requests</SectionLabel></div>
          {empLeave.length === 0 ? (
            <div style={{ padding: "0 16px 16px", fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>No leave requests from this employee.</div>
          ) : (
            <div style={{ padding: "0 16px 8px" }}>
              {empLeave.map((r) => <LeaveRow key={r.id} req={r} onApprove={onApprove} onReject={onReject} />)}
            </div>
          )}
        </Card>
      )}

      {tab === "history" && (
        <Card>
          {WORK_HISTORY.map((h, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: i < WORK_HISTORY.length - 1 ? `1px solid ${tokens.line}` : "none" }}>
              <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 12, color: tokens.muted, width: 50 }}>{h.time}</span>
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: tokens.ink }}>{h.label}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

function AdminMissingReports({ onSelectEmployee }) {
  const rows = MOCK_EMPLOYEES.filter((e) => e.fh === "missing" || e.sh === "missing");
  return (
    <Card padding={0}>
      <div style={{ padding: "14px 16px 6px" }}><SectionLabel>Employees Missing Reports Today</SectionLabel></div>
      {rows.length === 0 ? (
        <div style={{ padding: "0 16px 16px", fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>Everyone is caught up today.</div>
      ) : (
        <div style={{ padding: "0 16px 8px" }}>
          {rows.map((e) => (
            <button key={e.id} onClick={() => onSelectEmployee(e)} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${tokens.line}`, border: "none", background: "none", cursor: "pointer", textAlign: "left" }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, fontFamily: "Inter, sans-serif", color: tokens.ink }}>{e.name} <span style={{ color: tokens.muted, fontWeight: 400 }}>· {e.dept}</span></div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <StatusPill status={e.fh} small />
                <StatusPill status={e.sh} small />
                <ChevronRight size={14} color={tokens.muted} />
              </div>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}

function downloadCSV(filename, rows) {
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function AdminPayroll() {
  const [generated, setGenerated] = useState({});
  const [openPayslip, setOpenPayslip] = useState(null);

  function netPay(e) {
    return e.basic + e.allowances - e.deductions;
  }
  function generateOne(id) {
    setGenerated((g) => ({ ...g, [id]: true }));
    setOpenPayslip(id);
  }
  function runAll() {
    const all = {};
    MOCK_EMPLOYEES.forEach((e) => (all[e.id] = true));
    setGenerated(all);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: tokens.muted }}>Payroll period: <b style={{ color: tokens.ink }}>August 2026</b></div>
        <PrimaryButton onClick={runAll}>Run Monthly Payroll</PrimaryButton>
      </div>

      <Card padding={0}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: tokens.canvas }}>
              {["Employee", "Basic", "Allowances", "Deductions", "Net Pay", ""].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 11, fontWeight: 700, color: tokens.muted, textTransform: "uppercase", letterSpacing: 0.3, fontFamily: "Inter, sans-serif" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_EMPLOYEES.map((e) => (
              <React.Fragment key={e.id}>
                <tr style={{ borderTop: `1px solid ${tokens.line}` }}>
                  <td style={{ padding: "12px 16px", fontFamily: "Inter, sans-serif", fontSize: 13.5, fontWeight: 600, color: tokens.ink }}>{e.name}</td>
                  <td style={{ padding: "12px 16px", fontFamily: "JetBrains Mono, monospace", fontSize: 12.5, color: tokens.ink }}>₹{e.basic.toLocaleString()}</td>
                  <td style={{ padding: "12px 16px", fontFamily: "JetBrains Mono, monospace", fontSize: 12.5, color: tokens.accent }}>+₹{e.allowances.toLocaleString()}</td>
                  <td style={{ padding: "12px 16px", fontFamily: "JetBrains Mono, monospace", fontSize: 12.5, color: tokens.rose }}>-₹{e.deductions.toLocaleString()}</td>
                  <td style={{ padding: "12px 16px", fontFamily: "JetBrains Mono, monospace", fontSize: 13, fontWeight: 700, color: tokens.ink }}>₹{netPay(e).toLocaleString()}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>
                    {generated[e.id] ? (
                      <GhostButton onClick={() => setOpenPayslip(openPayslip === e.id ? null : e.id)} color={tokens.accent}>
                        {openPayslip === e.id ? "Hide Payslip" : "View Payslip"}
                      </GhostButton>
                    ) : (
                      <GhostButton onClick={() => generateOne(e.id)}>Generate Payslip</GhostButton>
                    )}
                  </td>
                </tr>
                {openPayslip === e.id && generated[e.id] && (
                  <tr>
                    <td colSpan={6} style={{ padding: "0 16px 16px", background: tokens.canvas }}>
                      <div style={{ border: `1px solid ${tokens.line}`, borderRadius: 10, padding: 14, background: "#fff", marginTop: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                          <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 14, color: tokens.ink }}>Payslip — August 2026</div>
                          <GhostButton onClick={() => downloadCSV(`${e.id}-payslip-aug-2026.csv`, [
                            ["Employee", e.name], ["ID", e.id], ["Basic", e.basic], ["Allowances", e.allowances], ["Deductions", e.deductions], ["Net Pay", netPay(e)],
                          ])}>
                            <Download size={13} /> Download
                          </GhostButton>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, fontFamily: "Inter, sans-serif", fontSize: 12.5 }}>
                          <div><div style={{ color: tokens.muted, fontSize: 11 }}>Basic</div><div style={{ fontWeight: 600, color: tokens.ink }}>₹{e.basic.toLocaleString()}</div></div>
                          <div><div style={{ color: tokens.muted, fontSize: 11 }}>Allowances</div><div style={{ fontWeight: 600, color: tokens.accent }}>+₹{e.allowances.toLocaleString()}</div></div>
                          <div><div style={{ color: tokens.muted, fontSize: 11 }}>Deductions</div><div style={{ fontWeight: 600, color: tokens.rose }}>-₹{e.deductions.toLocaleString()}</div></div>
                          <div><div style={{ color: tokens.muted, fontSize: 11 }}>Net Pay</div><div style={{ fontWeight: 700, color: tokens.ink }}>₹{netPay(e).toLocaleString()}</div></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

const REPORT_TYPES = ["Attendance Summary", "Work-Hours Report", "Leave Report", "Report Compliance"];

function AdminAnalytics({ leaveRequests }) {
  const [type, setType] = useState(REPORT_TYPES[0]);
  const [result, setResult] = useState(null);

  function generate() {
    if (type === "Attendance Summary") {
      const rows = MOCK_EMPLOYEES.map((e) => [e.name, e.dept, e.status, e.late ? "Yes" : "No"]);
      setResult({ headers: ["Employee", "Department", "Status", "Late"], rows });
    } else if (type === "Work-Hours Report") {
      const rows = MOCK_EMPLOYEES.map((e) => [e.name, e.dept, e.status === "working" ? fmtHM(e.since) : "—"]);
      setResult({ headers: ["Employee", "Department", "Hours Today"], rows });
    } else if (type === "Leave Report") {
      const rows = leaveRequests.map((r) => [r.name, r.type, r.dates, r.duration, r.status]);
      setResult({ headers: ["Employee", "Type", "Dates", "Duration", "Status"], rows });
    } else {
      const rows = MOCK_EMPLOYEES.map((e) => [e.name, e.dept, e.fh, e.sh]);
      setResult({ headers: ["Employee", "Department", "First Half", "Second Half"], rows });
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Card>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: tokens.muted, fontFamily: "Inter, sans-serif", textTransform: "uppercase" }}>Report type</label>
            <select value={type} onChange={(e) => { setType(e.target.value); setResult(null); }} style={{ display: "block", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${tokens.line}`, fontFamily: "Inter, sans-serif", fontSize: 13, minWidth: 220 }}>
              {REPORT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <PrimaryButton onClick={generate}><Filter size={14} /> Generate</PrimaryButton>
          {result && (
            <GhostButton onClick={() => downloadCSV(`${type.toLowerCase().replace(/\s+/g, "-")}.csv`, [result.headers, ...result.rows])}>
              <Download size={14} /> Export CSV
            </GhostButton>
          )}
        </div>
      </Card>

      {result && (
        <Card padding={0}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: tokens.canvas }}>
                {result.headers.map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 11, fontWeight: 700, color: tokens.muted, textTransform: "uppercase", letterSpacing: 0.3, fontFamily: "Inter, sans-serif" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.length === 0 ? (
                <tr><td colSpan={result.headers.length} style={{ padding: 16, fontSize: 12.5, color: tokens.muted, fontFamily: "Inter, sans-serif" }}>No data for this report yet.</td></tr>
              ) : result.rows.map((row, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${tokens.line}` }}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ padding: "11px 16px", fontFamily: j === 0 ? "Inter, sans-serif" : "JetBrains Mono, monospace", fontSize: 12.5, color: tokens.ink, fontWeight: j === 0 ? 600 : 400 }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------
   ROOT
----------------------------------------------------------------*/
export default function OpsDashboard() {
  useFonts();
  const [role, setRole] = useState("employee");
  const [adminPage, setAdminPage] = useState("overview");
  const [employeeTab, setEmployeeTab] = useState("home");
  const [selected, setSelected] = useState(null);

  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [leaveRequests, setLeaveRequests] = useState(INITIAL_LEAVE_REQUESTS);
  const [leaveBalance, setLeaveBalance] = useState({ Casual: 6, Sick: 4, Earned: 9 });
  const [reports, setReports] = useState({
    first: { ...INITIAL_REPORTS["E-014"].first, status: "submitted" },
    second: { ...INITIAL_REPORTS["E-014"].second, status: "pending" },
  });

  function addNotification(audience, icon, color, text) {
    setNotifications((prev) => [{ id: nextId(), audience, icon, color, text, read: false, time: "Just now" }, ...prev]);
  }
  function markRead(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }
  function markAllRead(aud) {
    setNotifications((prev) => prev.map((n) => (n.audience === role ? { ...n, read: true } : n)));
  }

  function handleSubmitReport(halfKey, halfLabel) {
    setReports((prev) => ({ ...prev, [halfKey]: { ...prev[halfKey], status: "submitted" } }));
    addNotification("admin", "check", tokens.accent, `Rahul Mehta submitted the ${halfLabel} report`);
  }

  function handleApplyLeave(payload) {
    const req = { id: nextId(), employeeId: SELF_ID, name: "Rahul Mehta", status: "pending", ...payload };
    setLeaveRequests((prev) => [req, ...prev]);
    addNotification("admin", "leave", tokens.muted, `Rahul Mehta applied for leave (${payload.dates})`);
  }

  function handleApprove(id) {
    setLeaveRequests((prev) => {
      const req = prev.find((r) => r.id === id);
      if (req && req.employeeId === SELF_ID && leaveBalance[req.type] !== undefined) {
        const days = req.duration === "Full Day" ? 1 : 0.5;
        setLeaveBalance((b) => ({ ...b, [req.type]: Math.max(0, b[req.type] - days) }));
      }
      if (req) addNotification("employee", "check", tokens.accent, `Your leave for ${req.dates} was approved`);
      return prev.map((r) => (r.id === id ? { ...r, status: "approved" } : r));
    });
  }
  function handleReject(id) {
    setLeaveRequests((prev) => {
      const req = prev.find((r) => r.id === id);
      if (req) addNotification("employee", "alert", tokens.rose, `Your leave for ${req.dates} was rejected`);
      return prev.map((r) => (r.id === id ? { ...r, status: "rejected" } : r));
    });
  }

  const employeeNav = [
    { key: "home", label: "Home", icon: Clock },
    { key: "attendance", label: "Attendance", icon: CalendarDays },
    { key: "reports", label: "Reports", icon: FileText },
    { key: "leave", label: "Leave", icon: ClipboardList },
    { key: "profile", label: "Profile", icon: User },
  ];
  const missingCount = MOCK_EMPLOYEES.filter((e) => e.fh === "missing" || e.sh === "missing").length;
  const adminNav = [
    { key: "overview", label: "Overview", icon: Activity },
    { key: "directory", label: "Employees", icon: Users },
    { key: "reports", label: "Missing Reports", icon: FileText, badge: missingCount || undefined },
    { key: "payroll", label: "Payroll", icon: Building2 },
    { key: "analytics", label: "Analytics", icon: TrendingUp },
  ];

  const titleMap = {
    home: "Today", attendance: "Attendance", reports: "Reports", leave: "Leave", profile: "Profile",
    overview: "Workforce Overview", directory: "Employee Directory", payroll: "Payroll", analytics: "Analytics",
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: tokens.canvas, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @keyframes pulseRing { 0% { transform: scale(1); opacity: 0.55; } 100% { transform: scale(2.4); opacity: 0; } }
        .pulse-ring { animation: pulseRing 1.6s ease-out infinite; }
        * { box-sizing: border-box; }
        button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid #0E7C7B; outline-offset: 2px; }
      `}</style>
      <Sidebar
        role={role}
        active={role === "employee" ? employeeTab : (selected ? "__detail__" : adminPage)}
        setActive={role === "employee" ? setEmployeeTab : (p) => { setAdminPage(p); setSelected(null); }}
        employeeNav={employeeNav}
        adminNav={adminNav}
      />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopBar
          role={role}
          setRole={setRole}
          title={role === "employee" ? titleMap[employeeTab] : (selected ? selected.name : titleMap[adminPage])}
          notifications={notifications}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
        />
        <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
          {role === "employee" && employeeTab === "home" && (
            <EmployeeHome
              reports={reports}
              setReports={setReports}
              onSubmitReport={handleSubmitReport}
              goToLeave={() => setEmployeeTab("leave")}
              leaveBalance={leaveBalance}
              notifications={notifications}
            />
          )}
          {role === "employee" && employeeTab === "attendance" && <EmployeeAttendancePage />}
          {role === "employee" && employeeTab === "reports" && <EmployeeReportsPage reports={reports} />}
          {role === "employee" && employeeTab === "leave" && (
            <EmployeeLeavePage leaveRequests={leaveRequests} leaveBalance={leaveBalance} onApply={handleApplyLeave} />
          )}
          {role === "employee" && employeeTab === "profile" && <EmployeeProfilePage />}

          {role === "admin" && adminPage === "overview" && !selected && (
            <AdminOverview onSelectEmployee={setSelected} leaveRequests={leaveRequests} onApprove={handleApprove} onReject={handleReject} />
          )}
          {role === "admin" && adminPage === "directory" && !selected && (
            <AdminDirectory onSelectEmployee={setSelected} />
          )}
          {role === "admin" && adminPage === "reports" && !selected && (
            <AdminMissingReports onSelectEmployee={setSelected} />
          )}
          {role === "admin" && adminPage === "payroll" && !selected && <AdminPayroll />}
          {role === "admin" && adminPage === "analytics" && !selected && <AdminAnalytics leaveRequests={leaveRequests} />}
          {role === "admin" && selected && (
            <EmployeeDetail employee={selected} onBack={() => setSelected(null)} leaveRequests={leaveRequests} onApprove={handleApprove} onReject={handleReject} />
          )}
        </div>
      </div>
    </div>
  );
}
