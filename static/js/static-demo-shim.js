(() => {
  const SITE_DEMO = {"demo_label": "Conversation Queue", "demo_preset_only": false, "demo_types": [{"id": "threads", "label": "Active Threads"}, {"id": "rules", "label": "Routing Rules"}, {"id": "macros", "label": "Reply Macros"}], "demo_items": [{"name": "Annual seat upgrade invoice split · Northstar Logistics", "provider": "Email · Unassigned · Enterprise VIP", "detail": "CFO requested splitting Q4 seat true-up across two regional cost centers before Friday close.", "price": "SLA 12m left", "meta": "CONV-4091 · Email Channel", "badge": "Email", "types": ["threads"]}, {"name": "Webhook signature mismatch after key rollover · Kestrel Pay", "provider": "Live Chat · Tier 2 Queue · Urgent", "detail": "Sandbox payments returning 401 on HMAC header after scheduled staging certificate rotation.", "price": "SLA 6m left", "meta": "CONV-4094 · Live Chat", "badge": "Live Chat", "types": ["threads"]}, {"name": "Customs clearance manifest delay · Verve Retail Group", "provider": "WhatsApp · Dispatch Queue · Open", "detail": "Regional warehouse lead requesting updated carrier tracking PDF over WhatsApp Business.", "price": "SLA 19m left", "meta": "CONV-4097 · WhatsApp", "badge": "WhatsApp", "types": ["threads"]}, {"name": "Billing & Invoice Intent Auto-Router", "provider": "Rule Engine · Priority 01", "detail": "Matches invoice, PO, wire, or proration keywords and routes directly to Finance Billing Desk.", "price": "99.1% match", "meta": "RULE-101 · Active", "badge": "Billing Desk", "types": ["rules"]}, {"name": "VIP Account SLA Breach Guardrail", "provider": "Rule Engine · Priority 02", "detail": "Escalates any Priority VIP thread untouched for 5 minutes to Tier 2 & Account Executive Slack.", "price": "<5m trigger", "meta": "RULE-104 · Active", "badge": "Priority VIP", "types": ["rules"]}, {"name": "Technical API & Webhook Diagnostic Triage", "provider": "Rule Engine · Priority 03", "detail": "Detects HTTP status codes or payload traces and attaches tenant telemetry to Tier 2 queue.", "price": "Auto-enriches", "meta": "RULE-109 · Active", "badge": "Tier 2", "types": ["rules"]}, {"name": "Confirm Invoice Split & Net-30 Timeline", "provider": "Billing Macro · 1-click insert", "detail": "Confirms split cost-center invoicing and sets expectation for updated PDF delivery within 2 hours.", "price": "Used 142×", "meta": "MAC-201 · Billing", "badge": "Email", "types": ["macros"]}, {"name": "Share Dual-Key Webhook Verification Steps", "provider": "Technical Macro · 1-click insert", "detail": "Provides header validation snippet and offers an immediate 10-minute engineering screen-share.", "price": "Used 98×", "meta": "MAC-205 · Tier 2", "badge": "Live Chat", "types": ["macros"]}, {"name": "Dispatch Carrier Confirmation & ETA Update", "provider": "Logistics Macro · 1-click insert", "detail": "Sends verified consignment status and automated WhatsApp alert enrollment link.", "price": "Used 214×", "meta": "MAC-211 · WhatsApp", "badge": "WhatsApp", "types": ["macros"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
