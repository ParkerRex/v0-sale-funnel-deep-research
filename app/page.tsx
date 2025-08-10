import Link from "next/link";
import { CodeBlock } from "@/components/ai-elements/code-block";
import { VercelLogo } from "@/lib/logos";

export default function Page() {
  const workLog = `# Work Log

## Research

- Study existing funnel
- Look at funnel I like
- Research job description of the sales engineer
- Kick off search on Reddit and X for top complaints
- Ideate on how to leverage them

---

## Prototype

- Put together Figma board
- Found a project G liked
- Spoke to that dev
- Figured out inexpensive enrichment wins
- Pulled down Hayden's project
- Matched style

## Dev`;

  const productAudit = `# Product Audit

- Existing funnel hard to find
- 2 separate submissions, no outreach
- Contact forms suck`;

  const formImprovements = `# Form Improvements Roadmap

## Lead Qualification
- Add company size/employee count selector
- Add role/job title field
- Implement phone number (international)
- Add "How did you hear about us?" dropdown
- Add use case/project description textarea
- Add country/region selection
- Add timeline field ("When to get started?")
- Add budget range selector

## UX Enhancements
- Research Vercel's actual sales flow
- Progressive disclosure (single page)
- Auto-save form data in localStorage
- Work email validation only
- Better error handling & messages
- Loading states & success page

## Sales Operations
- HubSpot/Salesforce integration
- Calendar scheduling for demos
- Lead routing by region
- Attribution tracking
- Form analytics (abandonment rates)
- A/B testing capability

## Compliance
- GDPR compliance checkbox
- Privacy policy link`;

  return (
    <div className="relative min-h-screen p-8">
      <div className="fixed top-8 left-8 flex items-center gap-3">
        <VercelLogo className="h-5 w-auto text-zinc-900 dark:text-zinc-50" />
        <span className="text-zinc-400 dark:text-zinc-600">/</span>
        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Sales Funnel Demo</span>
      </div>
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Path:
            </span>
            <div className="flex gap-4">
              <Link
                href="/sales"
                className="inline-flex min-w-[140px] items-center justify-center rounded-md border border-zinc-200 bg-white px-6 py-3 font-medium text-sm text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
              >
                Sales Team
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-w-[140px] items-center justify-center rounded-md border border-zinc-200 bg-white px-6 py-3 font-medium text-sm text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
              >
                Contact
              </Link>
            </div>
          </div>
          <div className="flex gap-8">
            <CodeBlock
              code={workLog}
              language="markdown"
              className="max-w-md"
            />
            <CodeBlock
              code={productAudit}
              language="markdown"
              className="max-w-md"
            />
            <CodeBlock
              code={formImprovements}
              language="markdown"
              className="max-w-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
