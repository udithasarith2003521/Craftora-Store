import { NextResponse } from 'next/server';
import { db, ensurePromptsTable } from '@/db';
import { prompts } from '@/db/schema';
import { promptSchema } from '@/lib/validations';
import { getAdminSessionFromRequest } from '@/lib/auth';
import { sanitizePromptImages, deleteUnusedBlobs } from '@/lib/prompts-server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

type Params = { params: { id: string } };

async function findPrompt(id: string) {
  const found = await db.select().from(prompts).where(eq(prompts.id, id)).limit(1);
  return found[0] || null;
}

export async function GET(request: Request, { params }: Params) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensurePromptsTable();
    const prompt = await findPrompt(params.id);
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }
    return NextResponse.json(prompt);
  } catch (error) {
    console.error('Fetch prompt error:', error);
    return NextResponse.json({ error: 'Failed to fetch prompt' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensurePromptsTable();
    const old = await findPrompt(params.id);
    if (!old) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    const parsed = promptSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid prompt payload' },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const slugCheck = await db.select().from(prompts).where(eq(prompts.slug, data.slug)).limit(1);
    if (slugCheck.length > 0 && slugCheck[0].id !== params.id) {
      return NextResponse.json(
        { error: 'Another prompt already uses this URL slug' },
        { status: 409 }
      );
    }

    const { coverImageUrl, images } = sanitizePromptImages(data);

    const updated = await db
      .update(prompts)
      .set({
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
        updatedAt: new Date(),
      })
      .where(eq(prompts.id, params.id))
      .returning();

    // Remove uploaded images that were taken out of the prompt
    const stillUsed = new Set<string>([...images, ...(coverImageUrl ? [coverImageUrl] : [])]);
    await deleteUnusedBlobs(
      [old.coverImageUrl, ...(old.images || [])].filter((u) => u && !stillUsed.has(u))
    );

    revalidatePath('/prompts');
    revalidatePath(`/prompts/${old.slug}`);
    revalidatePath(`/prompts/${data.slug}`);
    revalidatePath('/sitemap.xml');

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error('Update prompt error:', error);
    return NextResponse.json({ error: 'Failed to update prompt' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const session = await getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensurePromptsTable();
    const prompt = await findPrompt(params.id);
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    await db.delete(prompts).where(eq(prompts.id, params.id));
    await deleteUnusedBlobs([prompt.coverImageUrl, ...(prompt.images || [])]);

    revalidatePath('/prompts');
    revalidatePath(`/prompts/${prompt.slug}`);
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ success: true, message: 'Prompt deleted' });
  } catch (error) {
    console.error('Delete prompt error:', error);
    return NextResponse.json({ error: 'Failed to delete prompt' }, { status: 500 });
  }
}
