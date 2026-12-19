# Types of RAG (Retrieval-Augmented Generation)

A short study sheet. RAG means the model looks up relevant documents first, then writes its answer using them.

## Core architectures

### Naive RAG
The basic pipeline: split documents into chunks, embed them, retrieve the top matches for the query, and pass them to the LLM. Simple and fast to build, but it can pull in irrelevant chunks and miss context. A good first baseline.

### Advanced RAG
Naive RAG plus improvements before and after retrieval. Before: query rewriting, better chunking, metadata filters. After: reranking and compressing the retrieved text. Use it when naive RAG returns noisy or incomplete results.

### Modular RAG
Treats RAG as swappable building blocks (search, memory, routing, rerank, fusion) that can be rearranged per use case. Useful for larger systems that need different flows for different kinds of questions.

## Retrieval strategies

### Hybrid RAG
Combines keyword search (such as BM25) with vector (semantic) search and merges the results. Catches exact terms like IDs and names as well as meaning. A strong default for most production systems.

### Graph RAG
Builds a knowledge graph of entities and their relationships, then retrieves connected facts or community summaries. Good for questions that span many documents or need multi-hop reasoning, like "how are these people connected?"

### HyDE (Hypothetical Document Embeddings)
The LLM first writes a hypothetical answer, and that answer's embedding is used to search instead of the raw question. Helps when short or vague questions don't match the wording of the documents.

### Fusion RAG (RAG-Fusion)
Generates several rewrites of the user's question, retrieves for each, and merges the rankings with Reciprocal Rank Fusion. Improves recall when one phrasing of the question isn't enough.

### Multimodal RAG
Retrieves across images, tables, audio or video as well as text, often with multimodal embeddings. Use it for content like manuals with diagrams, slides or scanned documents.

## Self-checking and adaptive approaches

### Agentic RAG
An LLM agent decides when and where to retrieve, which tools to call, and whether to search again, over several steps. Suits complex tasks that need planning across multiple sources.

### Corrective RAG (CRAG)
A lightweight evaluator grades the retrieved documents. If they look wrong or weak, the system refines the query or falls back to web search before answering. Reduces answers built on bad retrieval.

### Self-RAG
The model is trained to decide when to retrieve and to critique its own output with special reflection tokens (is this relevant, is it supported). Improves factual accuracy and citation quality.

### Adaptive RAG
Classifies how complex a question is and picks a strategy to match: no retrieval for simple questions, single-step retrieval for moderate ones, multi-step for hard ones. Saves cost and time on easy queries.

### Speculative RAG
A small "drafter" model writes several candidate answers in parallel, each from a different subset of the retrieved documents, and a larger "verifier" model picks the best one. Aims for speed and accuracy together.

## Related approach

### Long-context RAG
Uses models with very large context windows to pass in much more (sometimes whole documents) with lighter retrieval. Simpler pipelines, but higher cost per query, and the model can still miss details buried in the middle.

## Quick picker

| Need | Try |
|---|---|
| A first working baseline | Naive RAG |
| Better precision on noisy results | Advanced RAG (rerank) or Hybrid RAG |
| Questions that connect many documents | Graph RAG |
| Vague or short questions | HyDE or Fusion RAG |
| Wrong or weak retrieval | Corrective RAG or Self-RAG |
| Mixed easy and hard questions | Adaptive RAG |
| Multi-step research tasks | Agentic RAG |
| Images, tables, slides | Multimodal RAG |
