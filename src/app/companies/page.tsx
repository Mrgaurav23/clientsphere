"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2, Plus, Search, ArrowLeft, Globe,
  Users, X, Loader2
} from "lucide-react";

type Company = {
  id: number;
  name: string;
  industry: string;
  website: string;
  employees: number;
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [website, setWebsite] = useState("");
  const [employees, setEmployees] = useState("0");

  async function loadCompanies() {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/companies");
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error();
      setCompanies(result.data);
    } catch {
      setError("Unable to load companies.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCompanies();
  }, []);

  async function addCompany(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const response = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          industry,
          website,
          employees: Number(employees),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message || "Unable to add company.");
        return;
      }

      setName("");
      setIndustry("");
      setWebsite("");
      setEmployees("0");
      setShowModal(false);
      await loadCompanies();
    } catch {
      alert("Server connection failed.");
    }
  }

  const filtered = companies.filter(company =>
    `${company.name} ${company.industry} ${company.website}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600">
          <ArrowLeft size={17}/> Back to Dashboard
        </Link>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="text-indigo-600"/>
              <h1 className="text-2xl font-bold">Companies</h1>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Manage and organize your business accounts.
            </p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            <Plus size={17}/> Add Company
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Companies</p>
            <p className="mt-2 text-2xl font-bold">{companies.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Industries</p>
            <p className="mt-2 text-2xl font-bold">
              {new Set(companies.map(c => c.industry)).size}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Employees</p>
            <p className="mt-2 text-2xl font-bold">
              {companies.reduce((sum, c) => sum + c.employees, 0).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold">Company Directory</h2>
              <p className="mt-1 text-xs text-slate-400">All registered business accounts</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search companies..." className="w-44 text-sm outline-none"/>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-slate-500">
              <Loader2 className="animate-spin"/> Loading companies...
            </div>
          ) : error ? (
            <div className="p-10 text-center text-red-600">{error}
              <button onClick={loadCompanies} className="ml-2 underline">Retry</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Company</th>
                    <th className="px-5 py-4">Industry</th>
                    <th className="px-5 py-4">Website</th>
                    <th className="px-5 py-4">Employees</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map(company => (
                    <tr key={company.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <Building2 size={19}/>
                          </div>
                          <span className="font-semibold">{company.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{company.industry}</td>
                      <td className="px-5 py-4">
                        {company.website ? (
                          <a href={company.website.startsWith("http") ? company.website : `https://${company.website}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-indigo-600 hover:underline">
                            <Globe size={15}/>{company.website}
                          </a>
                        ) : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span className="flex items-center gap-2 text-slate-600">
                          <Users size={15}/>{company.employees}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={4} className="p-10 text-center text-slate-400">No companies found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
            Showing {filtered.length} of {companies.length} companies
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Add New Company</h2>
              <button onClick={() => setShowModal(false)}><X/></button>
            </div>
            <form onSubmit={addCompany} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Company Name *</label>
                <input required value={name} onChange={e => setName(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="Company name"/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Industry</label>
                <input value={industry} onChange={e => setIndustry(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="e.g. Technology"/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Website</label>
                <input value={website} onChange={e => setWebsite(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="company.com"/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Number of Employees</label>
                <input type="number" min="0" value={employees} onChange={e => setEmployees(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"/>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-4 py-2.5 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Create Company</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
