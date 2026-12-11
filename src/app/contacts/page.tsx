"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users, Plus, Search, ArrowLeft, X, Mail, Phone, Building2
} from "lucide-react";

type Contact = {
  id: number;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  companyIds: number[];
  companies: { id: number; name: string }[];
};

type Company = {
  id: number;
  name: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [companyIds, setCompanyIds] = useState<number[]>([]);

  async function loadData() {
    try {
      setLoading(true);

      const [contactResponse, companyResponse] = await Promise.all([
        fetch("/api/contacts"),
        fetch("/api/companies"),
      ]);

      const contactResult = await contactResponse.json();
      const companyResult = await companyResponse.json();

      if (!contactResponse.ok || !contactResult.success) {
        throw new Error("Contacts could not be loaded.");
      }

      setContacts(contactResult.data);
      setCompanies(companyResult.data || []);
    } catch {
      alert("Unable to load contacts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function toggleCompany(id: number) {
    setCompanyIds(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    );
  }

  async function addContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const response = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          jobTitle,
          companyIds,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message || "Unable to create contact.");
        return;
      }

      setName("");
      setEmail("");
      setPhone("");
      setJobTitle("");
      setCompanyIds([]);
      setShowModal(false);

      await loadData();
    } catch {
      alert("Server connection failed.");
    }
  }

  const filtered = contacts.filter(contact =>
    `${contact.name} ${contact.email} ${contact.jobTitle} ${contact.companies.map(c => c.name).join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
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
              <Users className="text-indigo-600"/>
              <h1 className="text-2xl font-bold">Contacts</h1>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Manage customer profiles and their company relationships.
            </p>
          </div>

          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            <Plus size={17}/> Add Contact
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Contacts</p>
            <p className="mt-2 text-2xl font-bold">{contacts.length}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Linked Companies</p>
            <p className="mt-2 text-2xl font-bold">
              {new Set(contacts.flatMap(c => c.companyIds)).size}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Job Titles</p>
            <p className="mt-2 text-2xl font-bold">
              {new Set(contacts.map(c => c.jobTitle).filter(Boolean)).size}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold">Contact Directory</h2>
              <p className="mt-1 text-xs text-slate-400">All customer profiles</p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contacts..." className="w-40 text-sm outline-none"/>
            </div>
          </div>

          {loading ? (
            <p className="p-10 text-center text-slate-400">Loading contacts...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Contact</th>
                    <th className="px-5 py-4">Job Title</th>
                    <th className="px-5 py-4">Companies</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Email</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filtered.map(contact => (
                    <tr key={contact.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                            {contact.name.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <span className="font-semibold">{contact.name}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">{contact.jobTitle || "—"}</td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1">
                          {contact.companies.map(company => (
                            <span key={company.id} className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs text-indigo-700">
                              {company.name}
                            </span>
                          ))}
                          {contact.companies.length === 0 && <span className="text-slate-400">—</span>}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        <span className="flex items-center gap-2"><Phone size={14}/>{contact.phone || "—"}</span>
                      </td>

                      <td className="px-5 py-4 text-indigo-600">
                        <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:underline">
                          <Mail size={14}/>{contact.email}
                        </a>
                      </td>
                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr><td colSpan={5} className="p-10 text-center text-slate-400">No contacts found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
            Showing {filtered.length} of {contacts.length} contacts
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Add New Contact</h2>
                <p className="mt-1 text-xs text-slate-400">Enter customer details.</p>
              </div>
              <button onClick={() => setShowModal(false)}><X/></button>
            </div>

            <form onSubmit={addContact} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Full Name *</label>
                <input required value={name} onChange={e => setName(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm" placeholder="Contact name"/>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Email *</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm" placeholder="name@company.com"/>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Phone</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm" placeholder="+1 555 0000"/>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Job Title</label>
                <input value={jobTitle} onChange={e => setJobTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm" placeholder="Sales Manager"/>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Associated Companies</label>
                <div className="max-h-32 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
                  {companies.map(company => (
                    <label key={company.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={companyIds.includes(company.id)} onChange={() => toggleCompany(company.id)} className="accent-indigo-600"/>
                      <Building2 size={14} className="text-slate-400"/>
                      {company.name}
                    </label>
                  ))}
                  {companies.length === 0 && <p className="text-xs text-slate-400">No companies available.</p>}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-4 py-2.5 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Create Contact</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
