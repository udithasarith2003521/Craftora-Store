import { PromptForm } from '@/components/admin/PromptForm';

export const dynamic = 'force-dynamic';

export default function NewPromptPage() {
  const secretPath = process.env.ADMIN_SECRET_PATH || 'craftora-hq-7f3k9x';
  return <PromptForm mode="create" secretPath={secretPath} />;
}
