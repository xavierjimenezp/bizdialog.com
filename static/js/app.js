(() => {
  "use strict";

  const THREADS = [
    {
      id: "conv-4091",
      customer: "Northstar Logistics",
      contact: "Hannah Vogel · VP Finance",
      channel: "Email",
      channelClass: "bd-ch--email",
      subject: "Split Q4 annual seat true-up across EU & US entities",
      queue: "Unassigned",
      status: "Open",
      vip: true,
      sla: "12m left",
      urgent: true,
      arr: "$148k ARR",
      messages: [
        {
          sender: "customer",
          author: "Hannah Vogel",
          time: "10:14",
          text: "Hi team — we added 45 seats in Q4 and need invoice #INV-8841 split 60/40 between our Munich and Chicago entities before Friday close."
        },
        {
          sender: "system",
          text: "Auto-tagged Priority VIP · Waiting for Billing Desk assignment"
        }
      ]
    },
    {
      id: "conv-4094",
      customer: "Kestrel Pay",
      contact: "Devon Park · Staff Engineer",
      channel: "Live Chat",
      channelClass: "bd-ch--chat",
      subject: "Webhook signature returning 401 after staging key rotation",
      queue: "Tier 2 Engineering",
      status: "Open",
      vip: true,
      sla: "6m left",
      urgent: true,
      arr: "$220k ARR",
      messages: [
        {
          sender: "customer",
          author: "Devon Park",
          time: "10:21",
          text: "We rotated our webhook secret 10 minutes ago and staging retries are failing HMAC validation. Is dual-key overlap active on tenant kp-eu-02?"
        },
        {
          sender: "agent",
          author: "Sofia M. · Support",
          time: "10:23",
          text: "Pulling your gateway delivery logs right now, Devon. Checking whether the secondary signing header propagated to eu-west."
        }
      ]
    },
    {
      id: "conv-4097",
      customer: "Verve Retail Group",
      contact: "Mateo Silva · Distribution Lead",
      channel: "WhatsApp",
      channelClass: "bd-ch--whatsapp",
      subject: "Updated customs manifest PDF for Rotterdam dock 4",
      queue: "Unassigned",
      status: "Open",
      vip: false,
      sla: "19m left",
      urgent: false,
      arr: "$64k ARR",
      messages: [
        {
          sender: "customer",
          author: "Mateo Silva",
          time: "10:02",
          text: "Good morning! Carrier is asking for the revised packing slip for order #VR-902 before releasing pallets at Rotterdam."
        }
      ]
    },
    {
      id: "conv-4102",
      customer: "Helios Health Systems",
      contact: "Dr. Amara Osei · IT Director",
      channel: "Priority VIP",
      channelClass: "bd-ch--vip",
      subject: "Okta SCIM group sync for 180 clinical coordinators",
      queue: "Enterprise Concierge",
      status: "Open",
      vip: false,
      sla: "28m left",
      urgent: false,
      arr: "$190k ARR",
      messages: [
        {
          sender: "customer",
          author: "Dr. Amara Osei",
          time: "09:48",
          text: "We are onboarding three clinics Monday morning and want to verify our Okta SCIM role mapping before pushing 180 new users."
        },
        {
          sender: "agent",
          author: "Liam K. · Concierge",
          time: "09:53",
          text: "Welcome back Dr. Osei — I verified your SCIM token is healthy. Ready to review the three clinic group mappings whenever you are."
        }
      ]
    },
    {
      id: "conv-4088",
      customer: "Cobalt Manufacturing",
      contact: "Rachel Green · Ops Manager",
      channel: "Email",
      channelClass: "bd-ch--email",
      subject: "Confirming SOC 2 bridge letter received",
      queue: "Billing Desk",
      status: "Resolved",
      vip: false,
      sla: "Met in 4m",
      urgent: false,
      arr: "$85k ARR",
      messages: [
        {
          sender: "customer",
          author: "Rachel Green",
          time: "08:40",
          text: "Could you resend the signed SOC 2 bridge letter for our annual vendor renewal packet?"
        },
        {
          sender: "agent",
          author: "Sofia M. · Support",
          time: "08:44",
          text: "Just sent the countersigned bridge letter and trust portal link to your procurement inbox."
        },
        {
          sender: "customer",
          author: "Rachel Green",
          time: "08:51",
          text: "Received and approved by security. Thank you for the fast turnaround!"
        }
      ]
    }
  ];

  const state = {
    filter: "all",
    selectedId: THREADS[0].id
  };

  const els = {
    threadList: document.getElementById("bd-thread-list"),
    streamHeader: document.getElementById("bd-stream-header"),
    messages: document.getElementById("bd-messages"),
    inspector: document.getElementById("bd-inspector"),
    queueLabel: document.getElementById("bd-queue-label"),
    visibleCount: document.getElementById("bd-visible-count"),
    replyForm: document.getElementById("bd-reply-form"),
    replyInput: document.getElementById("bd-reply-input"),
    toast: document.getElementById("bd-toast"),
    burger: document.querySelector(".bd-burger"),
    nav: document.getElementById("bd-nav")
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove("is-visible"), 2600);
  }

  function setupMenu() {
    if (!els.burger || !els.nav) return;
    els.burger.addEventListener("click", () => {
      const open = els.nav.classList.toggle("is-open");
      els.burger.setAttribute("aria-expanded", String(open));
    });
  }

  function filterThreads(filterName) {
    return THREADS.filter((t) => {
      if (filterName === "unassigned") return t.queue === "Unassigned" && t.status !== "Resolved";
      if (filterName === "vip") return t.vip || t.channel === "Priority VIP";
      if (filterName === "open") return t.status === "Open";
      if (filterName === "resolved") return t.status === "Resolved";
      return true;
    });
  }

  function updateCounts() {
    const map = {
      all: THREADS.length,
      unassigned: filterThreads("unassigned").length,
      vip: filterThreads("vip").length,
      open: filterThreads("open").length,
      resolved: filterThreads("resolved").length
    };
    Object.entries(map).forEach(([key, count]) => {
      const el = document.querySelector(`[data-bd-count="${key}"]`);
      if (el) el.textContent = String(count);
    });
  }

  function renderStream(thread) {
    if (!els.streamHeader || !els.messages) return;
    els.streamHeader.textContent = "";
    els.messages.textContent = "";

    if (!thread) return;

    const left = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.textContent = `${thread.customer} — ${thread.subject}`;
    const sub = document.createElement("div");
    sub.className = "bd-stream-sub";
    sub.textContent = `${thread.contact} · Queue: ${thread.queue}`;
    left.append(h3, sub);

    const right = document.createElement("div");
    right.style.display = "flex";
    right.style.gap = "6px";
    const chPill = document.createElement("span");
    chPill.className = `bd-ch-pill ${thread.channelClass}`;
    chPill.textContent = thread.channel;
    const statusTag = document.createElement("span");
    statusTag.className = `bd-mini-tag${thread.status === "Resolved" ? " bd-mini-tag--resolved" : ""}`;
    statusTag.textContent = thread.status;
    right.append(chPill, statusTag);

    els.streamHeader.append(left, right);

    thread.messages.forEach((m) => {
      const bubble = document.createElement("div");
      if (m.sender === "system") {
        bubble.className = "bd-msg bd-msg--system";
        bubble.textContent = m.text;
      } else {
        bubble.className = `bd-msg ${m.sender === "agent" ? "bd-msg--agent" : "bd-msg--customer"}`;
        const meta = document.createElement("span");
        meta.className = "bd-msg__meta";
        meta.textContent = `${m.author} · ${m.time}`;
        const body = document.createElement("div");
        body.textContent = m.text;
        bubble.append(meta, body);
      }
      els.messages.appendChild(bubble);
    });

    els.messages.scrollTop = els.messages.scrollHeight;
  }

  function applyRoute(thread, nextQueue, nextStatus, eventText) {
    if (nextQueue) thread.queue = nextQueue;
    if (nextStatus) {
      thread.status = nextStatus;
      if (nextStatus === "Resolved") {
        thread.sla = "Resolved";
        thread.urgent = false;
      }
    }
    thread.messages.push({ sender: "system", text: eventText });
    showToast(eventText);
    render();
  }

  function renderInspector(thread) {
    if (!els.inspector) return;
    els.inspector.textContent = "";
    if (!thread) return;

    const head = document.createElement("div");
    head.className = "bd-insp-title";
    head.textContent = "Account & SLA Inspector";

    const card = document.createElement("div");
    card.className = "bd-insp-card";
    const rows = [
      ["Account", thread.customer],
      ["Contract", thread.arr],
      ["Channel", thread.channel],
      ["Active Queue", thread.queue],
      ["SLA Window", thread.sla],
      ["Thread Status", thread.status]
    ];
    rows.forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "bd-insp-row";
      const s = document.createElement("span");
      s.textContent = label;
      const st = document.createElement("strong");
      st.textContent = value;
      row.append(s, st);
      card.appendChild(row);
    });

    const rulesHead = document.createElement("div");
    rulesHead.className = "bd-insp-title";
    rulesHead.textContent = "Smart Routing Actions";

    const actions = document.createElement("div");
    actions.className = "bd-route-actions";

    const billingBtn = document.createElement("button");
    billingBtn.type = "button";
    billingBtn.className = "bd-route-btn";
    billingBtn.textContent = "Route to Billing Desk →";
    billingBtn.addEventListener("click", () => {
      applyRoute(thread, "Billing Desk", "Open", "Routed to Billing Desk · Finance SLA active");
    });

    const tier2Btn = document.createElement("button");
    tier2Btn.type = "button";
    tier2Btn.className = "bd-route-btn bd-route-btn--escalate";
    tier2Btn.textContent = "Escalate to Tier 2 ⚡";
    tier2Btn.addEventListener("click", () => {
      thread.vip = true;
      applyRoute(thread, "Tier 2 Engineering", "Open", "Escalated to Tier 2 Engineering · Priority alerted");
    });

    const vipBtn = document.createElement("button");
    vipBtn.type = "button";
    vipBtn.className = "bd-route-btn";
    vipBtn.textContent = "Assign VIP Concierge ★";
    vipBtn.addEventListener("click", () => {
      thread.vip = true;
      applyRoute(thread, "Enterprise Concierge", "Open", "Assigned to Enterprise VIP Concierge");
    });

    const resolveBtn = document.createElement("button");
    resolveBtn.type = "button";
    resolveBtn.className = "bd-route-btn bd-route-btn--resolve";
    const isResolved = thread.status === "Resolved";
    resolveBtn.textContent = isResolved ? "Reopen Conversation ↺" : "Mark Resolved ✓";
    resolveBtn.addEventListener("click", () => {
      if (isResolved) {
        thread.sla = "15m left";
        applyRoute(thread, thread.queue, "Open", "Conversation reopened by Supervisor");
      } else {
        applyRoute(thread, thread.queue, "Resolved", "Marked Resolved · CSAT pulse queued");
      }
    });

    actions.append(billingBtn, tier2Btn, vipBtn, resolveBtn);
    els.inspector.append(head, card, rulesHead, actions);
  }

  function render() {
    if (!els.threadList) return;
    updateCounts();

    const filtered = filterThreads(state.filter);
    const labelMap = {
      all: "All Conversations",
      unassigned: "Unassigned Queue",
      vip: "Priority VIP Queue",
      open: "Open Conversations",
      resolved: "Resolved Threads"
    };
    if (els.queueLabel) els.queueLabel.textContent = labelMap[state.filter] || "Conversations";
    if (els.visibleCount) els.visibleCount.textContent = `${filtered.length} thread${filtered.length === 1 ? "" : "s"}`;

    els.threadList.textContent = "";

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.style.padding = "24px 16px";
      empty.style.fontSize = "0.88rem";
      empty.style.color = "#645a78";
      empty.textContent = "Queue is clear! Switch to 'All' in the left rail to inspect other threads.";
      els.threadList.appendChild(empty);
      return;
    }

    if (!filtered.some((t) => t.id === state.selectedId)) {
      state.selectedId = filtered[0].id;
    }

    filtered.forEach((thread) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `bd-thread-item${thread.id === state.selectedId ? " is-selected" : ""}`;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(thread.id === state.selectedId));

      const top = document.createElement("div");
      top.className = "bd-thread-item__top";
      const pill = document.createElement("span");
      pill.className = `bd-ch-pill ${thread.channelClass}`;
      pill.textContent = thread.channel;
      const sla = document.createElement("span");
      sla.className = `bd-thread-sla${thread.urgent ? " is-urgent" : ""}`;
      sla.textContent = thread.sla;
      top.append(pill, sla);

      const customer = document.createElement("div");
      customer.className = "bd-thread-item__customer";
      customer.textContent = thread.customer;

      const subject = document.createElement("div");
      subject.className = "bd-thread-item__subject";
      subject.textContent = thread.subject;

      const tags = document.createElement("div");
      tags.className = "bd-thread-item__tags";
      const queueTag = document.createElement("span");
      queueTag.className = "bd-mini-tag";
      queueTag.textContent = thread.queue;
      tags.appendChild(queueTag);
      if (thread.status === "Resolved") {
        const resTag = document.createElement("span");
        resTag.className = "bd-mini-tag bd-mini-tag--resolved";
        resTag.textContent = "Resolved";
        tags.appendChild(resTag);
      }

      btn.append(top, customer, subject, tags);
      btn.addEventListener("click", () => {
        state.selectedId = thread.id;
        render();
      });
      els.threadList.appendChild(btn);
    });

    const activeThread = filtered.find((t) => t.id === state.selectedId) || filtered[0];
    renderStream(activeThread);
    renderInspector(activeThread);
  }

  function sendMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    const thread = THREADS.find((t) => t.id === state.selectedId);
    if (!thread) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");

    thread.messages.push({
      sender: "agent",
      author: "You · Desk Agent",
      time: `${hh}:${mm}`,
      text: clean
    });

    if (thread.queue === "Unassigned") {
      thread.queue = "Assigned to You";
    }
    showToast(`Reply sent to ${thread.customer}`);
    render();
  }

  function init() {
    setupMenu();
    if (!els.threadList) return;

    document.querySelectorAll("[data-bd-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.getAttribute("data-bd-filter") || "all";
        document.querySelectorAll("[data-bd-filter]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        render();
      });
    });

    document.querySelectorAll("[data-macro]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const macro = chip.getAttribute("data-macro") || "";
        sendMessage(macro);
      });
    });

    if (els.replyForm) {
      els.replyForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!els.replyInput) return;
        sendMessage(els.replyInput.value);
        els.replyInput.value = "";
      });
    }

    render();
  }

  init();
})();
