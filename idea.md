# GTM Engineer Take-Home Challenge

## The Challenge

Create a modern contact sales form for Vercel.com using the latest Next.js AI SDK packages. This is a technical challenge, but it also tests problem solving skills in the go to market space.

## Deliverables

1. An app deployed to Vercel
2. A one-page solution overview

## Submission

Send us:

- Link to your deployed application
- Your one-page overview (PDF preferred)
- GitHub repository link

We'll review your submission together live where you'll have a chance to explain decisions behind what you built.

## Good luck!

---

# The Process

> tl;dr

- map existing funnel
- research objections, handle with copy
- find somethign
- data structure
- v0 prototype
- scaffold project

### Research:

- run through the existing funnel. No Email?
- what people thought about the enterprise offer
- find the haters, answer their objections
- find what G likes
- Spoke to the dev who wrote the thing he liked

### Product Strategy

- who are the actors
- what are their desires
- what are their concerns
- look into lead enrichment options
- look into stack research tech
- comps against aws
- research v5 capabilities

### Dev

My Process:
figure out the data structure

```typescript
interface ColorScheme
  primary: string;
  secondary?: string
  background?: string;
}

interface Company
  name: string;
  website: string;
  email? string;
  logo?: string;
  color?: ColorSchema;
}
```

components:

1. `features/progressive-discovery.tsx`: 3 steps.
   1a. ask for `company`, ask this first to kickoff the async job of fetching brand info. show video testmimonial inside a futuristic screen.
   1b.
2. `features/floating-testimonials.tsx`
3. `features/v0-custom.tsx`: pulls in anything we can find about the users company and builds them a bespoke v0-like experience.
4. `features/` - as a sales person i want to receive all the info about this person via ai sdk. i get generated drafts of everythign.
5. `lib/brand-fetch.ts` - server action that uses brand fetch to get brand info
6. `lib/wappalyzer.ts` - headless scrape/parse to detect what type of tech stack the company uses.
7. `features/actions/generate-sales-assets.ts`

---

scratch pad: toggle btwn `sales demo / prospect demo`

as a prospect i want:

- to see all vendors i can remove
- to see an estimate of how much it would cost me
- to know its secure
-

as a person selling vercel i want...

- as much info about the company's existing stack as possible
- as much info about the key decision makers as possible
- a thoughtful set of objection handlers on the page
- realistic pricing expectations so theres no sticker shock
-

Docs review:
what tools are at our disposal

- text generation

```typescript
import { generateText } from "ai";
import { xai } from "@ai-sdk/xai";

const { text } = await generateText({
  model: xai("grok-3-beta"),
  prompt: "what is love?",
});
```

the ai sdk has 2 main libraries:

- ai sdk core: a unifified api for generating text, stuctured objects, tools calls, and building agents with llms.
- ai sdk ui: a set of framework-agnostic hooks from building chat and generative user interface.

ideas:

1. use structured object streaming to generate company profiles.

eg.

```typescript
interface ColorScheme
  primary: string;
  secondary?: string
  background?: string;
}

interface Company
  name: string;
  website: string;
  email? string;
  logo?: string;
  color?: ColorSchema;
}
```

total flow:

1. prospect learns about vercel from an eng sharing the time saver widget
2. prospect visits link.

## if prospect logged in:

1-click upgrade

## if prospect not logged in:

options:
quiz
enter your work email with one-click
kicks off enrichment bg thing
gets user info
gets org info
gets org site deets
scans wappalyzer for stack

record updates inside of salesforce
bradford push notified that hes got one on the line
scan their profiles using osint thing to see if theyve ever talked smack
scores lead
qualifies lead based on company scale -> crunchbase

ok lets think.

when i want to do enrichment. i could kick something off that goes and scrapes their home page, makes a brand guideline, then gives them a demo fo their own version of v0.
