import { NextResponse } from "next/server";

type Opportunity = {
  id: number;
  title: string;
  company: string;
  amount: number;
  stage: "Prospecting" | "Qualification" | "Proposal" | "Negotiation" | "Won" | "Lost";
  probability: number;
  expectedCloseDate: string;
  createdAt: string;
};

const store = globalThis as typeof globalThis & {
  opportunitiesStore?: Opportunity[];
};

if (!store.opportunitiesStore) {
  store.opportunitiesStore = [
    { id: 1, title: "Website Redesign", company: "Acme Inc.", amount: 25000, stage: "Proposal", probability: 70, expectedCloseDate: "2027-01-15", createdAt: new Date().toISOString() },
    { id: 2, title: "CRM Software Deal", company: "Layers", amount: 42000, stage: "Negotiation", probability: 85, expectedCloseDate: "2027-01-25", createdAt: new Date().toISOString() },
    { id: 3, title: "Annual Subscription", company: "Untitled UI", amount: 15000, stage: "Qualification", probability: 40, expectedCloseDate: "2027-02-10", createdAt: new Date().toISOString() },
  ];
}

const getOpportunities = () => store.opportunitiesStore!;

export async function GET() {
  const data = getOpportunities();

  const totalValue = data.reduce((sum, item) => sum + item.amount, 0);

  const weightedValue = data.reduce(
    (sum, item) => sum + item.amount * item.probability / 100,
    0
  );

  return NextResponse.json({
    success: true,
    count: data.length,
    totalValue,
    weightedValue,
    data,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.title?.trim() || !body.company?.trim()) {
      return NextResponse.json(
        { success: false, message: "Title and company are required." },
        { status: 400 }
      );
    }

    const stages = [
      "Prospecting",
      "Qualification",
      "Proposal",
      "Negotiation",
      "Won",
      "Lost",
    ];

    const stage = stages.includes(body.stage) ? body.stage : "Prospecting";
    const amount = Number(body.amount);

    if (!Number.isFinite(amount) || amount < 0) {
      return NextResponse.json(
        { success: false, message: "Enter a valid opportunity amount." },
        { status: 400 }
      );
    }

    const opportunity: Opportunity = {
      id: Date.now(),
      title: body.title.trim(),
      company: body.company.trim(),
      amount,
      stage,
      probability: Math.min(100, Math.max(0, Number(body.probability) || 0)),
      expectedCloseDate: body.expectedCloseDate || "",
      createdAt: new Date().toISOString(),
    };

    getOpportunities().unshift(opportunity);

    return NextResponse.json(
      { success: true, message: "Opportunity created.", data: opportunity },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
