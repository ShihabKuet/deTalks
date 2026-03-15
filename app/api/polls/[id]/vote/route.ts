// app/api/polls/[id]/vote/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

const voteSchema = z.object({ optionId: z.string().cuid() });

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  const ip   = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";

  try {
    const { optionId } = voteSchema.parse(await req.json());

    // Get poll and check it's still active
    const poll = await db.poll.findUnique({
      where:   { id: params.id },
      include: { options: true },
    });
    if (!poll) return NextResponse.json({ success: false, error: "Poll not found" }, { status: 404 });
    if (poll.status === "CLOSED") return NextResponse.json({ success: false, error: "Poll is closed" }, { status: 409 });
    if (poll.endsAt && new Date() > poll.endsAt) {
      await db.poll.update({ where: { id: params.id }, data: { status: "CLOSED" } });
      return NextResponse.json({ success: false, error: "Poll has ended" }, { status: 409 });
    }

    // Check option belongs to this poll
    const option = poll.options.find((o) => o.id === optionId);
    if (!option) return NextResponse.json({ success: false, error: "Invalid option" }, { status: 400 });

    // Check for duplicate vote
    const existing = await db.pollVote.findFirst({
      where: {
        option: { pollId: params.id },
        OR: [
          ...(user ? [{ userId: user.id }] : []),
          { ipAddress: ip, userId: null },
        ],
      },
    });
    if (existing) return NextResponse.json({ success: false, error: "Already voted" }, { status: 409 });

    await db.pollVote.create({
      data: { optionId, userId: user?.id ?? null, ipAddress: ip },
    });

    // Return updated results
    const results = await getPollResults(params.id);
    return NextResponse.json({ success: true, data: results });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Vote failed" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const results = await getPollResults(params.id);
  return NextResponse.json({ success: true, data: results });
}

async function getPollResults(pollId: string) {
  const poll = await db.poll.findUnique({
    where:   { id: pollId },
    include: {
      options: {
        include: { _count: { select: { votes: true } } },
        orderBy: { order: "asc" },
      },
    },
  });
  if (!poll) return null;
  const total = poll.options.reduce((s, o) => s + o._count.votes, 0);
  return {
    id:       poll.id,
    question: poll.question,
    status:   poll.status,
    endsAt:   poll.endsAt,
    total,
    options:  poll.options.map((o) => ({
      id:      o.id,
      text:    o.text,
      votes:   o._count.votes,
      percent: total > 0 ? Math.round((o._count.votes / total) * 100) : 0,
    })),
  };
}
