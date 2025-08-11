// lib/ai/tools/tools.ts
export function getTools({ dataStream, messageId, contextForLLM }) {
  return {
    deepResearch: deepResearch({
      dataStream,
      messageId,
      messages: contextForLLM,
    }),
    prospectResearch: prospectResearch({
      dataStream,
      messageId,
      messages: contextForLLM,
    }), // NEW
  };
}
