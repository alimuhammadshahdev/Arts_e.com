import { useState, useMemo, useEffect, useRef } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Users, UserCog, MessageSquare,
  HelpCircle, Settings, Search, Bell, Menu, X, Plus, Pencil, Trash2, Filter,
  Download, ChevronDown, LogOut, Check, AlertTriangle, TrendingUp, DollarSign,
  Clock, Truck, CheckCircle2, XCircle, Eye, Upload, Star, Save, RefreshCw,
  Mail, Phone, MapPin, CreditCard, Tag, Boxes, Image as ImageIcon,
} from "lucide-react";

/* ============================================================
   Types
   ============================================================ */
type Section = "dashboard" | "products" | "orders" | "customers" | "employees" | "feedback" | "faq" | "settings";

type Product = {
  id: string; name: string; category: string; price: number; stock: number;
  status: "In Stock" | "Low Stock" | "Out of Stock"; image: string; description: string;
};

type Order = {
  id: string; customer: string; date: string; total: number;
  payment: "Credit Card" | "Cheque" | "VPP";
  status: "Pending" | "Processing" | "Dispatched" | "Delivered" | "Cancelled"; items: number;
};

type Customer = {
  id: string; name: string; email: string; phone: string; orders: number;
  spent: number; joined: string; status: "Active" | "Inactive";
};

type Employee = {
  id: string; name: string; email: string; role: "Admin" | "Employee";
  phone: string; joined: string; status: "Active" | "Inactive";
};

type Feedback = {
  id: string; customer: string; subject: string; rating: number; date: string;
  status: "New" | "Read" | "Resolved";
};

type FAQ = { id: string; question: string; answer: string; category: string };

type BrandSettings = {
  brandName: string; tagline: string; logoText: string; logoColor: string;
  primaryColor: string; supportEmail: string; supportPhone: string; address: string;
  currency: string; freeShippingThreshold: number; taxRate: number;
  announcementBar: string; announcementEnabled: boolean;
};

/* ============================================================
   Mock Data
   ============================================================ */
const seedProducts: Product[] = [
  { id: "AR-10001", name: "Handmade Greeting Card Set", category: "Greeting Cards", price: 12.99, stock: 142, status: "In Stock", image: "https://images.pexels.com/photos/3194362/pexels-photo-3194362.jpeg?auto=compress&cs=tinysrgb&w=200", description: "Pack of 10 assorted handmade greeting cards for all occasions." },
  { id: "AR-10002", name: "Vintage Leather Wallet", category: "Wallets", price: 34.99, stock: 23, status: "Low Stock", image: "https://images.pexels.com/photos/2079246/pexels-photo-2079246.jpeg?auto=compress&cs=tinysrgb&w=200", description: "Genuine leather bi-fold wallet with card slots." },
  { id: "AR-10003", name: "Canvas Hand Bag", category: "Hand Bags", price: 28.5, stock: 67, status: "In Stock", image: "https://images.pexels.com/photos/904350/pexels-photo-904350.jpeg?auto=compress&cs=tinysrgb&w=200", description: "Sturdy canvas tote bag with cotton straps." },
  { id: "AR-10004", name: "Ceramic Doll Figurine", category: "Dolls", price: 19.99, stock: 0, status: "Out of Stock", image: "https://images.pexels.com/photos/207891/pexels-photo-207891.jpeg?auto=compress&cs=tinysrgb&w=200", description: "Hand-painted ceramic doll, 6 inches tall." },
  { id: "AR-10005", name: "Art Sketch File Folder", category: "Files", price: 8.75, stock: 210, status: "In Stock", image: "https://images.pexels.com/photos/5779655/pexels-photo-5779655.jpeg?auto=compress&cs=tinysrgb&w=200", description: "A4 ring binder file with 20 clear pockets." },
  { id: "AR-10006", name: "Gift Article Combo Pack", category: "Gift Articles", price: 45.0, stock: 18, status: "Low Stock", image: "https://images.pexels.com/photos/264787/pexels-photo-264787.jpeg?auto=compress&cs=tinysrgb&w=200", description: "Curated gift combo with mug, diary and pen." },
  { id: "AR-10007", name: "Lip Balm Beauty Kit", category: "Beauty", price: 15.25, stock: 95, status: "In Stock", image: "https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=200", description: "Set of 4 natural lip balms." },
  { id: "AR-10008", name: "Watercolor Art Set", category: "Arts", price: 52.0, stock: 31, status: "In Stock", image: "https://images.pexels.com/photos/1762851/pexels-photo-1762851.jpeg?auto=compress&cs=tinysrgb&w=200", description: "24-color watercolor palette with brushes." },
];

