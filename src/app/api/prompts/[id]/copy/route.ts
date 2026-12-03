import { NextResponse } from 'next/server';
import { db, ensurePromptsTable } from '@/db';
import { prompts } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

// Public endpoint: counts how many times a prompt was copied.
export async function POST(_request: Request, { params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) {
    return NextResponse.json({ error: 'Invalid prompt ID' }, { status: 400 });
  }

  try {
    await ensurePromptsTable();
    const updated = await db
      .update(prompts)
      .set({ copyCount: sql`${prompts.copyCount} + 1` })
      .where(eq(prompts.id, params.id))
      .returning({ copyCount: prompts.copyCount });

    if (!updated || updated.length === 0) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }
    return NextResponse.json({ copyCount: updated[0].copyCount });
  } catch (error) {
    console.error('Prompt copy count error:', error);
    return NextResponse.json({ error: 'Failed to record copy' }, { status: 500 });
  }
}
