Deep Research Architecture & Flow
``` mermaid
graph TD
    A[User Query] --> B{Needs Clarification?}
    B -->|Yes| C[Ask Clarifying Questions]
    C --> D[User Response]
    D --> E[Generate Research Brief]
    B -->|No| E
    
    E --> F[Create Supervisor Agent]
    F --> G[Supervisor Planning Loop]
    
    G --> H{Research Complete?}
    H -->|No| I[Generate Research Tasks]
    I --> J[Create Researcher Agents]
    
    J --> K[Parallel Research Execution]
    K --> L[Web Search via Tavily/Firecrawl]
    L --> M[Collect & Process Results]
    M --> N[Compress Research Notes]
    N --> O[Update Progress Stream]
    O --> G
    
    H -->|Yes| P[Generate Final Report]
    P --> Q[Stream Report to UI]
    
    subgraph "AI SDK Components"
        R[streamText]
        S[generateObject]
        T[tool calling]
        U[structured outputs]
    end
    
    subgraph "Models Used"
        V[gpt-4o-mini<br/>Research & Planning]
        W[gpt-4o<br/>Final Report]
    end
    
    subgraph "Search Providers"
        X[Tavily API<br/>Default]
        Y[Firecrawl<br/>Alternative]
    end
    
    subgraph "Streaming Infrastructure"
        Z[Next.js API Route]
        AA[Server-Sent Events]
        BB[Redis<br/>Optional Resumable]
        CC[Real-time UI Updates]
    end
    
    G -.-> R
    E -.-> S
    K -.-> T
    P -.-> U
    
    K -.-> V
    P -.-> W
    
    L -.-> X
    L -.-> Y
    
    O -.-> Z
    Z -.-> AA
    AA -.-> BB
    AA -.-> CC
    
    style A fill:#e1f5fe
    style Q fill:#c8e6c9
    style K fill:#fff3e0
    style L fill:#fce4ec
```


# 🔍 Research Agent Key Flow Explanation:
Main Research Pipeline (Top Flow):
User Query → Clarification Check → Research Brief Generation
Supervisor Agent creates and manages research tasks in a loop
Researcher Agents execute parallel web searches
Results are compressed and streamed back until research is complete
Final Report is generated and streamed to the UI
Supporting Infrastructure (Bottom Subgraphs):
🤖 AI SDK Components:

streamText - Core streaming LLM interactions
generateObject - Structured output generation
tool calling - Web search and other tools
structured outputs - Type-safe responses
🧠 Models Used:

gpt-4o-mini - Fast model for research tasks and planning
gpt-4o - More capable model for final report generation
🔍 Search Providers:

Tavily API - Default web search provider
Firecrawl - Alternative search/scraping option
🌊 Streaming Infrastructure:

Next.js API Route - Handles HTTP requests
Server-Sent Events - Real-time streaming to browser
Redis - Optional for resumable streams
Real-time UI Updates - Live progress display
Color Coding:
🔵 Blue: User input/start
🟢 Green: Final output/completion
🟠 Orange: Core research execution
🟣 Pink: External web search
