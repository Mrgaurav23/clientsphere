import { NextResponse } from "next/server";

type Lead = {
  id: number;
  name: string;
  email: string;
  company: string;
  source: string;
  status: "New" | "Contacted" | "Qualified";
  value: number;
  createdAt: string;
};

const globalForLeads = globalThis as typeof globalThis & {
  leadsStore?: Lead[];
};

if (!globalForLeads.leadsStore) {
  globalForLeads.leadsStore = [
    {
      id: 1,
      name: "Olivia Rhye",
      email: "olivia@untitledui.com",
      company: "Untitled UI",
      source: "Website",
      status: "New",
      value: 12000,
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Phoenix Baker",
      email: "phoenix@acme.com",
      company: "Acme Inc.",
      source: "Referral",
      status: "Contacted",
      value: 8500,
      createdAt: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Lana Steiner",
      email: "lana@catalog.com",
      company: "Catalog",
      source: "LinkedIn",
      status: "Qualified",
      value: 15200,
      createdAt: new Date().toISOString(),
    },
  ];
}

const getLeads = () => globalForLeads.leadsStore!;

// GET: Fetch all leads
export async function GET() {
  return NextResponse.json({
    success: true,
    count: getLeads().length,
    data: getLeads(),
  });
}

// POST: Create a new lead
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { success: false, message: "Name and email are required." },
        { status: 400 }
      );
    }

    const existingLead = getLeads().find(
      (lead) => lead.email.toLowerCase() === body.email.trim().toLowerCase()
    );

    if (existingLead) {
      return NextResponse.json(
        { success: false, message: "Lead with this email already exists." },
        { status: 409 }
      );
    }

    const newLead: Lead = {
      id: Date.now(),
      name: body.name.trim(),
      email: body.email.trim(),
      company: body.company?.trim() || "Independent",
      source: body.source || "Manual",
      status: "New",
      value: Number(body.value) || 0,
      createdAt: new Date().toISOString(),
    };

    getLeads().unshift(newLead);

    return NextResponse.json(
      {
        success: true,
        message: "Lead created successfully.",
        data: newLead,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
