"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, Building2, BriefcaseBusiness, CheckSquare,
  ChartNoAxesCombined, Settings, Search, Bell, Plus, ArrowUpRight,
  ArrowDownRight, MoreHorizontal, CalendarDays, Clock, Menu, X,
  Mail, Phone, CircleUserRound, Filter, ChevronDown
} from "lucide-react";
import Link from "next/link";

const leads = [
  { name: "Olivia Rhye", email: "olivia@untitledui.com", company: "Untitled UI", source: "Website", status: "New", value: "$12,000", initials: "OR", color: "bg-violet-100 text-violet-700" },
  { name: "Phoenix Baker", email: "phoenix@acme.com", company: "Acme Inc.", source: "Referral", status: "Contacted", value: "$8,500", initials: "PB", color: "bg-blue-100 text-blue-700" },
  { name: "Lana Steiner", email: "lana@catalog.com", company: "Catalog", source: "LinkedIn", status: "Qualified", value: "$15,200", initials: "LS", color: "bg-pink-100 text-pink-700" },
  { name: "Demi Wilkinson", email: "demi@layers.com", company: "Layers", source: "Website", status: "New", value: "$6,400", initials: "DW", color: "bg-amber-100 text-amber-700" },
  { name: "Candice Wu", email: "candice@circooles.com", company: "Circooles", source: "Campaign", status: "Qualified", value: "$21,000", initials: "CW", color: "bg-emerald-100 text-emerald-700" },
];

const pipeline = [
  { name: "New Leads", count: 24, amount: "$48,500", color: "bg-blue-500", width: "35%" },
  { name: "Contacted", count: 18, amount: "$36,200", color: "bg-violet-500", width: "55%" },
  { name: "Qualified", count: 12, amount: "$72,800", color: "bg-amber-500", width: "75%" },
  { name: "Proposal", count: 8, amount: "$94,000", color: "bg-emerald-500", width: "90%" },
];

const activities = [
  { title: "Meeting with Olivia Rhye", detail: "Product demo discussion", time: "10:30 AM", type: "meeting" },
  { title: "Follow-up email sent", detail: "Phoenix Baker · Acme Inc.", time: "11:45 AM", type: "email" },
  { title: "New lead added", detail: "Candice Wu · Circooles", time: "01:15 PM", type: "lead" },
  { title: "Call scheduled", detail: "Lana Steiner · Catalog", time: "03:00 PM", type: "call" },
];

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Leads", icon: Users, href: "/#leads" },
  { label: "Contacts", icon: CircleUserRound, href: "/contacts" },
  { label: "Companies", icon: Building2, href: "/companies" },
  { label: "Opportunities", icon: BriefcaseBusiness, href: "/opportunities" },
  { label: "Activities", icon: CheckSquare, href: "/activities" },
  { label: "Reports", icon: ChartNoAxesCombined, href: "/#reports" },
];

