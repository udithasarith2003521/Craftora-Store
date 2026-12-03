import { notFound } from 'next/navigation';
import { db, ensurePromptsTable } from '@/db';
import { prompts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { PromptForm } from '@/components/admin/PromptForm';

export const dynamic = 'force-dynamic';

export default async function EditPromptPage({ params }: { params: { id: string } }) {
  const secretPath = process.env.ADMIN_SECRET_PATH || 'craftora-hq-7f3k9x';

  await ensurePromptsTable();
  const found = await db.select().from(prompts).where(eq(prompts.id, params.id)).limit(1);
  if (!found || found.length === 0) notFound();
  const p = found[0];

  return (
    <PromptForm
      mode="edit"
      secretPath={secretPath}
      initialData={{
        id: p.id,
        title: p.title,
        slug: p.slug,
        type: p.type,
        aiTool: p.aiTool,
        prompt: p.prompt,
        negativePrompt: p.negativePrompt,
        description: p.description,
        tags: p.tags,
        coverImageUrl: p.coverImageUrl,
        images: p.images,
        tutorialUrl: p.tutorialUrl,
        status: p.status as 'published' | 'draft',
      }}
    />
  );
}
