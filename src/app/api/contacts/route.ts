
import { NextResponse } from "next/server";

type Contact = {
  id: number;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  companyIds: number[];
  createdAt: string;
};

const store = globalThis as typeof globalThis & {
  contactsStore?: Contact[];
  companiesStore?: {
    id: number;
    name: string;
  }[];
};

if (!store.contactsStore) {
  store.contactsStore = [
    {
      id: 1,
      name: "Olivia Rhye",
      email: "olivia@untitledui.com",
      phone: "+1 555 0101",
      jobTitle: "Marketing Manager",
      companyIds: [1, 2],
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Phoenix Baker",
      email: "phoenix@acme.com",
      phone: "+1 555 0102",
      jobTitle: "Sales Director",
      companyIds: [1],
      createdAt: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Lana Steiner",
      email: "lana@catalog.com",
      phone: "+1 555 0103",
      jobTitle: "Product Manager",
      companyIds: [3],
      createdAt: new Date().toISOString(),
    },
  ];
}

const getContacts = () => store.contactsStore!;

export async function GET() {
  const companies = store.companiesStore || [];

  const data = getContacts().map(contact => ({
    ...contact,
    companies: contact.companyIds.map(id => {
      const company = companies.find(c => c.id === id);
      return company
        ? { id: company.id, name: company.name }
        : null;
    }).filter(Boolean),
  }));

  return NextResponse.json({
    success: true,
    count: data.length,
    data,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { success: false, message: "Name and email are required." },
        { status: 400 }
      );
    }

    const duplicate = getContacts().some(
      contact => contact.email.toLowerCase() === body.email.trim().toLowerCase()
    );

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "Contact email already exists." },
        { status: 409 }
      );
    }

    const companyIds: number[] = Array.isArray(body.companyIds)
        ? Array.from(
            new Set<number>(
                body.companyIds.map((id: unknown) => Number(id))
            )
            )
        : [];

    const companies = store.companiesStore || [];

    const invalidCompany = companyIds.some(
      id => !companies.some(company => company.id === id)
    );

    if (invalidCompany) {
      return NextResponse.json(
        { success: false, message: "One or more companies are invalid." },
        { status: 400 }
      );
    }

    const contact: Contact = {
      id: Date.now(),
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone || "",
      jobTitle: body.jobTitle || "",
      companyIds,
      createdAt: new Date().toISOString(),
    };

    getContacts().unshift(contact);

    return NextResponse.json(
      {
        success: true,
        message: "Contact created successfully.",
        data: contact,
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
