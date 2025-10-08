"use client";
import { FileText } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import { Card, CardContent } from "@/components/ui/card";
import type { Editor, JSONContent } from "@/components/ui/kibo-ui/editor";
import {
  EditorBubbleMenu,
  EditorClearFormatting,
  EditorFloatingMenu,
  EditorFormatBold,
  EditorFormatCode,
  EditorFormatItalic,
  EditorFormatStrike,
  EditorFormatSubscript,
  EditorFormatSuperscript,
  EditorFormatUnderline,
  EditorLinkSelector,
  EditorNodeBulletList,
  EditorNodeCode,
  EditorNodeHeading1,
  EditorNodeHeading2,
  EditorNodeHeading3,
  EditorNodeOrderedList,
  EditorNodeQuote,
  EditorNodeTable,
  EditorNodeTaskList,
  EditorNodeText,
  EditorProvider,
  EditorSelector,
  EditorTableColumnAfter,
  EditorTableColumnBefore,
  EditorTableColumnDelete,
  EditorTableColumnMenu,
  EditorTableDelete,
  EditorTableFix,
  EditorTableGlobalMenu,
  EditorTableHeaderColumnToggle,
  EditorTableHeaderRowToggle,
  EditorTableMenu,
  EditorTableMergeCells,
  EditorTableRowAfter,
  EditorTableRowBefore,
  EditorTableRowDelete,
  EditorTableRowMenu,
  EditorTableSplitCell,
} from "@/components/ui/kibo-ui/editor";
import { ProspectNotesSkeleton } from "./loading-states";

const ProspectNotes = () => {
  const { isLoading, selectedProspect } = useProspectWithQuery();

  // Create a default template for new prospects
  const getDefaultContent = useCallback(
    (_prospectName?: string): JSONContent => ({
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 3 },
          content: [{ type: "text", text: "Key Information" }],
        },
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [
                    { type: "text", text: "Company size and industry" },
                  ],
                },
              ],
            },
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [
                    { type: "text", text: "Current pain points or challenges" },
                  ],
                },
              ],
            },
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "Decision-making process and timeline",
                    },
                  ],
                },
              ],
            },
          ],
        },
        { type: "paragraph" },
        {
          type: "heading",
          attrs: { level: 3 },
          content: [{ type: "text", text: "Meeting Notes" }],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Add notes from your meetings and calls here...",
            },
          ],
        },
        { type: "paragraph" },
        {
          type: "heading",
          attrs: { level: 3 },
          content: [{ type: "text", text: "Next Steps" }],
        },
        {
          type: "taskList",
          content: [
            {
              type: "taskItem",
              attrs: { checked: false },
              content: [
                {
                  type: "paragraph",
                  content: [
                    { type: "text", text: "Schedule follow-up meeting" },
                  ],
                },
              ],
            },
            {
              type: "taskItem",
              attrs: { checked: false },
              content: [
                {
                  type: "paragraph",
                  content: [
                    { type: "text", text: "Send proposal or documentation" },
                  ],
                },
              ],
            },
            {
              type: "taskItem",
              attrs: { checked: false },
              content: [
                {
                  type: "paragraph",
                  content: [
                    { type: "text", text: "Connect with other stakeholders" },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
    [],
  );

  const [content, setContent] = useState<JSONContent>(() =>
    getDefaultContent(),
  );

  // Update content when prospect changes
  useEffect(() => {
    if (selectedProspect) {
      // In a real app, you'd load saved notes for this prospect
      // For now, we'll create a fresh template
      setContent(getDefaultContent(selectedProspect.name));
    }
  }, [selectedProspect?.id, selectedProspect, getDefaultContent]);

  const handleUpdate = ({ editor }: { editor: Editor }) => {
    const json = editor.getJSON();
    setContent(json);
    // Auto-save functionality would go here
    // In a real app, you'd debounce and save to database
    console.log("Auto-saving notes for prospect:", selectedProspect?.id);
  };

  // Show skeleton while loading
  if (isLoading) {
    return <ProspectNotesSkeleton />;
  }

  // Show placeholder when no prospect is selected
  if (!selectedProspect) {
    return (
      <Card className="flex h-full flex-col">
        <CardContent className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <p className="mt-4 font-medium text-muted-foreground text-sm">
              Select a prospect to view and edit notes
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col">
      <CardContent className="flex-1 overflow-hidden p-0">
        <EditorProvider
          className="h-full overflow-y-auto p-4 focus:outline-none"
          content={content}
          onUpdate={handleUpdate}
          placeholder="Start typing your notes..."
        >
          <EditorFloatingMenu>
            <EditorNodeHeading1 hideName />
            <EditorNodeBulletList hideName />
            <EditorNodeQuote hideName />
            <EditorNodeCode hideName />
            <EditorNodeTable hideName />
          </EditorFloatingMenu>
          <EditorBubbleMenu>
            <EditorSelector title="Text">
              <EditorNodeText />
              <EditorNodeHeading1 />
              <EditorNodeHeading2 />
              <EditorNodeHeading3 />
              <EditorNodeBulletList />
              <EditorNodeOrderedList />
              <EditorNodeTaskList />
              <EditorNodeQuote />
              <EditorNodeCode />
            </EditorSelector>
            <EditorSelector title="Format">
              <EditorFormatBold />
              <EditorFormatItalic />
              <EditorFormatUnderline />
              <EditorFormatStrike />
              <EditorFormatCode />
              <EditorFormatSuperscript />
              <EditorFormatSubscript />
            </EditorSelector>
            <EditorLinkSelector />
            <EditorClearFormatting />
          </EditorBubbleMenu>
          <EditorTableMenu>
            <EditorTableColumnMenu>
              <EditorTableColumnBefore />
              <EditorTableColumnAfter />
              <EditorTableColumnDelete />
            </EditorTableColumnMenu>
            <EditorTableRowMenu>
              <EditorTableRowBefore />
              <EditorTableRowAfter />
              <EditorTableRowDelete />
            </EditorTableRowMenu>
            <EditorTableGlobalMenu>
              <EditorTableHeaderColumnToggle />
              <EditorTableHeaderRowToggle />
              <EditorTableDelete />
              <EditorTableMergeCells />
              <EditorTableSplitCell />
              <EditorTableFix />
            </EditorTableGlobalMenu>
          </EditorTableMenu>
        </EditorProvider>
      </CardContent>
    </Card>
  );
};

export default ProspectNotes;
