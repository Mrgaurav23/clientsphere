import { NextResponse } from "next/server";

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

const store = globalThis as typeof globalThis & {
  activitiesStore?: Activity[];
};

if (!store.activitiesStore) {
  store.activitiesStore = [
    {
      id: 1,
      title: "Product Demo",
      type: "Meeting",
      description: "Demonstrate CRM features",
      relatedTo: "Acme Inc.",
      dueDate: "2026-12-15",
      status: "Pending",
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: "Follow-up Email",
      type: "Email",
      description: "Send pricing proposal",
      relatedTo: "Layers",
      dueDate: "2026-12-16",
      status: "Completed",
      createdAt: new Date().toISOString(),
    },
  ];
}

const getActivities = () => store.activitiesStore!;

export async function GET() {
  return NextResponse.json({
    success: true,
    count: getActivities().length,
    data: getActivities(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.title?.trim()) {
      return NextResponse.json(
        { success: false, message: "Activity title is required." },
        { status: 400 }
      );
    }

    const types = ["Call", "Email", "Meeting", "Task"];

    const activity: Activity = {
      id: Date.now(),
      title: body.title.trim(),
      type: types.includes(body.type) ? body.type : "Task",
      description: body.description || "",
      relatedTo: body.relatedTo || "",
      dueDate: body.dueDate || "",
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    getActivities().unshift(activity);

    return NextResponse.json(
      { success: true, message: "Activity created.", data: activity },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