export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [leadList, setLeadList] = useState(leads);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCompany, setNewCompany] = useState("");

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  async function fetchLeads() {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch("/api/leads");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Unable to fetch leads");
      }

      setLeadList(
        result.data.map((lead: any) => ({
          ...lead,
          value: `$${Number(lead.value).toLocaleString("en-US")}`,
          initials: lead.name
            .split(" ")
            .map((x: string) => x[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
          color: "bg-indigo-100 text-indigo-700",
        }))
      );
    } catch (error) {
      setApiError("Unable to connect to Leads API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeads();
  }, []);

  const filteredLeads = leadList.filter((lead) => {
    const matchesSearch = `${lead.name} ${lead.email} ${lead.company}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = status === "All" || lead.status === status;
    return matchesSearch && matchesStatus;
  });

  async function addLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          company: newCompany,
          source: "Manual",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message || "Unable to create lead");
        return;
      }

      await fetchLeads();

      setNewName("");
      setNewEmail("");
      setNewCompany("");
      setShowModal(false);
    } catch {
      alert("Server connection failed.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><BriefcaseBusiness size={22}/></div>
            <div><h1 className="text-xl font-bold tracking-tight">ClientSphere</h1><p className="text-xs text-slate-400">CRM WORKSPACE</p></div>
          </div>
          <button className="lg:hidden" onClick={() => setMobileMenu(false)}><X/></button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
          {navItems.map(({ label, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            onClick={() => {
              setActive(label);
              setMobileMenu(false);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
              active === label
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Icon size={19} />
            {label}
            {label === "Leads" && (
              <span className="ml-auto rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                {leadList.length}
              </span>
            )}
          </Link>
        ))}
        </div>

        <div className="mt-auto p-4">
          <div className="mb-4 rounded-xl bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-indigo-900">Need assistance?</p>
            <p className="mt-1 text-xs leading-5 text-indigo-700">Manage your customer relationships more efficiently.</p>
            <button className="mt-3 text-xs font-semibold text-indigo-700">View help center →</button>
          </div>
          <button onClick={() => setActive("Settings")} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-500 hover:bg-slate-50"><Settings size={19}/> Settings</button>
          <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-600">DR</div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">Deepak Raje</p><p className="text-xs text-slate-400">Administrator</p></div>
            <MoreHorizontal size={20} className="text-slate-400"/>
          </div>
        </div>
      </aside>

      {mobileMenu && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMobileMenu(false)}/>}

      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setMobileMenu(true)}><Menu/></button>
            <div><p className="text-sm text-slate-400">Workspace / {active}</p><h2 className="text-lg font-bold">{active}</h2></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
              <Search size={17} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..." className="w-36 bg-transparent text-sm outline-none"/>
              <span className="text-xs text-slate-400">⌘ K</span>
            </div>
            <button className="relative rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"><Bell size={19}/><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500"/></button>
            <button onClick={() => setShowModal(true)} className="hidden items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 sm:flex"><Plus size={17}/> Add Lead</button>
          </div>
        </header>

        <div className="p-4 md:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div><h2 className="text-2xl font-bold tracking-tight">Good morning, Deepak!</h2><p className="mt-1 text-sm text-slate-500">Here&apos;s what&apos;s happening with your sales today.</p></div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"><CalendarDays size={17}/> Last 30 days <ChevronDown size={15}/></div>
          </div>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { title: "Total Leads", value: leadList.length + 124, change: "+12.5%", up: true, icon: Users, color: "bg-blue-50 text-blue-600" },
              { title: "Total Contacts", value: "1,284", change: "+8.2%", up: true, icon: CircleUserRound, color: "bg-violet-50 text-violet-600" },
              { title: "Active Deals", value: "48", change: "+4.6%", up: true, icon: BriefcaseBusiness, color: "bg-amber-50 text-amber-600" },
              { title: "Revenue", value: "$284.5K", change: "-2.4%", up: false, icon: ChartNoAxesCombined, color: "bg-emerald-50 text-emerald-600" },
            ].map(({ title, value, change, up, icon: Icon, color }) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{title}</span><div className={`rounded-lg p-2.5 ${color}`}><Icon size={19}/></div></div>
                <div className="mt-4 flex items-end justify-between"><h3 className="text-2xl font-bold">{value}</h3><span className={`flex items-center gap-1 text-xs font-semibold ${up ? "text-emerald-600" : "text-red-500"}`}>{up ? <ArrowUpRight size={15}/> : <ArrowDownRight size={15}/ >}{change}</span></div>
                <p className="mt-1 text-xs text-slate-400">Compared to last month</p>
              </div>
            ))}
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3">
              <div className="flex items-center justify-between"><div><h3 className="font-bold">Sales Pipeline</h3><p className="mt-1 text-xs text-slate-400">Track your opportunities by stage</p></div><button className="rounded-lg border border-slate-200 p-2 text-slate-500"><MoreHorizontal size={19}/></button></div>
              <div className="mt-7 space-y-6">
                {pipeline.map(item => <div key={item.name}><div className="mb-2 flex items-center justify-between text-sm"><div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${item.color}`}/><span className="font-medium">{item.name}</span><span className="text-xs text-slate-400">({item.count})</span></div><span className="font-semibold">{item.amount}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${item.color}`} style={{ width: item.width }}/></div></div>)}
              </div>
              <div className="mt-7 flex justify-between border-t border-slate-100 pt-4"><div><p className="text-xs text-slate-400">Total pipeline value</p><p className="mt-1 text-xl font-bold">$251,500</p></div><button onClick={() => setActive("Opportunities")} className="text-sm font-semibold text-indigo-600">View pipeline →</button></div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between"><div><h3 className="font-bold">Recent Activities</h3><p className="mt-1 text-xs text-slate-400">Latest team updates</p></div><button onClick={() => setActive("Activities")} className="text-xs font-semibold text-indigo-600">View all</button></div>
              <div className="mt-5 space-y-5">
                {activities.map((item, i) => <div key={item.title} className="flex gap-3"><div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${i % 2 === 0 ? "bg-indigo-50 text-indigo-600" : "bg-emerald-50 text-emerald-600"}`}>{item.type === "email" ? <Mail size={17}/> : item.type === "call" ? <Phone size={17}/> : item.type === "meeting" ? <CalendarDays size={17}/> : <Users size={17}/>}</div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{item.title}</p><p className="mt-0.5 text-xs text-slate-400">{item.detail}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock size={12}/>{item.time}</p></div></div>)}
              </div>
            </div>
          </section>

          <section id="leads" className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div><h3 className="font-bold">Recent Leads</h3><p className="mt-1 text-xs text-slate-400">Manage and track your potential customers</p></div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 md:hidden"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="w-24 text-xs outline-none"/></div>
                <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"><option>All</option><option>New</option><option>Contacted</option><option>Qualified</option></select>
                <button className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium"><Filter size={14}/> Filter</button>
                <button onClick={() => setShowModal(true)} className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white sm:hidden"><Plus size={15}/> Add</button>
              </div>
            </div>
            {loading && (
              <p className="p-5 text-sm text-slate-500">
                Loading leads...
              </p>
            )}

            {apiError && (
              <p className="p-5 text-sm text-red-600">
                {apiError}
                <button onClick={fetchLeads} className="ml-2 underline">
                  Retry
                </button>
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400"><tr><th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Company</th><th className="px-5 py-3 font-medium">Source</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Deal Value</th><th className="px-5 py-3"/></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map(lead => <tr key={lead.email} className="hover:bg-slate-50/70"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${lead.color}`}>{lead.initials}</div><div><p className="font-semibold">{lead.name}</p><p className="text-xs text-slate-400">{lead.email}</p></div></div></td><td className="px-5 py-4 font-medium text-slate-600">{lead.company}</td><td className="px-5 py-4 text-slate-500">{lead.source}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${lead.status === "New" ? "bg-blue-50 text-blue-700" : lead.status === "Qualified" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{lead.status}</span></td><td className="px-5 py-4 font-semibold">{lead.value}</td><td className="px-5 py-4 text-right"><button className="text-slate-400 hover:text-slate-700"><MoreHorizontal size={19}/></button></td></tr>)}
                  {filteredLeads.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">No matching leads found.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-xs text-slate-400"><span>Showing {filteredLeads.length} of {leadList.length} leads</span><button onClick={() => setActive("Leads")} className="font-semibold text-indigo-600">View all leads →</button></div>
          </section>
        </div>
      </main>

      {showModal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <div className="mb-5 flex items-center justify-between"><div><h3 className="text-lg font-bold">Add New Lead</h3><p className="mt-1 text-xs text-slate-400">Enter the new lead details below.</p></div><button onClick={() => setShowModal(false)} className="rounded-lg p-2 hover:bg-slate-100"><X size={19}/></button></div>
          <form onSubmit={addLead} className="space-y-4">
            <div><label className="mb-1.5 block text-sm font-medium">Full Name *</label><input required value={newName} onChange={e => setNewName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Enter full name"/></div>
            <div><label className="mb-1.5 block text-sm font-medium">Email Address *</label><input required type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="name@company.com"/></div>
            <div><label className="mb-1.5 block text-sm font-medium">Company</label><input value={newCompany} onChange={e => setNewCompany(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Company name"/></div>
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium">Cancel</button><button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Create Lead</button></div>
          </form>
        </div>
      </div>}
    </div>
  );
}