const seedOrders: Order[] = [
  { id: "1-AR10001-00000012", customer: "Priya Sharma", date: "2026-07-15", total: 47.98, payment: "Credit Card", status: "Processing", items: 3 },
  { id: "3-AR10003-00000013", customer: "Rahul Verma", date: "2026-07-15", total: 28.5, payment: "VPP", status: "Pending", items: 1 },
  { id: "1-AR10002-00000014", customer: "Ananya Iyer", date: "2026-07-14", total: 34.99, payment: "Credit Card", status: "Delivered", items: 1 },
  { id: "2-AR10005-00000015", customer: "Karthik Rao", date: "2026-07-14", total: 17.5, payment: "Cheque", status: "Dispatched", items: 2 },
  { id: "1-AR10008-00000016", customer: "Meera Nair", date: "2026-07-13", total: 52.0, payment: "Credit Card", status: "Delivered", items: 1 },
  { id: "3-AR10001-00000017", customer: "Vikram Singh", date: "2026-07-13", total: 12.99, payment: "VPP", status: "Cancelled", items: 1 },
];

const seedCustomers: Customer[] = [
  { id: "CUST-001", name: "Priya Sharma", email: "priya.s@email.com", phone: "+91 98765 43210", orders: 14, spent: 482.5, joined: "2025-11-02", status: "Active" },
  { id: "CUST-002", name: "Rahul Verma", email: "rahul.v@email.com", phone: "+91 98220 11234", orders: 6, spent: 171.0, joined: "2026-01-18", status: "Active" },
  { id: "CUST-003", name: "Ananya Iyer", email: "ananya.i@email.com", phone: "+91 99001 22345", orders: 22, spent: 934.75, joined: "2025-08-11", status: "Active" },
  { id: "CUST-004", name: "Karthik Rao", email: "karthik.r@email.com", phone: "+91 91234 56780", orders: 3, spent: 52.5, joined: "2026-03-22", status: "Inactive" },
  { id: "CUST-005", name: "Meera Nair", email: "meera.n@email.com", phone: "+91 93456 77890", orders: 9, spent: 287.0, joined: "2025-12-09", status: "Active" },
];

const seedEmployees: Employee[] = [
  { id: "EMP-001", name: "Roshan (Admin)", email: "admin@arts.com", role: "Admin", phone: "+91 90000 11111", joined: "2025-01-01", status: "Active" },
  { id: "EMP-002", name: "Suresh Kumar", email: "suresh@arts.com", role: "Employee", phone: "+91 90000 22222", joined: "2025-04-15", status: "Active" },
  { id: "EMP-003", name: "Deepa Rani", email: "deepa@arts.com", role: "Employee", phone: "+91 90000 33333", joined: "2025-09-20", status: "Active" },
];

const seedFeedback: Feedback[] = [
  { id: "FB-001", customer: "Priya Sharma", subject: "Loved the packaging!", rating: 5, date: "2026-07-15", status: "New" },
  { id: "FB-002", customer: "Karthik Rao", subject: "Delivery was late", rating: 3, date: "2026-07-14", status: "Read" },
  { id: "FB-003", customer: "Meera Nair", subject: "Great product quality", rating: 5, date: "2026-07-13", status: "Resolved" },
  { id: "FB-004", customer: "Vikram Singh", subject: "Wrong item dispatched", rating: 2, date: "2026-07-13", status: "New" },
];

const seedFAQs: FAQ[] = [
  { id: "FAQ-001", question: "How can I track my order?", answer: "Once your order is dispatched, you'll receive a tracking link via email and SMS.", category: "Orders" },
  { id: "FAQ-002", question: "What is the return policy?", answer: "You can return or replace a product within 7 days of delivery for a full refund.", category: "Returns" },
  { id: "FAQ-003", question: "Which payment methods are accepted?", answer: "We accept Credit Cards, Cheque, and VPP (cash on delivery).", category: "Payments" },
  { id: "FAQ-004", question: "Do I need to register to browse products?", answer: "No, you can browse products without registering. Registration is only required to place an order.", category: "Account" },
];

const defaultBrand: BrandSettings = {
  brandName: "Arts", tagline: "Stationery, Gifts & Lifestyle", logoText: "A", logoColor: "#2563eb",
  primaryColor: "#2563eb", supportEmail: "support@arts.com", supportPhone: "+91 90000 00000",
  address: "12 Brigade Road, Bengaluru, India", currency: "$", freeShippingThreshold: 50, taxRate: 5,
  announcementBar: "Free shipping on orders over $50 — shop now!", announcementEnabled: true,
};

/* ============================================================
   Helpers
   ============================================================ */
const statusColor = (status: string): string => {
  switch (status) {
    case "In Stock": case "Active": case "Delivered": case "Resolved": return "bg-emerald-50 text-emerald-700";
    case "Low Stock": case "Processing": case "Read": return "bg-amber-50 text-amber-700";
    case "Out of Stock": case "Cancelled": return "bg-rose-50 text-rose-700";
    case "Pending": case "New": return "bg-blue-50 text-blue-700";
    case "Dispatched": return "bg-violet-50 text-violet-700";
    case "Inactive": return "bg-slate-100 text-slate-600";
    default: return "bg-slate-100 text-slate-600";
  }
};
const fmtMoney = (n: number, cur = "$") => `${cur}${n.toFixed(2)}`;

