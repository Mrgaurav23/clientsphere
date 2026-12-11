import { NextResponse } from "next/server";

type Company = {
  id: number;
  name: string;
  industry: string;
  website: string;
  employees: number;
  createdAt: string;
};

const store = globalThis as typeof globalThis & {
  companiesStore?: Company[];
};

if (!store.companiesStore) {
  store.companiesStore = [
    { id: 1, name: "Acme Inc.", industry: "Technology", website: "acme.com", employees: 120, createdAt: new Date().toISOString() },
    { id: 2, name: "Untitled UI", industry: "Design", website: "untitledui.com", employees: 45, createdAt: new Date().toISOString() },
    { id: 3, name: "Layers", industry: "Software", website: "layers.com", employees: 85, createdAt: new Date().toISOString() },
  ];
}

const getCompanies = () => store.companiesStore!;

export async function GET() {
  return NextResponse.json({
    success: true,
    count: getCompanies().length,
    data: getCompanies(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name?.trim()) {
      return NextResponse.json(
        { success: false, message: "Company name is required." },
        { status: 400 }
      );
    }

    const exists = getCompanies().some(
      (company) => company.name.toLowerCase() === body.name.trim().toLowerCase()
    );

    if (exists) {
      return NextResponse.json(
        { success: false, message: "Company already exists." },
        { status: 409 }
      );
    }

    const company: Company = {
      id: Date.now(),
      name: body.name.trim(),
      industry: body.industry || "Other",
      website: body.website || "",
      employees: Number(body.employees) || 0,
      createdAt: new Date().toISOString(),
    };

    getCompanies().unshift(company);

    return NextResponse.json(
      { success: true, message: "Company created.", data: company },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
