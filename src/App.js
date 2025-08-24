import React, { useEffect, useMemo, useRef, useState } from "react";
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QRCodeCanvas } from "qrcode.react";
import {
  Home as HomeIcon,
  ScanLine,
  QrCode,
  Link2,
  CreditCard,
  BarChart3,
  Settings,
  ShieldCheck,
  Globe2,
  ReceiptText, 
  Users,
  Package,
  BookText,
  CheckCircle2,
  ChevronRight,
  Copy,
  Zap,
  Rocket,
  Layers,
  Network,
  Sparkles
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

/**
 * PAYLINK AFRICA – PRODUCTION-READY FRONTEND (MOCK DATA ONLY)
 * -----------------------------------------------------------
 * Highlights
 *  - Single-file, multi-page React app with a tiny hash router (no external routing needed).
 *  - Sections within pages are linkable via #/route#anchor for fewer pages, more depth.
 *  - PayLinks: create -> share -> pay (simulated) with QR generation + scanner (camera-based).
 *  - Competitive Differentiators & Efficiency Scorecards.
 *  - Mock Analytics Dashboard with charts (Recharts) & KPI cards.
 *  - Accessibility-first, keyboard-friendly, responsive Tailwind UI.
 *  - Clean component architecture + utilities; easy to lift into a real project.
 *
 *  NOTE: This is a FRONTEND-ONLY prototype with mock data. No real payments.
 */

/*************************
 * Tiny Hash Router
 *************************/
const useHashRoute = () => {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || "/" );
  useEffect(() => {
    const handler = () => setRoute(window.location.hash.slice(1) || "/");
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  const navigate = (to) => {
    if (!to.startsWith("#")) to = `#${to}`;
    if (window.location.hash !== to) window.location.hash = to;
  };
  // route may contain an anchor after second #, e.g. #/product#efficiency
  const [path, anchor] = route.split("#");
  return { route, path: path || "/", anchor: anchor || null, navigate };
};

/*************************
 * Mock Store / Utilities
 *************************/
const CURRENCIES = ["UGX", "KES", "GHS", "NGN", "USD"]; // minimal

const MOCK_TXNS = [
  { id: "TX-9011", customer: "@diana.art", method: "MTN MoMo", amount: 5200, currency: "UGX", status: "Success", ts: Date.now()-3_600_000 },
  { id: "TX-9010", customer: "@kofi.dev", method: "M-Pesa", amount: 27, currency: "USD", status: "Success", ts: Date.now()-7_200_000 },
  { id: "TX-9009", customer: "@ade.sho", method: "Airtel Money", amount: 13000, currency: "NGN", status: "Pending", ts: Date.now()-10_200_000 },
  { id: "TX-9008", customer: "@mamafoods", method: "Vodafone Cash", amount: 199, currency: "GHS", status: "Failed", ts: Date.now()-86_400_000 },
];

const MOCK_LINKS = [
  { id: "LNK-1", title: "Buy me a coffee ☕", amount: 5000, currency: "UGX", owner: "sonia", slug: "coffee" },
  { id: "LNK-2", title: "Logo design deposit", amount: 50, currency: "USD", owner: "sonia", slug: "design" },
];

const MOCK_CUSTOMERS = [
  { handle: "@diana.art", country: "UG", total: 1023.4, last: "Today" },
  { handle: "@kofi.dev", country: "KE", total: 223.1, last: "Today" },
  { handle: "@ade.sho", country: "NG", total: 930.7, last: "Yesterday" },
  { handle: "@mamafoods", country: "GH", total: 445.0, last: "2d ago" },
];

const formatMoney = (amt, cur) => `${cur} ${new Intl.NumberFormat().format(amt)}`;

/*************************
 * Shared UI Primitives
 *************************/
const Container = ({ children }) => (
  <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">{children}</div>
);

const Card = ({ children, className = "" }) => (
  <section className={`rounded-2xl border border-gray-200 bg-white shadow-sm ${className}`}>{children}</section>
);

const SectionHeader = ({ title, subtitle, actions }) => (
  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-4">
    <div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>
      {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
    </div>
    <div className="flex gap-2">{actions}</div>
  </div>
);

const Badge = ({ children }) => (
  <span className="inline-flex items-center rounded-full border border-gray-200 px-2.5 py-0.5 text-xs bg-gray-50">{children}</span>
);

/*************************
 * Global Layout + Nav
 *************************/
const routes = [
  { id: "/", name: "Home", icon: HomeIcon },
  { id: "/product", name: "Product", icon: Package },
  { id: "/pay", name: "Pay", icon: CreditCard },
  { id: "/dashboard", name: "Dashboard", icon: BarChart3 },
  { id: "/developers", name: "Developers", icon: BookText },
  { id: "/company", name: "Company", icon: Users },
  { id: "/settings", name: "Settings", icon: Settings },
];

const TopBar = ({ current, navigate }) => (
  <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/70 bg-white/90 border-b">
    <div className="max-w-7xl mx-auto h-14 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-2xl bg-black text-white grid place-items-center font-bold">PL</div>
        <span className="font-semibold tracking-tight">PayLink Africa</span>
        <Badge>Frontend Demo</Badge>
      </div>
      <nav className="hidden md:flex items-center gap-1">
        {routes.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            onClick={() => navigate(id)}
            className={`px-3 py-1.5 rounded-xl text-sm inline-flex items-center gap-1 ${current === id ? "bg-black text-white" : "hover:bg-gray-100"}`}
            aria-current={current === id ? "page" : undefined}
          >
            <Icon size={16} /> {name}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <a href="#/pay#create" className="px-3 py-1.5 rounded-xl bg-black text-white text-sm inline-flex items-center gap-1"><Link2 size={16}/> New PayLink</a>
      </div>
    </div>
    <div className="md:hidden px-4 pb-3 flex flex-wrap gap-2">
      {routes.map(({ id, name }) => (
        <a key={id} href={`#${id}`} className={`px-3 py-1.5 rounded-xl text-sm ${current === id ? "bg-black text-white" : "bg-gray-100"}`}>{name}</a>
      ))}
    </div>
  </header>
);

/*************************
 * Home Page
 *************************/
const HomePage = ({ navigate }) => (
  <main>
    <div className="bg-gradient-to-b from-white to-gray-50 border-b">
      <Container>
        <div className="grid md:grid-cols-2 gap-6 items-center py-6">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Build. Share. Get Paid—Anywhere.</h1>
            <p className="mt-3 text-gray-600">One API + Smart PayLinks that work across MTN, Airtel, M‑Pesa, Vodafone & more—plus QR codes for instant checkout in stores or on screens.</p>
            <div className="mt-5 flex gap-2">
              <a href="#/pay#create" className="px-4 py-2 rounded-xl bg-black text-white inline-flex items-center gap-2"><Zap size={18}/> Create a PayLink</a>
              <a href="#/developers" className="px-4 py-2 rounded-xl border inline-flex items-center gap-2"><BookText size={18}/> View API</a>
            </div>
            <div className="mt-4 text-xs text-gray-500 inline-flex items-center gap-2"><ShieldCheck size={14}/> PCI-aware flows · KYC/AML-ready · Webhooks</div>
          </div>
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <QrCode />
              <h3 className="text-lg font-semibold">Scan to Pay (Demo)</h3>
            </div>
            <p className="text-sm text-gray-600 mt-1">Show customers a QR at checkout. They scan & pay via their preferred mobile money network.</p>
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              {MOCK_LINKS.map((l) => (
                <div key={l.id} className="rounded-xl border p-3">
                  <div className="text-sm font-semibold">{l.title}</div>
                  <div className="text-xs text-gray-500">{formatMoney(l.amount, l.currency)}</div>
                  <div className="mt-2 bg-white rounded-lg inline-block p-2 border">
                    <QRCodeCanvas value={`${window.location.origin}${window.location.pathname}#/pay#checkout?link=${l.id}`} size={128} includeMargin />
                  </div>
                  <div className="mt-2 flex gap-2">
                    <a href={`#/pay#checkout?link=${l.id}`} className="px-3 py-1.5 rounded-lg bg-black text-white text-xs">Open Checkout</a>
                    <CopyButton text={`${window.location.origin}${window.location.pathname}#/pay#checkout?link=${l.id}`} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Container>
    </div>

    <Container>
      <Differentiators />
      <Efficiency />
    </Container>
  </main>
);

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false), 1200); }}
      className={`px-3 py-1.5 rounded-lg border text-xs inline-flex items-center gap-1 ${copied?"bg-green-50 border-green-300":""}`}
      aria-label="Copy link"
    >
      <Copy size={14}/>{copied?"Copied":"Copy"}
    </button>
  );
};

const Differentiators = () => (
  <Card className="p-6 mt-8" id="differentiators">
    <SectionHeader title="What we do that others don’t" subtitle="Purpose-built for Africa. Unified across networks. Offline-friendly flows."></SectionHeader>
    <div className="grid md:grid-cols-3 gap-4">
      <Feature icon={<Network />} title="One network-agnostic link">
        Create once, accept payments from MTN, Airtel, M‑Pesa, Vodafone—no separate setups.
      </Feature>
      <Feature icon={<Link2 />} title="Smart PayLinks & QR">
        Share links on social, invoices, or show QR in-store. Same checkout, everywhere.
      </Feature>
      <Feature icon={<Globe2 />} title="Cross-border ready">
        Abstracts telco quirks and FX—same API shape from Kampala to Accra.
      </Feature>
      <Feature icon={<ShieldCheck />} title="Trust by design">
        KYC/AML-ready flows, webhook signing, and role-based access baked into the platform.
      </Feature>
      <Feature icon={<Layers />} title="Unified tooling">
        Links, API, analytics, webhooks, receipts—all under one roof.
      </Feature>
      <Feature icon={<Sparkles />} title="Creator-first UX">
        Two-click setup for tips, deposits, or subscriptions. No developer needed.
      </Feature>
    </div>
    <div className="mt-4 text-sm text-gray-600">
      Compare: <a className="underline" href="#/product#compare">See side‑by‑side vs. others</a>
    </div>
  </Card>
);

const Feature = ({ icon, title, children }) => (
  <div className="rounded-2xl border p-4 bg-white">
    <div className="flex items-center gap-2 text-sm font-semibold"><span className="text-gray-700">{icon}</span> {title}</div>
    <p className="mt-2 text-sm text-gray-600">{children}</p>
  </div>
);

const Efficiency = () => {
  const data = [
    { name: "Checkout", value: 38 },
    { name: "Settlement", value: 22 },
    { name: "Ops", value: 18 },
    { name: "Support", value: 22 },
  ];
  const COLORS = ["#111827", "#6B7280", "#D1D5DB", "#9CA3AF"]; // neutral palette
  return (
    <Card className="p-6 mt-8" id="efficiency">
      <SectionHeader title="Efficiency by design" subtitle="Mock efficiency split showing time saved vs legacy setups (illustrative)"></SectionHeader>
      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div>
          <p className="text-sm text-gray-600">We streamline onboarding, one-link creation, and multi-network routing to reduce integration and ops time. In our simulated benchmark, teams reallocate up to <span className="font-semibold">38%</span> more time to growth compared to stitching individual telco SDKs.</p>
          <ul className="mt-3 text-sm text-gray-700 space-y-2">
            <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5" size={16}/> One SDK/API across networks</li>
            <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5" size={16}/> Instant shareable PayLinks (no code)</li>
            <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5" size={16}/> QR for in-person + screen flows</li>
            <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5" size={16}/> Webhooks + receipts out of the box</li>
          </ul>
          <div className="mt-4">
            <a href="#/product#efficiency" className="inline-flex items-center gap-1 text-sm underline">Read methodology <ChevronRight size={16}/></a>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" outerRadius={100} label>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
};

/*************************
 * Product Page (sections)
 *************************/
const ProductPage = () => (
  <Container>
    <SectionHeader title="Product" subtitle="PayLinks · QR · API · Analytics">
      <a href="#/pay#create" className="px-3 py-2 rounded-xl bg-black text-white text-sm inline-flex items-center gap-1"><Rocket size={16}/> Try it</a>
    </SectionHeader>

    <Card className="p-6" id="compare">
      <h3 className="text-lg font-semibold">Side‑by‑side: PayLink vs alternatives</h3>
      <div className="mt-3 overflow-auto -mx-2 md:mx-0">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="p-2">Capability</th>
              <th className="p-2">PayLink Africa</th>
              <th className="p-2">Single‑telco SDKs</th>
              <th className="p-2">Global PSPs</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Multi‑network (MTN, Airtel, M‑Pesa, Vodafone)", "Yes (one API)", "No (one network)", "Partial/No"],
              ["Smart PayLinks (no code)", "Yes", "No", "Sometimes (not mobile money)"],
              ["QR checkout (mobile money)", "Built‑in", "Custom", "Custom/No"],
              ["Cross‑border abstraction", "Planned/Mock", "No", "Card‑first"],
              ["Analytics + receipts", "Built‑in", "Manual", "Add‑ons"],
              ["KYC/AML‑ready flows", "Yes (frontend demo)", "N/A", "Varies"],
            ].map((row, i) => (
              <tr key={i} className="border-t">
                {row.map((col, j) => (
                  <td key={j} className="p-2">{col}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>

    <Card className="p-6 mt-6" id="efficiency">
      <h3 className="text-lg font-semibold">Efficiency methodology (mock)</h3>
      <p className="text-sm text-gray-600 mt-2">We estimate engineering & ops hours saved by removing per‑telco integrations, consolidating reporting, and enabling no‑code links for non‑technical teams. Replace with your own time study as real data becomes available.</p>
      <ul className="text-sm text-gray-700 list-disc pl-6 mt-3">
        <li>Integration hours avoided per telco: 40–80</li>
        <li>Ops context switching reduced by 30–50%</li>
        <li>Support tickets deflected via unified receipts/webhooks</li>
      </ul>
    </Card>
  </Container>
);

/*************************
 * Pay Page (create, checkout, scan)
 *************************/
const PayPage = () => {
  const hash = window.location.hash;
  const params = new URLSearchParams(hash.split("?")[1] || "");
  const prefillLink = params.get("link");
  const [tab, setTab] = useState(() => (hash.includes("#create") ? "create" : hash.includes("#scan") ? "scan" : "checkout"));

  useEffect(() => {
    // keep tab in url anchor
    const base = "#/pay";
    const anchor = tab === "create" ? "create" : tab === "scan" ? "scan" : "checkout";
    const search = prefillLink ? `?link=${prefillLink}` : "";
    const target = `${base}#${anchor}${search}`;
    if (window.location.hash !== target) window.location.hash = target;
  }, [tab, prefillLink]);

  return (
    <Container>
      <SectionHeader title="Pay" subtitle="Create PayLinks, scan to pay, or open checkout.">
        <div className="flex gap-2">
          <TabButton active={tab==="create"} onClick={()=>setTab("create")} icon={<Link2 size={16}/>}>Create</TabButton>
          <TabButton active={tab==="checkout"} onClick={()=>setTab("checkout")} icon={<CreditCard size={16}/>}>Checkout</TabButton>
          <TabButton active={tab==="scan"} onClick={()=>setTab("scan")} icon={<ScanLine size={16}/>}>Scan</TabButton>
        </div>
      </SectionHeader>
      {tab === "create" && <CreateLink />}
      {tab === "checkout" && <Checkout prefillLink={prefillLink} />}
      {tab === "scan" && <ScanToPay />}
    </Container>
  );
};

const TabButton = ({ active, onClick, icon, children }) => (
  <button onClick={onClick} className={`px-3 py-2 rounded-xl text-sm inline-flex items-center gap-1 ${active?"bg-black text-white":"border"}`}>{icon} {children}</button>
);

const CreateLink = () => {
  const [title, setTitle] = useState("Buy me a coffee ☕");
  const [amount, setAmount] = useState(5000);
  const [currency, setCurrency] = useState("UGX");
  const [network, setNetwork] = useState("mtn_momo");
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const code = `paylink.af/sonia/${slug}`;
  const linkId = `LNK-${Math.random().toString(36).slice(2,6).toUpperCase()}`;

  const checkoutUrl = `${window.location.origin}${window.location.pathname}#/pay#checkout?link=${linkId}`;

  return (
    <Card className="p-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="grid gap-3">
          <label className="text-sm">Title</label>
          <input value={title} onChange={(e)=>setTitle(e.target.value)} className="rounded-xl border p-2" placeholder="e.g., Logo design deposit" />

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="text-sm">Amount</label>
              <input type="number" value={amount} onChange={(e)=>setAmount(Number(e.target.value))} className="rounded-xl border p-2 w-full" />
            </div>
            <div>
              <label className="text-sm">Currency</label>
              <select value={currency} onChange={(e)=>setCurrency(e.target.value)} className="rounded-xl border p-2 w-full">
                {CURRENCIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <label className="text-sm">Preferred Network</label>
          <select value={network} onChange={(e)=>setNetwork(e.target.value)} className="rounded-xl border p-2 w-full">
            <option value="mtn_momo">MTN MoMo</option>
            <option value="airtel_money">Airtel Money</option>
            <option value="mpesa">M‑Pesa</option>
            <option value="vodafone">Vodafone Cash</option>
          </select>

          <div className="mt-3 flex gap-2">
            <a href={checkoutUrl} className="px-4 py-2 rounded-xl bg-black text-white">Publish & Copy Checkout</a>
            <CopyButton text={checkoutUrl} />
          </div>
        </div>
        <div>
          <h4 className="font-semibold">Preview</h4>
          <div className="mt-2 rounded-xl border p-4 bg-gradient-to-br from-gray-50 to-white">
            <div className="text-xs text-gray-500">{code}</div>
            <div className="mt-1 text-lg font-semibold">{title}</div>
            <div className="text-sm text-gray-600">Preferred: {network.replace("_", " ").toUpperCase()}</div>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm font-medium">{formatMoney(amount, currency)}</div>
              <button className="px-3 py-1.5 rounded-lg bg-black text-white text-sm">Pay</button>
            </div>
            <div className="mt-4 border rounded-lg p-3 inline-block">
              <QRCodeCanvas value={checkoutUrl} size={164} includeMargin />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-500">Share link or display QR to accept payments anywhere.</p>
        </div>
      </div>
    </Card>
  );
};

const Checkout = ({ prefillLink }) => {
  const link = useMemo(() => (prefillLink ? MOCK_LINKS.find(l => l.id === prefillLink) || MOCK_LINKS[0] : MOCK_LINKS[0]), [prefillLink]);
  const [status, setStatus] = useState("idle");

  return (
    <Card className="p-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold">Checkout</h3>
          <p className="text-sm text-gray-600">Pay <span className="font-medium">{link.title}</span> — {formatMoney(link.amount, link.currency)}</p>
          <div className="mt-3 grid gap-3 text-sm">
            <label>Phone number</label>
            <input className="rounded-xl border p-2" placeholder="e.g., +256 77 200 0000"/>

            <label>Network</label>
            <select className="rounded-xl border p-2">
              <option>MTN MoMo</option>
              <option>Airtel Money</option>
              <option>M‑Pesa</option>
              <option>Vodafone Cash</option>
            </select>

            <button
              onClick={() => { setStatus("processing"); setTimeout(()=> setStatus(Math.random() > 0.1 ? "success" : "failed"), 1400); }}
              className="mt-2 px-4 py-2 rounded-xl bg-black text-white"
            >
              Pay Now
            </button>
            {status === "processing" && <p className="text-xs text-gray-500">Processing…</p>}
            {status === "success" && <p className="text-sm text-green-700">Payment successful! Receipt emailed.</p>}
            {status === "failed" && <p className="text-sm text-red-700">Payment failed. Try another network.</p>}
          </div>
        </div>
        <div>
          <h4 className="font-semibold">Scan to open this checkout</h4>
          <div className="mt-2 inline-block border p-3 rounded-lg bg-white">
            <QRCodeCanvas value={`${window.location.href}`} size={200} includeMargin />
          </div>
          <p className="mt-2 text-xs text-gray-500">Share QR on a screen or receipt.
          </p>
        </div>
      </div>
    </Card>
  );
};

const ScanToPay = () => {
  const [data, setData] = useState(null);
  const scannerRef = useRef(null);
  useEffect(() => {
    if (!scannerRef.current) return;
    const scanner = new Html5QrcodeScanner(
      scannerRef.current.id,
      { fps: 10, qrbox: 250 },
      false
    );
    scanner.render(
      (decodedText, decodedResult) => {
        setData(decodedText);
        window.location.href = decodedText;
      },
      (errorMessage) => {
        // ignore errors for continuous scan
      }
    );
    return () => {
      scanner.clear();
    };
  }, []);
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold flex items-center gap-2"><ScanLine size={18}/> Scan a PayLink QR</h3>
      <p className="text-sm text-gray-600">Allow camera permission to scan. We’ll navigate to the checkout URL automatically.</p>
      <div className="mt-3 grid lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl overflow-hidden border bg-black/5">
          <div id="qr-scanner" ref={scannerRef} style={{ width: "100%" }} />
        </div>
        <div>
          <h4 className="font-semibold">Result</h4>
          <div className="mt-2 rounded-xl border p-3 bg-white text-sm break-all">
            {data ? data : "No QR scanned yet."}
          </div>
          {data && <a className="mt-2 inline-flex items-center gap-1 text-sm underline" href={data}>Open checkout <ChevronRight size={16}/></a>}
        </div>
      </div>
    </Card>
  );
};

/*************************
 * Dashboard Page
 *************************/
const DashboardPage = () => {
  const success = MOCK_TXNS.filter(t => t.status === "Success");
  const volume = success.reduce((a, b) => a + b.amount, 0);
  return (
    <Container>
      <SectionHeader title="Dashboard" subtitle="Realtime overview (mock)"></SectionHeader>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Today’s Volume" value={formatMoney(volume, "USD")} hint="Converted for demo" />
        <Stat label="Successful Payments" value={success.length} hint="Last 24h" />
        <Stat label="Conversion Rate" value="13.1%" hint="Across PayLinks" />
        <Stat label="Active Links" value={MOCK_LINKS.length} hint="Live" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <Card className="p-4">
          <h3 className="font-semibold mb-2">Recent Transactions</h3>
          <DataTable rows={MOCK_TXNS} />
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold mb-2">Top Customers</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {MOCK_CUSTOMERS.map((c) => (
              <div key={c.handle} className="rounded-2xl border p-3">
                <div className="font-semibold">{c.handle}</div>
                <div className="text-xs text-gray-500">{c.country} · Last: {c.last}</div>
                <div className="mt-2 text-sm">Total Spent: <span className="font-semibold">${c.total.toFixed(2)}</span></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Container>
  );
};

const Stat = ({ label, value, hint }) => (
  <div className="rounded-2xl border border-gray-200 p-4 shadow-sm bg-white">
    <div className="text-gray-500 text-sm">{label}</div>
    <div className="text-2xl font-semibold mt-1">{value}</div>
    {hint && <div className="text-xs text-gray-400 mt-1">{hint}</div>}
  </div>
);

const DataTable = ({ rows }) => (
  <div className="overflow-auto -mx-2 md:mx-0">
    <table className="min-w-full text-sm">
      <thead>
        <tr className="text-left text-gray-500">
          <th className="p-2">ID</th>
          <th className="p-2">Customer</th>
          <th className="p-2">Method</th>
          <th className="p-2 text-right">Amount</th>
          <th className="p-2">Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((t) => (
          <tr key={t.id} className="border-t">
            <td className="p-2 font-mono text-xs">{t.id}</td>
            <td className="p-2">{t.customer}</td>
            <td className="p-2">{t.method}</td>
            <td className="p-2 text-right">{formatMoney(t.amount, t.currency)}</td>
            <td className="p-2">
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                t.status === 'Success' ? 'bg-green-50 text-green-700 border border-green-200' :
                t.status === 'Pending' ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' :
                'bg-red-50 text-red-700 border border-red-200'}`}>{t.status}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/*************************
 * Developers Page
 *************************/
const DevelopersPage = () => (
  <Container>
    <SectionHeader title="Developers" subtitle="Simple, predictable REST API"></SectionHeader>
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="p-4">
        <h3 className="font-semibold">Create a charge</h3>
        <pre className="mt-3 bg-gray-50 rounded-xl p-3 text-xs overflow-auto">{
`POST /v1/charges\nAuthorization: Bearer <token>\n\n{\n  "amount": 5000,\n  "currency": "UGX",\n  "channel": "mtn_momo",\n  "customer": { "phone": "+256772000000" },\n  "metadata": { "ref": "INV-1003" }\n}`}</pre>
      </Card>
      <Card className="p-4">
        <h3 className="font-semibold">Verify a payment</h3>
        <pre className="mt-3 bg-gray-50 rounded-xl p-3 text-xs overflow-auto">{
`GET /v1/charges/{id}\nAuthorization: Bearer <token>`}</pre>
        <h4 className="mt-3 font-semibold">Webhook (signature required)</h4>
        <pre className="mt-2 bg-gray-50 rounded-xl p-3 text-xs overflow-auto">{
`POST /v1/webhooks\nX-PL-Signature: t=..., s=...\n\n{\n  "event": "charge.succeeded",\n  "data": { "id": "chg_...", "amount": 5000, "currency": "UGX" }\n}`}</pre>
      </Card>
    </div>
    <Card className="p-4 mt-6">
      <h3 className="font-semibold">SDKs (mock)</h3>
      <p className="text-sm text-gray-600">Use the REST API directly or a thin SDK. This demo stubs responses for UI testing.</p>
      <div className="mt-2 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
        <code className="rounded-xl border p-3 bg-gray-50">npm i @paylinkafrica/js</code>
        <code className="rounded-xl border p-3 bg-gray-50">pip install paylinkafrica</code>
        <code className="rounded-xl border p-3 bg-gray-50">go get github.com/paylinkafrica/sdk</code>
      </div>
    </Card>
  </Container>
);

/*************************
 * Company Page (About, Pricing, Security) – section links
 *************************/
const CompanyPage = () => (
  <Container>
    <SectionHeader title="Company" subtitle="About · Pricing · Security" />
    <nav className="flex flex-wrap gap-2 mb-4 text-sm">
      <a href="#/company#about" className="px-3 py-1.5 rounded-xl border">About</a>
      <a href="#/company#pricing" className="px-3 py-1.5 rounded-xl border">Pricing</a>
      <a href="#/company#security" className="px-3 py-1.5 rounded-xl border">Security</a>
    </nav>

    <Card className="p-6" id="about">
      <h3 className="font-semibold">About</h3>
      <p className="text-sm text-gray-600 mt-2">We’re on a mission to make mobile‑money payments as easy as sharing a link—across networks and borders.</p>
    </Card>

    <Card className="p-6 mt-6" id="pricing">
      <h3 className="font-semibold">Pricing (mock)</h3>
      <div className="grid md:grid-cols-3 gap-4 mt-3">
        {[
          { name: "Starter", fee: "1.9% + flat", features: ["PayLinks", "QR checkout", "Email receipts"] },
          { name: "Growth", fee: "1.5% + flat", features: ["All Starter", "Webhooks", "Analytics", "Priority support"] },
          { name: "Scale", fee: "Custom", features: ["Volume pricing", "Sandbox keys", "Dedicated success"] },
        ].map(t => (
          <div key={t.name} className="rounded-2xl border p-4">
            <div className="font-semibold">{t.name}</div>
            <div className="text-2xl font-bold mt-1">{t.fee}</div>
            <ul className="mt-2 text-sm text-gray-700 space-y-1">
              {t.features.map(f => <li key={f} className="flex items-start gap-2"><CheckCircle2 size={16}/>{f}</li>)}
            </ul>
            <a href="#/pay#create" className="mt-3 inline-block px-3 py-2 rounded-xl bg-black text-white text-sm">Get started</a>
          </div>
        ))}
      </div>
    </Card>

    <Card className="p-6 mt-6" id="security">
      <h3 className="font-semibold">Security & Compliance (frontend demo)</h3>
      <ul className="text-sm text-gray-700 list-disc pl-6 mt-2">
        <li>Role-based UI access (admin vs operator paths)</li>
        <li>KYC flow (see <a className="underline" href="#/settings#kyc">Settings → KYC</a>)</li>
        <li>Webhook signature verification (demo in <a className="underline" href="#/developers">Developers</a>)</li>
      </ul>
    </Card>
  </Container>
);

/*************************
 * Settings (includes KYC section link)
 *************************/
const SettingsPage = () => (
  <Container>
    <SectionHeader title="Settings" subtitle="Payouts, notifications, and KYC"></SectionHeader>
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="p-5">
        <h3 className="font-semibold">Payout Destination</h3>
        <div className="mt-3 grid gap-2 text-sm">
          <label>Wallet / Bank</label>
          <select className="rounded-xl border p-2">
            <option>MTN MoMo (+256•••000)</option>
            <option>Airtel Money (+256•••111)</option>
            <option>Bank: Stanbic (•••4729)</option>
          </select>
          <button className="mt-3 px-3 py-2 rounded-xl bg-black text-white w-max">Save</button>
        </div>
      </Card>
      <Card className="p-5" id="kyc">
        <h3 className="font-semibold">KYC</h3>
        <p className="text-sm text-gray-600">Complete verification to unlock higher limits.</p>
        <KycWizard />
      </Card>
      <Card className="p-5 lg:col-span-2">
        <h3 className="font-semibold">Notifications</h3>
        <div className="mt-3 flex items-center gap-3 text-sm">
          <input id="emailn" type="checkbox" className="w-4 h-4" defaultChecked />
          <label htmlFor="emailn">Email receipts</label>
        </div>
        <div className="mt-2 flex items-center gap-3 text-sm">
          <input id="webhooks" type="checkbox" className="w-4 h-4" defaultChecked />
          <label htmlFor="webhooks">Webhook events</label>
        </div>
      </Card>
    </div>
  </Container>
);

const KycWizard = () => {
  const [step, setStep] = useState(1);
  return (
    <div className="mt-3">
      <ol className="list-decimal pl-5 space-y-3 text-sm">
        <li className={step>=1?"font-semibold":""}>Personal Info <Badge>{step>1?"Done":"Step 1"}</Badge></li>
        <li className={step>=2?"font-semibold":""}>Identity Document <Badge>{step>2?"Done":"Step 2"}</Badge></li>
        <li className={step>=3?"font-semibold":""}>Business Details <Badge>{step>3?"Done":"Step 3"}</Badge></li>
        <li className={step>=4?"font-semibold":""}>Wallet/Bank for Payouts <Badge>{step>4?"Done":"Step 4"}</Badge></li>
      </ol>
      <div className="mt-4 flex gap-2">
        {step < 4 ? (
          <button onClick={()=>setStep(step+1)} className="px-4 py-2 rounded-xl bg-black text-white">Continue</button>
        ) : (
          <button className="px-4 py-2 rounded-xl bg-green-600 text-white">Submit for Review</button>
        )}
        {step>1 && <button onClick={()=>setStep(step-1)} className="px-4 py-2 rounded-xl border">Back</button>}
      </div>
      <p className="text-xs text-gray-500 mt-3">This is a demo. In production, documents are encrypted at rest & in transit.</p>
    </div>
  );
};

/*************************
 * App Root
 *************************/
export default function App() {
  const { path, navigate } = useHashRoute();
  useEffect(() => { if (!window.location.hash) navigate("/"); }, []);
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <TopBar current={path} navigate={navigate} />
      {path === "/" && <HomePage navigate={navigate} />}
      {path === "/product" && <ProductPage />}
      {path === "/pay" && <PayPage />}
      {path === "/dashboard" && <DashboardPage />}
      {path === "/developers" && <DevelopersPage />}
      {path === "/company" && <CompanyPage />}
      {path === "/settings" && <SettingsPage />}
      <footer className="py-10 text-center text-xs text-gray-500">© {new Date().getFullYear()} PayLink Africa · Frontend demo only</footer>
    </div>
  );
}