/* ============================================================
   App
   ============================================================ */
export default function App() {
  const [section, setSection] = useState<Section>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [brand, setBrand] = useState<BrandSettings>(defaultBrand);

  const nav: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "customers", label: "Customers", icon: Users },
    { id: "employees", label: "Employees", icon: UserCog },
    { id: "feedback", label: "Feedback", icon: MessageSquare },
    { id: "faq", label: "FAQs", icon: HelpCircle },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar nav={nav} active={section} onNavigate={(s) => { setSection(s); setSidebarOpen(false); }} open={sidebarOpen} onClose={() => setSidebarOpen(false)} brand={brand} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar brand={brand} section={section} onMenu={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto scroll-thin px-4 py-6 md:px-8">
          <div className="mx-auto max-w-7xl animate-fade-in" key={section}>
            {section === "dashboard" && <DashboardView brand={brand} />}
            {section === "products" && <ProductsView brand={brand} />}
            {section === "orders" && <OrdersView brand={brand} />}
            {section === "customers" && <CustomersView brand={brand} />}
            {section === "employees" && <EmployeesView brand={brand} />}
            {section === "feedback" && <FeedbackView />}
            {section === "faq" && <FAQView />}
            {section === "settings" && <SettingsView brand={brand} setBrand={setBrand} />}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ============================================================
   Sidebar
   ============================================================ */
function Sidebar({ nav, active, onNavigate, open, onClose, brand }: {
  nav: { id: Section; label: string; icon: typeof LayoutDashboard }[];
  active: Section; onNavigate: (id: Section) => void; open: boolean; onClose: () => void; brand: BrandSettings;
}) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold text-white shadow-sm" style={{ backgroundColor: brand.logoColor }}>{brand.logoText}</div>
          <div className="min-w-0"><p className="truncate text-base font-bold text-slate-800">{brand.brandName}</p><p className="truncate text-xs text-slate-400">{brand.tagline}</p></div>
          <button onClick={onClose} className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto scroll-thin px-3 py-4">
          <p className="px-3.5 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Management</p>
          {nav.map((item) => { const Icon = item.icon; const isActive = active === item.id; return (
            <button key={item.id} onClick={() => onNavigate(item.id)} className={`nav-item w-full ${isActive ? "nav-item-active" : ""}`}>
              <Icon size={18} /><span>{item.label}</span>{isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />}
            </button>
          );})}
        </nav>
        <div className="border-t border-slate-200 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-white">R</div>
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-700">Roshan</p><p className="truncate text-xs text-slate-400">Administrator</p></div>
            <button className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
    </>
  );
}

/* ============================================================
   Topbar
   ============================================================ */
function Topbar({ brand, section, onMenu }: { brand: BrandSettings; section: Section; onMenu: () => void }) {
  const titles: Record<Section, string> = { dashboard: "Dashboard", products: "Products", orders: "Orders", customers: "Customers", employees: "Employees", feedback: "Feedback", faq: "FAQs", settings: "Settings" };
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md md:px-8">
      <button onClick={onMenu} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button>
      <h1 className="hidden text-lg font-bold text-slate-800 sm:block">{titles[section]}</h1>
      <div className="relative ml-auto hidden max-w-sm flex-1 sm:block">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search products, orders, customers..." />
      </div>
      <div className="ml-auto flex items-center gap-2 sm:ml-4">
        <button className="relative rounded-lg p-2.5 text-slate-500 hover:bg-slate-100"><Bell size={18} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" /></button>
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-sm font-bold text-white">R</div>
          <div className="hidden text-left md:block"><p className="text-xs font-semibold text-slate-700">Roshan</p><p className="text-[11px] text-slate-400">Admin</p></div>
        </div>
      </div>
    </header>
  );
}

/* ============================================================
   Dashboard
   ============================================================ */
