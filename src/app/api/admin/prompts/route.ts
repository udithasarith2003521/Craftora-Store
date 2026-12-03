import { NextResponse } from 'next/server';
import { db, ensurePromptsTable } from '@/db';
import { prompts } from '@/db/schema';
import { promptSchema } from '@/lib/validations';
import { getAdminSessionFromRequest } from '@/lib/auth';
import { sanitizePromptImages } from '@/lib/prompts-server';
import { eq, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensurePromptsTable();
    const rows = await db.select().from(prompts).orderBy(desc(prompts.createdAt));
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Fetch admin prompts error:', error);
    return NextResponse.json({ error: 'Failed to fetch prompts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensurePromptsTable();
    const parsed = promptSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid prompt payload' },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const existing = await db.select().from(prompts).where(eq(prompts.slug, data.slug)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'A prompt with this URL slug already exists' },
        { status: 409 }
      );
    }

    const { coverImageUrl, images } = sanitizePromptImages(data);

    const inserted = await db
      .insert(prompts)
      .values({
        title: data.title,
        slug: data.slug,
        type: data.type,
        aiTool: data.aiTool,
        prompt: data.prompt,
        negativePrompt: data.negativePrompt,
        description: data.description,
        tags: data.tags,
        coverImageUrl,
        images,
        tutorialUrl: data.tutorialUrl,
        status: data.status,
      })
      .returning();

    const created = inserted[0];

    revalidatePath('/prompts');
    revalidatePath(`/prompts/${created.slug}`);
    revalidatePath('/sitemap.xml');

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Create prompt error:', error);
    return NextResponse.json({ error: 'Failed to create prompt' }, { status: 500 });
  }
}
