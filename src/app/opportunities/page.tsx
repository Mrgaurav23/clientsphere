"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness, Plus, Search, ArrowLeft, X,
  TrendingUp, DollarSign, Target, CalendarDays
} from "lucide-react";

type Opportunity = {
  id: number;
  title: string;
  company: string;
  amount: number;
  stage: string;
  probability: number;
  expectedCloseDate: string;
};

const stages = [
  "Prospecting",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
];

const stageStyle: Record<string, string> = {
  Prospecting: "bg-blue-50 text-blue-700",
  Qualification: "bg-violet-50 text-violet-700",
  Proposal: "bg-amber-50 text-amber-700",
  Negotiation: "bg-orange-50 text-orange-700",
  Won: "bg-emerald-50 text-emerald-700",
  Lost: "bg-red-50 text-red-700",
};

export default function OpportunitiesPage() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [amount, setAmount] = useState("");
  const [stage, setStage] = useState("Prospecting");
  const [probability, setProbability] = useState("30");
  const [closeDate, setCloseDate] = useState("");

  async function loadOpportunities() {
    try {
      setLoading(true);
      const response = await fetch("/api/opportunities");
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error();
      setItems(result.data);
    } catch {
      alert("Unable to load opportunities.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOpportunities();
  }, []);

  async function addOpportunity(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const response = await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          company,
          amount: Number(amount),
          stage,
          probability: Number(probability),
          expectedCloseDate: closeDate,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message || "Unable to create opportunity.");
        return;
      }

      setTitle("");
      setCompany("");
      setAmount("");
      setStage("Prospecting");
      setProbability("30");
      setCloseDate("");
      setShowModal(false);
      await loadOpportunities();
    } catch {
      alert("Server connection failed.");
    }
  }

  const filtered = items.filter(item => {
    const matchesSearch = `${item.title} ${item.company}`
      .toLowerCase().includes(search.toLowerCase());
    const matchesStage = filter === "All" || item.stage === filter;
    return matchesSearch && matchesStage;
  });

  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const weighted = items.reduce(
    (sum, item) => sum + item.amount * item.probability / 100, 0
  );

  const won = items.filter(item => item.stage === "Won").length;

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600">
          <ArrowLeft size={17}/> Back to Dashboard
        </Link>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BriefcaseBusiness className="text-indigo-600"/>
              <h1 className="text-2xl font-bold">Opportunities</h1>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Manage deals and monitor your sales pipeline.
            </p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            <Plus size={17}/> Add Opportunity
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Opportunities", value: items.length, icon: Target },
            { label: "Pipeline Value", value: `$${total.toLocaleString()}`, icon: DollarSign },
            { label: "Weighted Value", value: `$${weighted.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, icon: TrendingUp },
            { label: "Deals Won", value: won, icon: BriefcaseBusiness },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{label}</p>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><Icon size={19}/></div>
              </div>
              <p className="mt-3 text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold">Sales Deals</h2>
              <p className="mt-1 text-xs text-slate-400">All opportunities and their current stages</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <Search size={15} className="text-slate-400"/>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deals..." className="w-36 text-sm outline-none"/>
              </div>
              <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none">
                <option>All</option>
                {stages.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <p className="p-10 text-center text-slate-400">Loading opportunities...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Opportunity</th>
                    <th className="px-5 py-4">Company</th>
                    <th className="px-5 py-4">Deal Value</th>
                    <th className="px-5 py-4">Stage</th>
                    <th className="px-5 py-4">Probability</th>
                    <th className="px-5 py-4">Expected Close</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold">{item.title}</td>
                      <td className="px-5 py-4 text-slate-600">{item.company}</td>
                      <td className="px-5 py-4 font-semibold">${item.amount.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${stageStyle[item.stage] || "bg-slate-100 text-slate-600"}`}>
                          {item.stage}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-indigo-500" style={{ width: `${item.probability}%` }}/>
                          </div>
                          <span className="text-xs text-slate-500">{item.probability}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        <span className="flex items-center gap-2"><CalendarDays size={15}/>{item.expectedCloseDate || "Not set"}</span>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} className="p-10 text-center text-slate-400">No opportunities found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
            Showing {filtered.length} of {items.length} opportunities
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">New Opportunity</h2>
                <p className="mt-1 text-xs text-slate-400">Enter deal information.</p>
              </div>
              <button onClick={() => setShowModal(false)}><X/></button>
            </div>
            <form onSubmit={addOpportunity} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Opportunity Title *</label>
                <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="e.g. Software Subscription"/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Company *</label>
                <input required value={company} onChange={e => setCompany(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="Company name"/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Deal Amount ($) *</label>
                <input required type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="25000"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Stage</label>
                  <select value={stage} onChange={e => setStage(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm">
                    {stages.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Probability (%)</label>
                  <input type="number" min="0" max="100" value={probability} onChange={e => setProbability(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm"/>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Expected Close Date</label>
                <input type="date" value={closeDate} onChange={e => setCloseDate(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm"/>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-4 py-2.5 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Create Deal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