function DashboardView({ brand }: { brand: BrandSettings }) {
  const stats = [
    { label: "Total Revenue", value: fmtMoney(18420.5, brand.currency), delta: "+12.4%", icon: DollarSign, tone: "text-emerald-600 bg-emerald-50" },
    { label: "Orders", value: "1,284", delta: "+8.1%", icon: ShoppingCart, tone: "text-blue-600 bg-blue-50" },
    { label: "Products", value: "248", delta: "+3", icon: Package, tone: "text-violet-600 bg-violet-50" },
    { label: "Customers", value: "1,024", delta: "+5.2%", icon: Users, tone: "text-amber-600 bg-amber-50" },
  ];
  const recentOrders = seedOrders.slice(0, 5);
  const lowStock = seedProducts.filter((p) => p.status !== "In Stock");
  return (
    <div className="space-y-6">
      <PageHeader title="Welcome back, Roshan" subtitle={`Here's what's happening at ${brand.brandName} today.`} action={<button className="btn-outline"><Download size={16} /> Export Report</button>} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => { const Icon = s.icon; return (
          <div key={s.label} className="card p-5">
            <div className="flex items-start justify-between"><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${s.tone}`}><Icon size={20} /></div><span className="badge bg-emerald-50 text-emerald-600"><TrendingUp size={12} /> {s.delta}</span></div>
            <p className="mt-4 text-2xl font-bold text-slate-800">{s.value}</p><p className="text-sm text-slate-500">{s.label}</p>
          </div>
        );})}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h3 className="font-semibold text-slate-800">Recent Orders</h3><button className="text-sm font-medium text-blue-600 hover:text-blue-700">View all</button></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400"><th className="px-5 py-3 font-semibold">Order ID</th><th className="px-5 py-3 font-semibold">Customer</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 text-right font-semibold">Total</th></tr></thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">{o.id}</td><td className="px-5 py-3 font-medium text-slate-700">{o.customer}</td>
                    <td className="px-5 py-3"><span className={`badge ${statusColor(o.status)}`}>{o.status}</span></td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-800">{fmtMoney(o.total, brand.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h3 className="font-semibold text-slate-800">Stock Alerts</h3><span className="badge bg-amber-50 text-amber-600"><AlertTriangle size={12} /> {lowStock.length}</span></div>
          <div className="space-y-3 p-5">{lowStock.map((p) => (<div key={p.id} className="flex items-center gap-3"><img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-700">{p.name}</p><p className="text-xs text-slate-400">{p.id}</p></div><span className={`badge ${statusColor(p.status)}`}>{p.stock} left</span></div>))}</div>
        </div>
      </div>
      <div className="card p-5">
        <h3 className="mb-4 font-semibold text-slate-800">Order Status Overview</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[{ label: "Pending", icon: Clock, tone: "text-blue-600 bg-blue-50", count: 2 }, { label: "Processing", icon: RefreshCw, tone: "text-amber-600 bg-amber-50", count: 2 }, { label: "Dispatched", icon: Truck, tone: "text-violet-600 bg-violet-50", count: 1 }, { label: "Delivered", icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-50", count: 2 }, { label: "Cancelled", icon: XCircle, tone: "text-rose-600 bg-rose-50", count: 1 }].map((s) => { const Icon = s.icon; return (
            <div key={s.label} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><div className={`flex h-10 w-10 items-center justify-center rounded-lg ${s.tone}`}><Icon size={18} /></div><div><p className="text-lg font-bold text-slate-800">{s.count}</p><p className="text-xs text-slate-500">{s.label}</p></div></div>
          );})}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Products
   ============================================================ */
function ProductsView({ brand }: { brand: BrandSettings }) {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [search, setSearch] = useState(""); const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false); const [editing, setEditing] = useState<Product | null>(null);
  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  const filtered = products.filter((p) => (p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase())) && (filter === "All" || p.category === filter));
  const del = (id: string) => setProducts(products.filter((p) => p.id !== id));
  const save = (p: Product) => { setProducts(products.find((x) => x.id === p.id) ? products.map((x) => (x.id === p.id ? p : x)) : [p, ...products]); setModalOpen(false); };
  return (
    <div className="space-y-6">
      <PageHeader title="Products" subtitle={`${products.length} products in your catalog`} action={<button className="btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={16} /> Add Product</button>} />
      <div className="card flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search by name or product ID..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <div className="flex items-center gap-2 overflow-x-auto scroll-thin"><Filter size={16} className="shrink-0 text-slate-400" />{categories.map((c) => <button key={c} onClick={() => setFilter(c)} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${filter === c ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{c}</button>)}</div>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100 bg-slate-50/50 text-left text-xs uppercase tracking-wide text-slate-400"><th className="px-5 py-3.5 font-semibold">Product</th><th className="px-5 py-3.5 font-semibold">ID</th><th className="px-5 py-3.5 font-semibold">Category</th><th className="px-5 py-3.5 font-semibold">Price</th><th className="px-5 py-3.5 font-semibold">Stock</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><img src={p.image} alt={p.name} className="h-11 w-11 rounded-lg object-cover" /><div className="min-w-0"><p className="font-medium text-slate-700">{p.name}</p><p className="truncate text-xs text-slate-400">{p.description}</p></div></div></td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{p.id}</td><td className="px-5 py-3 text-slate-600">{p.category}</td>
                  <td className="px-5 py-3 font-semibold text-slate-800">{fmtMoney(p.price, brand.currency)}</td><td className="px-5 py-3 text-slate-600">{p.stock}</td>
                  <td className="px-5 py-3"><span className={`badge ${statusColor(p.status)}`}>{p.status}</span></td>
                  <td className="px-5 py-3"><div className="flex items-center justify-end gap-1"><button onClick={() => { setEditing(p); setModalOpen(true); }} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><Pencil size={15} /></button><button onClick={() => del(p.id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="py-16 text-center"><Package size={40} className="mx-auto text-slate-300" /><p className="mt-3 text-slate-500">No products found</p></div>}
      </div>
      {modalOpen && <ProductModal product={editing} onClose={() => setModalOpen(false)} onSave={save} />}
    </div>
  );
}

function ProductModal({ product, onClose, onSave }: { product: Product | null; onClose: () => void; onSave: (p: Product) => void }) {
  const [form, setForm] = useState<Product>(product ?? { id: `AR-${Math.floor(10000 + Math.random() * 89999)}`, name: "", category: "", price: 0, stock: 0, status: "In Stock", image: "https://images.pexels.com/photos/264787/pexels-photo-264787.jpeg?auto=compress&cs=tinysrgb&w=200", description: "" });
  const cs = (s: number): Product["status"] => s === 0 ? "Out of Stock" : s < 30 ? "Low Stock" : "In Stock";
  return (
    <Modal title={product ? "Edit Product" : "Add Product"} onClose={onClose}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2"><label className="label">Product Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Handmade Greeting Card" /></div>
        <div><label className="label">Product ID</label><input className="input" value={form.id} disabled /></div>
        <div><label className="label">Category</label><input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Greeting Cards" /></div>
        <div><label className="label">Price ($)</label><input type="number" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
        <div><label className="label">Stock</label><input type="number" className="input" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
        <div className="md:col-span-2"><label className="label">Image URL</label><input className="input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></div>
        <div className="md:col-span-2"><label className="label">Description</label><textarea className="input min-h-[80px] resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short product description..." /></div>
      </div>
      <div className="mt-6 flex justify-end gap-3"><button className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={() => onSave({ ...form, status: cs(form.stock) })}><Save size={16} /> Save Product</button></div>
    </Modal>
  );
}

/* ============================================================
   Orders
   ============================================================ */
function OrdersView({ brand }: { brand: BrandSettings }) {
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [search, setSearch] = useState(""); const [sf, setSf] = useState("All");
  const [viewing, setViewing] = useState<Order | null>(null);
  const statuses = ["All", "Pending", "Processing", "Dispatched", "Delivered", "Cancelled"];
  const filtered = orders.filter((o) => (o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase())) && (sf === "All" || o.status === sf));
  const advance = (id: string) => { const f: Order["status"][] = ["Pending", "Processing", "Dispatched", "Delivered"]; setOrders(orders.map((o) => { if (o.id !== id) return o; const i = f.indexOf(o.status); return i === -1 || i === f.length - 1 ? o : { ...o, status: f[i + 1] }; })); };
  const cancel = (id: string) => setOrders(orders.map((o) => o.id === id ? { ...o, status: "Cancelled" } : o));
  return (
    <div className="space-y-6">
      <PageHeader title="Orders" subtitle={`${orders.length} orders placed`} />
      <div className="card flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search by order ID or customer..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <div className="flex items-center gap-2 overflow-x-auto scroll-thin">{statuses.map((s) => <button key={s} onClick={() => setSf(s)} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${sf === s ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s}</button>)}</div>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100 bg-slate-50/50 text-left text-xs uppercase tracking-wide text-slate-400"><th className="px-5 py-3.5 font-semibold">Order ID</th><th className="px-5 py-3.5 font-semibold">Customer</th><th className="px-5 py-3.5 font-semibold">Date</th><th className="px-5 py-3.5 font-semibold">Payment</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 text-right font-semibold">Total</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-mono text-xs text-slate-600">{o.id}</td><td className="px-5 py-3 font-medium text-slate-700">{o.customer}</td><td className="px-5 py-3 text-slate-500">{o.date}</td>
                  <td className="px-5 py-3"><span className="inline-flex items-center gap-1.5 text-slate-600"><CreditCard size={13} /> {o.payment}</span></td>
                  <td className="px-5 py-3"><span className={`badge ${statusColor(o.status)}`}>{o.status}</span></td>
                  <td className="px-5 py-3 text-right font-semibold text-slate-800">{fmtMoney(o.total, brand.currency)}</td>
                  <td className="px-5 py-3"><div className="flex items-center justify-end gap-1"><button onClick={() => setViewing(o)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600" title="View"><Eye size={15} /></button>{o.status !== "Delivered" && o.status !== "Cancelled" && <><button onClick={() => advance(o.id)} className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600" title="Advance status"><Check size={15} /></button><button onClick={() => cancel(o.id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" title="Cancel order"><X size={15} /></button></>}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {viewing && (
        <Modal title="Order Details" onClose={() => setViewing(null)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4"><InfoRow label="Order ID" value={viewing.id} mono /><InfoRow label="Date" value={viewing.date} /><InfoRow label="Customer" value={viewing.customer} /><InfoRow label="Items" value={String(viewing.items)} /><InfoRow label="Payment" value={viewing.payment} /><InfoRow label="Status" value={viewing.status} badge /></div>
            <div className="rounded-xl bg-slate-50 p-4"><div className="flex items-center justify-between"><span className="text-sm text-slate-500">Total Amount</span><span className="text-xl font-bold text-slate-800">{fmtMoney(viewing.total, brand.currency)}</span></div></div>
            <div className="rounded-xl border border-slate-200 p-4"><p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Delivery Timeline</p><div className="space-y-2">{["Pending", "Processing", "Dispatched", "Delivered"].map((step, i) => { const flow = ["Pending", "Processing", "Dispatched", "Delivered"]; const ci = flow.indexOf(viewing.status); const done = i <= ci && viewing.status !== "Cancelled"; return (<div key={step} className="flex items-center gap-3"><div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"}`}>{done ? <Check size={14} /> : i + 1}</div><span className={`text-sm ${done ? "font-medium text-slate-700" : "text-slate-400"}`}>{step}</span></div>); })}</div></div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ============================================================
   Customers
   ============================================================ */
