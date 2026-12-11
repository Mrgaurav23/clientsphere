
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

const store = globalThis as typeof globalThis & {
  leadsStore?: Lead[];
};

const getLeads = () => store.leadsStore || [];

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const lead = getLeads().find(item => item.id === Number(id));

    if (!lead) {
      return NextResponse.json(
        { success: false, message: "Lead not found." },
        { status: 404 }
      );
    }

    const body = await request.json();

    if (body.status && !["New", "Contacted", "Qualified"].includes(body.status)) {
      return NextResponse.json(
        { success: false, message: "Invalid lead status." },
        { status: 400 }
      );
    }

    if (body.name !== undefined) lead.name = String(body.name).trim();
    if (body.email !== undefined) lead.email = String(body.email).trim();
    if (body.company !== undefined) lead.company = String(body.company).trim();
    if (body.source !== undefined) lead.source = String(body.source);
    if (body.status !== undefined) lead.status = body.status;
    if (body.value !== undefined) {
      const value = Number(body.value);
      if (!Number.isFinite(value) || value < 0) {
        return NextResponse.json(
          { success: false, message: "Invalid lead value." },
          { status: 400 }
        );
      }
      lead.value = value;
    }

    return NextResponse.json({
      success: true,
      message: "Lead updated successfully.",
      data: lead,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const leads = getLeads();
  const index = leads.findIndex(item => item.id === Number(id));

  if (index === -1) {
    return NextResponse.json(
      { success: false, message: "Lead not found." },
      { status: 404 }
    );
  }

  const deleted = leads.splice(index, 1)[0];

  return NextResponse.json({
    success: true,
    message: "Lead deleted successfully.",
    data: deleted,
  });
}
