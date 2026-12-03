import type { Metadata } from 'next';
import { db, ensurePromptsTable } from '@/db';
import { prompts } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { PublicShell } from '@/components/store/PublicShell';
import { PromptLibraryClient } from '@/components/store/PromptLibraryClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Prompt Library',
  description:
    'Copy the AI prompts used in the Craftora video tutorials — image generation, image editing and video generation prompts.',
};

export default async function PromptsPage() {
  let rows: any[] = [];
  try {
    await ensurePromptsTable();
    rows = await db
      .select()
      .from(prompts)
      .where(eq(prompts.status, 'published'))
      .orderBy(desc(prompts.createdAt));
  } catch (error) {
    console.error('Failed to load prompts:', error);
  }

  return (
    <PublicShell>
      <Navbar />
      <main className="flex-1">
        <PromptLibraryClient prompts={rows} />
      </main>
      <Footer />
    </PublicShell>
  );
}