function CustomersView({ brand }: { brand: BrandSettings }) {
  const [search, setSearch] = useState(""); const [viewing, setViewing] = useState<Customer | null>(null);
  const filtered = seedCustomers.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader title="Customers" subtitle={`${seedCustomers.length} registered customers`} />
      <div className="card p-4"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} /></div></div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <div key={c.id} className="card p-5">
            <div className="flex items-start justify-between"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 text-base font-bold text-white">{c.name.charAt(0)}</div><div><p className="font-semibold text-slate-800">{c.name}</p><p className="text-xs text-slate-400">{c.id}</p></div></div><span className={`badge ${statusColor(c.status)}`}>{c.status}</span></div>
            <div className="mt-4 space-y-2 text-sm"><p className="flex items-center gap-2 text-slate-500"><Mail size={14} /> {c.email}</p><p className="flex items-center gap-2 text-slate-500"><Phone size={14} /> {c.phone}</p></div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4"><div><p className="text-xs text-slate-400">Orders</p><p className="font-bold text-slate-800">{c.orders}</p></div><div><p className="text-xs text-slate-400">Total Spent</p><p className="font-bold text-slate-800">{fmtMoney(c.spent, brand.currency)}</p></div></div>
            <button onClick={() => setViewing(c)} className="btn-outline btn-sm mt-4 w-full"><Eye size={14} /> View Profile</button>
          </div>
        ))}
      </div>
      {viewing && (
        <Modal title="Customer Profile" onClose={() => setViewing(null)}>
          <div className="space-y-4">
            <div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 text-2xl font-bold text-white">{viewing.name.charAt(0)}</div><div><p className="text-lg font-bold text-slate-800">{viewing.name}</p><p className="text-sm text-slate-400">{viewing.id}</p><span className={`badge mt-1 ${statusColor(viewing.status)}`}>{viewing.status}</span></div></div>
            <div className="grid grid-cols-2 gap-4"><InfoRow label="Email" value={viewing.email} /><InfoRow label="Phone" value={viewing.phone} /><InfoRow label="Joined" value={viewing.joined} /><InfoRow label="Orders" value={String(viewing.orders)} /><InfoRow label="Total Spent" value={fmtMoney(viewing.spent, brand.currency)} /></div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ============================================================
   Employees
   ============================================================ */
function EmployeesView({ brand }: { brand: BrandSettings }) {
  const [employees, setEmployees] = useState<Employee[]>(seedEmployees);
  const [modalOpen, setModalOpen] = useState(false); const [editing, setEditing] = useState<Employee | null>(null);
  const save = (e: Employee) => { setEmployees(employees.find((x) => x.id === e.id) ? employees.map((x) => (x.id === e.id ? e : x)) : [...employees, e]); setModalOpen(false); };
  const del = (id: string) => setEmployees(employees.filter((e) => e.id !== id));
  return (
    <div className="space-y-6">
      <PageHeader title="Employees" subtitle={`${employees.length} team members`} action={<button className="btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={16} /> Add Employee</button>} />
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100 bg-slate-50/50 text-left text-xs uppercase tracking-wide text-slate-400"><th className="px-5 py-3.5 font-semibold">Name</th><th className="px-5 py-3.5 font-semibold">Role</th><th className="px-5 py-3.5 font-semibold">Email</th><th className="px-5 py-3.5 font-semibold">Phone</th><th className="px-5 py-3.5 font-semibold">Joined</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-sm font-bold text-white">{e.name.charAt(0)}</div><span className="font-medium text-slate-700">{e.name}</span></div></td>
                  <td className="px-5 py-3"><span className={`badge ${e.role === "Admin" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{e.role}</span></td>
                  <td className="px-5 py-3 text-slate-600">{e.email}</td><td className="px-5 py-3 text-slate-600">{e.phone}</td><td className="px-5 py-3 text-slate-500">{e.joined}</td>
                  <td className="px-5 py-3"><span className={`badge ${statusColor(e.status)}`}>{e.status}</span></td>
                  <td className="px-5 py-3"><div className="flex items-center justify-end gap-1"><button onClick={() => { setEditing(e); setModalOpen(true); }} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><Pencil size={15} /></button>{e.role !== "Admin" && <button onClick={() => del(e.id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button>}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modalOpen && <EmployeeModal employee={editing} onClose={() => setModalOpen(false)} onSave={save} />}
    </div>
  );
}

function EmployeeModal({ employee, onClose, onSave }: { employee: Employee | null; onClose: () => void; onSave: (e: Employee) => void }) {
  const [form, setForm] = useState<Employee>(employee ?? { id: `EMP-${Math.floor(100 + Math.random() * 900)}`, name: "", email: "", role: "Employee", phone: "", joined: new Date().toISOString().slice(0, 10), status: "Active" });
  return (
    <Modal title={employee ? "Edit Employee" : "Add Employee"} onClose={onClose}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div><label className="label">Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">Employee ID</label><input className="input" value={form.id} disabled /></div>
        <div><label className="label">Email</label><input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div><label className="label">Role</label><select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Employee["role"] })}><option>Employee</option><option>Admin</option></select></div>
        <div><label className="label">Status</label><select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Employee["status"] })}><option>Active</option><option>Inactive</option></select></div>
      </div>
      <div className="mt-6 flex justify-end gap-3"><button className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={() => onSave(form)}><Save size={16} /> Save</button></div>
    </Modal>
  );
}

/* ============================================================
   Feedback
   ============================================================ */
function FeedbackView() {
  const [feedback, setFeedback] = useState<Feedback[]>(seedFeedback);
  const [filter, setFilter] = useState("All"); const filters = ["All", "New", "Read", "Resolved"];
  const filtered = feedback.filter((f) => filter === "All" || f.status === filter);
  const mark = (id: string, status: Feedback["status"]) => setFeedback(feedback.map((f) => (f.id === id ? { ...f, status } : f)));
  return (
    <div className="space-y-6">
      <PageHeader title="Customer Feedback" subtitle={`${feedback.length} messages received`} />
      <div className="flex items-center gap-2 overflow-x-auto scroll-thin">{filters.map((f) => <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${filter === f ? "bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}>{f}</button>)}</div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((f) => (
          <div key={f.id} className="card p-5">
            <div className="flex items-start justify-between"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-rose-400 text-sm font-bold text-white">{f.customer.charAt(0)}</div><div><p className="font-semibold text-slate-800">{f.customer}</p><p className="text-xs text-slate-400">{f.date}</p></div></div><span className={`badge ${statusColor(f.status)}`}>{f.status}</span></div>
            <div className="mt-3 flex items-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={15} className={i < f.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"} />)}</div>
            <p className="mt-3 text-sm text-slate-600">{f.subject}</p>
            <div className="mt-4 flex gap-2">{f.status !== "Read" && <button onClick={() => mark(f.id, "Read")} className="btn-outline btn-sm">Mark Read</button>}{f.status !== "Resolved" && <button onClick={() => mark(f.id, "Resolved")} className="btn-primary btn-sm"><Check size={13} /> Resolve</button>}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   FAQ
   ============================================================ */
function FAQView() {
  const [faqs, setFaqs] = useState<FAQ[]>(seedFAQs);
  const [modalOpen, setModalOpen] = useState(false); const [editing, setEditing] = useState<FAQ | null>(null);
  const save = (f: FAQ) => { setFaqs(faqs.find((x) => x.id === f.id) ? faqs.map((x) => (x.id === f.id ? f : x)) : [...faqs, f]); setModalOpen(false); };
  const del = (id: string) => setFaqs(faqs.filter((f) => f.id !== id));
  return (
    <div className="space-y-6">
      <PageHeader title="FAQ Management" subtitle={`${faqs.length} questions published`} action={<button className="btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={16} /> Add FAQ</button>} />
      <div className="space-y-3">
        {faqs.map((f) => (
          <div key={f.id} className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1"><div className="flex items-center gap-2"><span className="badge bg-blue-50 text-blue-600"><Tag size={11} /> {f.category}</span></div><p className="mt-2 font-semibold text-slate-800">{f.question}</p><p className="mt-1 text-sm text-slate-500">{f.answer}</p></div>
              <div className="flex shrink-0 gap-1"><button onClick={() => { setEditing(f); setModalOpen(true); }} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><Pencil size={15} /></button><button onClick={() => del(f.id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button></div>
            </div>
          </div>
        ))}
      </div>
      {modalOpen && <FAQModal faq={editing} onClose={() => setModalOpen(false)} onSave={save} />}
    </div>
  );
}

function FAQModal({ faq, onClose, onSave }: { faq: FAQ | null; onClose: () => void; onSave: (f: FAQ) => void }) {
  const [form, setForm] = useState<FAQ>(faq ?? { id: `FAQ-${Math.floor(100 + Math.random() * 900)}`, question: "", answer: "", category: "Orders" });
  return (
    <Modal title={faq ? "Edit FAQ" : "Add FAQ"} onClose={onClose}>
      <div className="space-y-4">
        <div><label className="label">Category</label><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Orders</option><option>Returns</option><option>Payments</option><option>Account</option><option>Shipping</option></select></div>
        <div><label className="label">Question</label><input className="input" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></div>
        <div><label className="label">Answer</label><textarea className="input min-h-[100px] resize-none" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} /></div>
      </div>
      <div className="mt-6 flex justify-end gap-3"><button className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={() => onSave(form)}><Save size={16} /> Save</button></div>
    </Modal>
  );
}

/* ============================================================
   Settings
   ============================================================ */
function SettingsView({ brand, setBrand }: { brand: BrandSettings; setBrand: (b: BrandSettings) => void }) {
  const [form, setForm] = useState<BrandSettings>(brand);
  const [saved, setSaved] = useState(false); const fileRef = useRef<HTMLInputElement>(null);
  const save = () => { setBrand(form); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  return (
    <div className="space-y-6">
      <PageHeader title="Website Settings" subtitle="Control your brand identity, contact info, and store configuration." action={<button className="btn-primary" onClick={save}>{saved ? <Check size={16} /> : <Save size={16} />} {saved ? "Saved!" : "Save Changes"}</button>} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-2"><ImageIcon size={18} className="text-blue-600" /><h3 className="font-semibold text-slate-800">Brand Identity</h3></div>
          <div className="mb-5 flex items-center gap-4 rounded-xl bg-slate-50 p-4"><div className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-sm" style={{ backgroundColor: form.logoColor }}>{form.logoText || "A"}</div><div><p className="font-semibold text-slate-800">{form.brandName}</p><p className="text-sm text-slate-500">{form.tagline}</p></div></div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div><label className="label">Brand Name</label><input className="input" value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} /></div>
            <div><label className="label">Tagline</label><input className="input" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
            <div><label className="label">Logo Text (1-2 chars)</label><input className="input" maxLength={2} value={form.logoText} onChange={(e) => setForm({ ...form, logoText: e.target.value })} /></div>
            <div><label className="label">Logo Color</label><div className="flex items-center gap-2"><input type="color" className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200" value={form.logoColor} onChange={(e) => setForm({ ...form, logoColor: e.target.value })} /><input className="input" value={form.logoColor} onChange={(e) => setForm({ ...form, logoColor: e.target.value })} /></div></div>
            <div className="md:col-span-2"><label className="label">Upload Logo Image (optional)</label><div className="flex items-center gap-3"><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={() => {}} /><button className="btn-outline" onClick={() => fileRef.current?.click()}><Upload size={16} /> Choose File</button><span className="text-xs text-slate-400">PNG or SVG recommended</span></div></div>
          </div>
        </div>
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2"><Boxes size={18} className="text-blue-600" /><h3 className="font-semibold text-slate-800">Store Config</h3></div>
          <div className="space-y-4">
            <div><label className="label">Currency Symbol</label><input className="input" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></div>
            <div><label className="label">Free Shipping Threshold</label><input type="number" className="input" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })} /></div>
            <div><label className="label">Tax Rate (%)</label><input type="number" className="input" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} /></div>
            <div><label className="label">Primary Theme Color</label><div className="flex items-center gap-2"><input type="color" className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} /><input className="input" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} /></div></div>
          </div>
        </div>
        <div className="card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-2"><Mail size={18} className="text-blue-600" /><h3 className="font-semibold text-slate-800">Contact Information</h3></div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div><label className="label">Support Email</label><input className="input" value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} /></div>
            <div><label className="label">Support Phone</label><input className="input" value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} /></div>
            <div className="md:col-span-2"><label className="label">Store Address</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </div>
        </div>
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2"><Bell size={18} className="text-blue-600" /><h3 className="font-semibold text-slate-800">Announcement Bar</h3></div>
          <div className="space-y-4">
            <label className="flex items-center gap-3"><input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" checked={form.announcementEnabled} onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })} /><span className="text-sm font-medium text-slate-700">Enable announcement</span></label>
            <div><label className="label">Announcement Text</label><textarea className="input min-h-[70px] resize-none" value={form.announcementBar} onChange={(e) => setForm({ ...form, announcementBar: e.target.value })} disabled={!form.announcementEnabled} /></div>
            {form.announcementEnabled && <div className="rounded-lg bg-blue-50 px-4 py-2.5 text-center text-sm font-medium text-blue-700">{form.announcementBar}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Shared components
   ============================================================ */
function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="text-xl font-bold text-slate-800">{title}</h2>{subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}</div>
      {action && <div>{action}</div>}
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg animate-scale-in">
        <div className="card max-h-[90vh] overflow-y-auto scroll-thin">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h3 className="font-semibold text-slate-800">{title}</h3><button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X size={18} /></button></div>
          <div className="p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, mono, badge }: { label: string; value: string; mono?: boolean; badge?: boolean }) {
  return (
    <div>
      <p className="label">{label}</p>
      {badge ? <span className={`badge ${statusColor(value)}`}>{value}</span> : <p className={`text-sm font-medium text-slate-700 ${mono ? "font-mono text-xs" : ""}`}>{value}</p>}
    </div>
  );
}
