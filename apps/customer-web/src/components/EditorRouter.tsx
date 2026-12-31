import { useEffect, useState } from 'react';
import { CardEditor } from './CardEditor';
import { CustomerTemplateStudio } from './CustomerTemplateStudio';

/**
 * Routes `/editor?templateId=<id>` to the new pixel-exact CustomerTemplateStudio
 * (matching the Admin Studio) and keeps `?mode=own` / `?vectorId=...` on CardEditor.
 */
export function EditorRouter() {
  const [templateId, setTemplateId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const tid = sp.get('templateId');
    setTemplateId(tid && tid.trim().length > 0 ? tid.trim() : null);
  }, []);

  if (templateId === undefined) return null;
  if (templateId) return <CustomerTemplateStudio templateId={templateId} />;
  return <CardEditor />;
}
