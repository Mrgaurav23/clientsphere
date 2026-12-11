"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays, Plus, Search, ArrowLeft, X,
  Phone, Mail, Users, CheckSquare, Clock
} from "lucide-react";

type Activity = {
  id: number;
  title: string;
  type: "Call" | "Email" | "Meeting" | "Task";
  description: string;
  relatedTo: string;
  dueDate: string;
  status: "Pending" | "Completed";
  createdAt: string;
};

const typeIcons = {
  Call: Phone,
  Email: Mail,
  Meeting: Users,
  Task: CheckSquare,
};

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<Activity["type"]>("Task");
  const [description, setDescription] = useState("");
  const [relatedTo, setRelatedTo] = useState("");
  const [dueDate, setDueDate] = useState("");

  async function loadActivities() {
    try {
      setLoading(true);
      const response = await fetch("/api/activities");
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error();
      setActivities(result.data);
    } catch {
      alert("Unable to load activities.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadActivities();
  }, []);

  async function addActivity(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          type,
          description,
          relatedTo,
          dueDate,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message || "Unable to create activity.");
        return;
      }

      setTitle("");
      setType("Task");
      setDescription("");
      setRelatedTo("");
      setDueDate("");
      setShowModal(false);
      await loadActivities();
    } catch {
      alert("Server connection failed.");
    }
  }

  const filtered = activities.filter(activity => {
    const matchesSearch = `${activity.title} ${activity.relatedTo} ${activity.description}`
      .toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || activity.type === filter;
    return matchesSearch && matchesFilter;
  });

  const pending = activities.filter(a => a.status === "Pending").length;
  const completed = activities.filter(a => a.status === "Completed").length;

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600">
          <ArrowLeft size={17}/> Back to Dashboard
        </Link>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays className="text-indigo-600"/>
              <h1 className="text-2xl font-bold">Activities</h1>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Track calls, emails, meetings and follow-up tasks.
            </p>
          </div>

          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            <Plus size={17}/> Add Activity
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Activities</p>
            <p className="mt-2 text-2xl font-bold">{activities.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Pending Activities</p>
            <p className="mt-2 text-2xl font-bold text-amber-600">{pending}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Completed Activities</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{completed}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold">Activity Timeline</h2>
              <p className="mt-1 text-xs text-slate-400">Your team's scheduled activities</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <Search size={15} className="text-slate-400"/>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="w-32 text-sm outline-none"/>
              </div>
              <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                <option>All</option>
                <option>Call</option>
                <option>Email</option>
                <option>Meeting</option>
                <option>Task</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p className="p-10 text-center text-slate-400">Loading activities...</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map(activity => {
                const Icon = typeIcons[activity.type];

                return (
                  <div key={activity.id} className="flex flex-wrap items-center gap-4 p-5 hover:bg-slate-50">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon size={20}/>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{activity.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{activity.description || "No description"}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Related to: {activity.relatedTo || "Not specified"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">{activity.type}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${activity.status === "Completed" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {activity.status}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={14}/>{activity.dueDate || "No date"}
                      </span>
                    </div>
                  </div>
                );
              })}

              {filtered.length === 0 && (
                <p className="p-10 text-center text-slate-400">No activities found.</p>
              )}
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
            Showing {filtered.length} of {activities.length} activities
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Add New Activity</h2>
                <p className="mt-1 text-xs text-slate-400">Create a CRM activity.</p>
              </div>
              <button onClick={() => setShowModal(false)}><X/></button>
            </div>

            <form onSubmit={addActivity} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Activity Title *</label>
                <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="Enter activity title"/>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Activity Type</label>
                <select value={type} onChange={e => setType(e.target.value as Activity["type"])} className="w-full rounded-lg border border-slate-200 p-3 text-sm">
                  <option>Task</option>
                  <option>Call</option>
                  <option>Email</option>
                  <option>Meeting</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" rows={3} placeholder="Activity details"/>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Related Company / Contact</label>
                <input value={relatedTo} onChange={e => setRelatedTo(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500" placeholder="Enter company or contact"/>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Due Date</label>
                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full rounded-lg border border-slate-200 p-3 text-sm"/>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-4 py-2.5 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Create Activity</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
