// DDL for the prompt library table. Shared by scripts/migrate.ts and the
// lazy runtime check in src/db/index.ts so production works without a manual migration.
export const PROMPTS_TABLE_DDL = `
  CREATE TABLE IF NOT EXISTS prompts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL DEFAULT 'image',
    ai_tool VARCHAR(100),
    prompt TEXT NOT NULL,
    negative_prompt TEXT,
    description TEXT,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    cover_image_url TEXT,
    images TEXT[] DEFAULT ARRAY[]::TEXT[],
    tutorial_url TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'published',
    copy_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;
