import { InlineCode, Lead, PageTitle } from "@/components/ui/typography";

import { getTemplateById } from "./registry";

export function TemplatePage({ id }: { id: string }) {
  const template = getTemplateById(id);
  if (!template) return null;

  const Template = template.component;
  const showTitle = template.showTitle !== false;
  const showDescription = template.showDescription !== false;
  const showSource = template.showSource !== false;
  const showHeader = showTitle || showDescription || showSource;

  if (template.fullBleed) {
    return (
      <main className="flex flex-1 flex-col">
        <Template />
      </main>
    );
  }

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-7xl space-y-8 p-4 md:p-8">
        {showHeader && (
          <header className="space-y-2">
            {showTitle && <PageTitle>{template.title}</PageTitle>}
            {showDescription && <Lead>{template.description}</Lead>}
            {showSource && (
              <p className="text-muted-foreground text-sm">
                Source: <InlineCode>{template.source}</InlineCode>
              </p>
            )}
          </header>
        )}
        <Template />
      </div>
    </main>
  );
}
