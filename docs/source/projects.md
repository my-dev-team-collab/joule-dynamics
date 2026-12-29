# Projects: John Albarka Ibrahim

## How to use this file
- Each project has a stable ID (P01, P02, and so on). IDs do not change when entries are added or reordered.
- Every entry shares one fixed layout. A label is left out when the sources hold nothing grounded for it.
- Numbers carry their basis next to them: sample size, period, conditions, and whether the figure comes from a README, a team report, a CV or John himself.

## Quick reference

| ID | Project | Type | Period | Context | John's role | Status | One-line summary | Main stack |
|---|---|---|---|---|---|---|---|---|
| P01 | RFP Intelligence and BlueSheet Generation Platform | Document-analysis and RAG platform | Nov 2024 to Mar 2025 (original delivery Q4 2024, modernisation 2025) | Client contract found through Fiverr, remote; US-based water-sector construction and infrastructure contractor | Sole builder of all versions | Delivered with handover documentation; number of users not stated | Converts water-industry RFP PDFs into page-referenced product-match data, an Excel BlueSheet and an optional Word report | Python, FastAPI, Cloud Run, Pub/Sub, Cloud SQL PostgreSQL with pgvector, Gemini 2.5 Flash |
| P02 | Homa (Fallback AI) | Edge LLM fine-tuning, quantization and evaluation | Jul 2026 to Oct 2026 | Team of three, voluntary, remote; Africa Deep Tech Challenge 2026 | Fine-tuning, quantization and own 150-prompt evaluation | Finished; top 20 semifinalist | Offline agricultural assistant for an 8 GB RAM, 4 vCPU laptop | PyTorch, PEFT, TRL, llama.cpp, GGUF, Ollama, Kaggle, Google Colab |
| P03 | Joule Dynamics Real Estate Intelligence | Scraping, analytics and agentic AI platform | | Personal project | Owner of two of three repositories | Documented platform snapshot; live state not stated | Tracks rental rates, product prices and leads, with an 18-tool LLM agent | Python, FastAPI, Supabase PostgreSQL, Groq, React 19 |
| P04 | AfroXLMR Mini Nigerian Sentiment | NLP model fine-tuning and inference optimisation | | | Author of repository and Hugging Face model | Published | Three-class sentiment model for Nigerian languages and Pidgin, exported to ONNX INT8 | PyTorch, Transformers, Optimum, ONNX Runtime |
| P05 | SentimentScope | AI application with agentic RAG | | Personal project | Author of backend and frontend repositories | Built; hosting state not stated | Analytics, sentiment and question answering over exported WhatsApp chats | FastAPI, Celery, Redis, ChromaDB, ONNX Runtime, Groq, React 19 |
| P06 | Zibeh institutional website AI assistant | RAG chat assistant | Within Zibeh role (AI/ML track from Jul 2024) | Employer: Zibeh Institute of Technology, part-time, paid | Lead of the AI/ML and data work at Zibeh | Active releases per CV | Website assistant with hybrid retrieval and a React widget | Python 3.12, FastAPI, Supabase pgvector, React and TypeScript, Cohere reranking |
| P07 | VectorGallery (smart_image_gallery) | Multimodal semantic image search | | | Author of repository | In development; accuracy issues open | Local image search by text or by image | FastAPI, CLIP, zvec, Sentence Transformers |
| P08 | Azure IoT Soil Monitoring and Telemetry Backend | Cloud and backend platform | Jul 2024 to Oct 2024 | Paid contract for an agricultural technology company (anonymised) | Cloud and backend only | Delivered and handed over; acceptance figures measured in field tests | Telemetry ingestion, API and Excel reporting for 40 nodes on 5 greenhouse farms | Azure IoT Hub, Azure Functions, PostgreSQL, FastAPI, Python |
| P09 | Nexus Audit | Distributed web crawler and website audit platform | | | Author of crawler and console repositories | Documented deployment | Redis Streams crawler with 16 deterministic audit rules and an operator console | Python, FastAPI, Redis Streams, PostgreSQL, React 19 |
| P10 | Nigeria Humanitarian Intelligence Platform (N-HIP) | Data engineering and BI | | | Author of repository | Published report and repository | HDX HAPI pipeline into PostGIS and a Power BI report on response gaps | Python, Pydantic, PostgreSQL, PostGIS, Power BI |
| P11 | NFC ear-tag system for a cattle ranch | IoT hardware and tracking | Feb 2023 to Nov 2023 | Unpaid SIWES II internship, nHub Foundation, Jos | Team member who helped build it | Detail thin | NFC tags tracking each animal's immunisation and health status | NFC |
| P12 | Dual-axis solar tracking system | Embedded and energy hardware | Feb 2023 to Nov 2023 | Unpaid SIWES II internship, nHub Foundation, Jos | Member of a team of four | Detail thin | Dual-axis solar tracker built by a team of four | |
| P13 | Semi-Autonomous Wheelchair | Mechanical design and engineering | 2024 | Final-year project, University of Jos; team | Team Lead of 7 | Completed; 2nd place at NSE Kenol Creativity Challenge 2024 | 24 V wheelchair platform with FEA and surface and ramp testing | SolidWorks, DC geared motors, Li-ion pack |
| P14 | Automated Biogas and CHP System | Mechanical and energy engineering | 2023 | Team | Team Leader of 6 and one of two presenters | Finalist, Nigeria Energy Forum, Lagos | Biogas and combined heat and power system with a five-year economic analysis | |
| P15 | Freelance data-extraction and ETL pipelines | Freelance data engineering | 2022 to 2025 | Fiverr, remote, 20+ distinct buyers | Builder | Recurring and one-off deliveries | Custom pipelines exporting CSV and Excel for real-estate and transportation platforms | Python, Flask, Playwright, Google and Azure Maps |

## Role fit index

| Role type | Best five projects | Why |
|---|---|---|
| AI engineer (RAG and LLM systems) | P01, P03, P05, P06, P02 | P01 has a measured RAG evaluation; P03 and P05 show tool calling and routed RAG; P06 is employer work; P02 shows fine-tuning and quantization |
| Data engineer or analyst | P10, P15, P08, P09, P03 | P10 is a warehouse and BI build; P15 is recurring ETL for clients; P08 and P09 show ingestion, validation and idempotent persistence; P03 adds SQL analytics |
| Backend or cloud engineer | P08, P01, P09, P05, P06 | Azure and Google Cloud builds with async jobs, deduplication and CI/CD (P08, P01); queue-based design (P09, P05); FastAPI service at an employer (P06) |
| Embedded or IoT engineer | P08, P11, P12, P13, P14 | P08 is the cloud side only; P11 and P12 are thin internship entries; P13 and P14 are mechanical projects with power and control content |
| Robotics or STEM educator | P13, P12, P11, P02, P04 | P13 is a semi-autonomous platform led by John; P11 and P12 are IoT hardware; P02 and P04 show edge ML. Teaching roles are in experiences.md, not here |
| Mechanical or graduate engineer | P13, P14, P12, P11, P08 | P13 has FEA and testing figures and a placement; P14 has a placement and a benefit-cost figure; the others show systems work |

## Projects

## AI, ML and LLM systems

### P01. RFP Intelligence and BlueSheet Generation Platform
- Type and period: Document-analysis and RAG platform. Contract from Nov 2024 to Mar 2025. The original Flask prototype was delivered in Q4 2024 and the architecture was modernised in 2025 (README).
- Context: Freelance client contract, remote, found when the client messaged John under his Fiverr document-analysis gig. The client is a US-based water-sector construction and infrastructure contractor, left unnamed by John's choice. The first version was fixed pay; the client then retained John in a contractual role.
- Related experience: E05, RFP Intelligence and BlueSheet platform, freelance client contract (remote).
- Ownership: John built all versions, the original prototype and the modernised platform. Two domain reviewers reviewed the held-out evaluation set (README). Similar work for other construction clients was done under NDA and no details are recorded.
- Problem: Bid teams needed RFP requirements matched to the products and manufacturers the client represents, with page evidence, missing details flagged, and Excel and Word outputs. The platform supports bid preparation only. It does not decide compliance, set prices or submit bids.
- Solution: A user uploads a PDF of up to 1,000 pages and 100 MB. The API stores it and publishes a job. A worker extracts and chunks text, retrieves catalogue candidates, asks Gemini for structured matches, validates the output and waits for human review. It then generates an Excel BlueSheet and an optional Word bid-analysis report. Handover documentation: Technical Design Document, 12 ADRs, OpenAPI specifications, a data-quality validation test plan, and user and developer onboarding guides.
- Architecture and stack: API: FastAPI, Pydantic, Cloud Run. Worker: Python on Cloud Run with Pub/Sub dispatch. Data: Cloud SQL PostgreSQL with pgvector, Cloud Storage, Alembic. Retrieval: text-embedding-005 (768 dimensions), PostgreSQL full-text search, Reciprocal Rank Fusion with k = 60. LLM: Gemini 2.5 Flash. Documents: PyMuPDF, Google Document AI OCR for pages without text, OpenPyXL, python-docx. Operations: Secret Manager, Cloud Logging, Monitoring, Trace, Cloud Build, Docker. Original prototype: Flask, PyPDF2, Gemini File API.
- Key decisions and trade-offs:
  - Replaced process-local Python queues with durable jobs on Pub/Sub and Cloud SQL, because Cloud Run instances do not share memory (ADR-001, ADR-003).
  - Used PostgreSQL with pgvector instead of a separate vector database, because the catalogue size did not justify another platform (ADR-004).
  - Used hybrid retrieval with RRF, because dense and lexical scores are not on one scale (ADR-006).
  - The model returns validated structured data and Python generates the Excel and Word files, which keeps formatting reproducible (ADR-009).
  - A human must approve matches before the final BlueSheet is generated, and the model must return Not specified instead of inferring values (ADR-010).
- Metrics:
  - 98.2% job completion: acceptance test, README headline table. The per-size table gives 96.0% to 99.0%.
  - 94.1% extraction field precision and 91.8% recall: README acceptance results. John cannot recall test-set details beyond the README.
  - RAGAS faithfulness 0.94 and context recall 0.92: README, evaluation set of 120 cases from 18 RFPs (72 development, 24 validation, 24 held out). The README does not say which split the RAGAS scores use.
  - 3.8 minutes for a typical 100-page RFP and 11.6 minutes for a typical 500-page RFP: README headline table. The per-size table gives medians of 3.4 and 11.2 minutes.
  - Load test: 30 jobs submitted, 29 completed, 1 failed on a malformed PDF, 0 duplicate artefacts: README.
- Issues faced and fixes: Process-local queues lost state across Cloud Run instances and long RFPs timed out; rebuilt as durable asynchronous jobs with explicit states and retry-safe stages. Similar product names caused false positives; hybrid retrieval and attribute checks reduced them. The model sometimes filled missing attributes from general knowledge; explicit Not specified rules and field-level validation reduced this. OCR errors on scanned tables led to low-confidence output being flagged instead of trusted.
- Limits and unresolved issues: The README lists weak scans, complex tables, an incomplete catalogue and ambiguous RFP wording as sources of error. There is no pricing, inventory or ERP integration. Quality depends on catalogue data. Service objectives are targets, not guarantees. The README handover checklist is not marked as completed. Cost figures depend on provider pricing at evaluation time.
- Deployment and users: Built for Google Cloud Run for the client's bid team. The sources do not state how many people used it. The README says results made it suitable for controlled use by a bid team, with human approval retained.
- Interview use: Why durable async jobs over in-process queues; hybrid retrieval with RRF; keeping the LLM out of file generation; grounding and Not specified rules; RAGAS and held-out evaluation design; handling duplicate Pub/Sub delivery.

### P02. Homa (Fallback AI)
- Type and period: Edge LLM fine-tuning, quantization and evaluation. Jul 2026 to Oct 2026.
- Context: Team project under Fallback AI, voluntary and remote, for the Africa Deep Tech Challenge (ADTC) 2026. Three core members: John as AI/ML engineer, a data engineer who also curated data, and a team leader who is a cloud computing expert.
- Related experience: E02, AI/ML Engineer, Fallback AI (remote).
- Ownership: John ran and debugged the training and quantization pipelines for AfriqueGemma-4B and Qwen2.5-1.5B-Instruct on Kaggle and Google Colab, and owned fine-tuning, quantization and his own 150-prompt evaluation. Per projects.md he also specified and ran the knowledge-graph data pipeline, published models and the model card to the fallback-ai Hugging Face organisation, and compiled the before and after comparison in REPORT.md. The data engineer gathered data. The team leader ran the official profiler, whose run was the one submitted, and checked work against requirements. Per projects.md, teammates handled the RAG and embedder implementation, the early dataset cleanup, the imatrix calibration file, the VMware profiler runs, and the slides and video.
- Problem: An agricultural assistant for Nigerian farmers that runs offline and CPU-only on a low-end laptop (8 GB RAM, 4 vCPUs), scored by the organisers on accuracy, efficiency, performance, time to first token and tokens per second.
- Solution: Two models in sequence. AfriqueGemma-4B (English, Hausa, Igbo, Yoruba) came first. The final submission was Qwen2.5-1.5B-Instruct, English only, trained with LoRA SFT, merged on CPU, converted to GGUF (F16, Q4_K_M, Q5_K_M) and run with llama.cpp or Ollama. Q4_K_M was the primary artifact.
- Architecture and stack: Training: PyTorch, Transformers, PEFT, TRL SFTTrainer, LoRA rank 32 alpha 64, completion-only loss masking. Data: 5,517-example multilingual set (AfriqueGemma only), cleaned 2,577-pair English set (Qwen), and a knowledge-graph pipeline using vLLM with Qwen2.5-7B on dual T4. Inference: llama.cpp, Ollama Modelfile with ChatML, temperature 0.2, context 4096, 2048 maximum generated tokens. Optional offline RAG: afro-xlmr-mini embeddings (ONNX INT8, 384 dimensions), ChromaDB, about 950 passages.
- Key decisions and trade-offs:
  - Switched from AfriqueGemma-4B to Qwen2.5-1.5B-Instruct after benchmarking Phi-3-Mini, Gemma-2-2B and Qwen on speed, time to first token and RAM. Qwen was already instruction-tuned with native ChatML. The cost was losing multilingual output.
  - Gave up the African-language scoring bonus to clear the first gate (projects.md).
  - Kept standard Q4_K_M over IQ4_XS because it measured faster on CPU for AfriqueGemma.
  - Rebuilt the data for quality over size: about 1,400 duplicates removed, ungrounded and non-actionable examples filtered, 252 knowledge-graph examples and corrective examples added.
  - Kept RAG optional because irrelevant retrieval sometimes made answers worse.
- Metrics:
  - Qwen2.5-1.5B Q4_K_M: 22.4 tokens/s, 1.42 s time to first token, 1.84 GB peak RAM, 986 MB file. Basis: team report, profiler on hardware like the ADTC laptop (4 vCPUs, 8 GB, Ubuntu 24.04).
  - AfriqueGemma-4B Q4_K_M: 10.54 tokens/s, 29.25 s time to first token, 2.60 GB peak RAM. Basis: same report.
  - SFT evaluation accuracy 72.4% (Qwen) and 71.5% (AfriqueGemma). Basis: token-level evaluation accuracy, not task-level accuracy.
  - Efficiency score 84.68: the team leader's profiler run, which was submitted. John did not produce the submitted run.
  - Round 1 organiser scores: accuracy 62.11, performance 26.20, efficiency 84.68, total 55.85 (projects.md, from files and screenshots).
  - Top 20 semifinalist out of about 200 submitting teams, with about 2,000 teams showing interest. The 20 were not ranked and the team did not reach the 10-team final.
- Issues faced and fixes: A dual-GPU slowdown and a 12-hour Kaggle timeout were recovered (projects.md). A CUDA out-of-memory failure at adapter merge was fixed by merging on CPU. Unconstrained threads on an 80-core AMD EPYC machine gave 2.43 tokens/s through memory-bus contention, and tests used a 4-thread limit. Judges flagged vague advice, so the data was rebuilt and the learning rate lowered from 1e-4 to 4e-5 after overfitting showed in the loss curves (projects.md).
- Limits and unresolved issues: The final model is English only, and the earlier four-language work is not evidence for it. No task-level accuracy exists. John's 150-prompt evaluation was a visual check of groundedness, identity and agricultural advice, with no aggregate score. The 150-question benchmark in projects.md exposed three failures: unsafe spoon-measuring of pesticide, an arithmetic error, and ignoring a cross-region fertilizer-rate caution. Report figures were not independently reproduced. Some dataset counts and file sizes in earlier notes came from AI-generated notebook summaries and were not used.
- Deployment and users: Offline CPU-only artifact submitted to the competition and distributed through Hugging Face. No farmer users are documented.
- Links: github.com/fallback-ai/homa (final repository with REPORT.md); github.com/fallback-ai/Homa-Afrique-Gemma-4B; Hugging Face model fallback-ai/Homa-Afrique-Gemma-4B.
- Interview use: Why a 4B model was replaced by a 1.5B model; what John owned on a three-person team; how groundedness was evaluated; handling an 8 GB RAM limit; Q4_K_M versus IQ4_XS; why RAG was optional.

### P03. Joule Dynamics Real Estate Intelligence
- Type and period: Scraping, analytics and agentic AI platform. The sources give no dates.
- Context: Personal project (experiences.md). Two repositories are under John's GitHub account (price_monitor_lead_gen, joule-dynamics-server). The platform repository sits under a collaborative organisation account.
- Ownership: Treated as John's project in projects.md. The sources do not say what collaborators built.
- Solution: Three scraping engines (e-commerce price monitor, real-estate monitor, lead generator) feed Supabase PostgreSQL. A Data API runs SQL analytics. A FastAPI Intelligence API (Pulse AI) runs an LLM agent over a registry of 18 tools and streams results over SSE to a React dashboard. An alert subsystem sends email for price spikes, availability changes, new or removed listings, anomalies and scheduled digests.
- Architecture and stack: Scraping: Python, Scrapling, StealthyFetcher, curl_cffi, Patchright with Chromium, SQLAlchemy 2.0 async, GitHub Actions. Data: Supabase PostgreSQL 15 with window functions. LLM: Groq with GPT-OSS-20B for routing, GPT-OSS-120B for synthesis and Qwen 3.6-27B as synthesis fallback; all-MiniLM-L6-v2 for tool discovery. Services: Langfuse, OpenTelemetry, Appwrite, Resend with SMTP fallback, Mapbox. Frontend: React 19, Vite.
- Key decisions and trade-offs:
  - Two-tier extraction: HTML structure and regex first, LLM extraction only when those fail, to cut model calls.
  - Unavailable dates are stored as null prices, not zeros.
  - Rolling metrics run as PostgreSQL window functions instead of moving data to the application server.
  - A local sentence-transformer ranks tool schemas and exposes the three most relevant tools per request, which the README says cuts schema prompt tokens by more than 75%.
  - Data API and Intelligence API are separate. Tool execution is deterministic and the LLM only calls and summarises.
- Metrics:
  - 65 active property listings: README snapshot, not a guarantee of current inventory.
  - Seven-day trailing average baseline with a 25% divergence threshold: documented design values.
  - 18 registered tools; more than 75% reduction in tool-schema tokens: README figure, measurement method not described.
  - Schedules: real estate every 6 hours, e-commerce hourly during designated windows, lead generation four times daily.
- Limits and unresolved issues: No validation of the 25% threshold, no agent answer-quality evaluation and no scaling test appear in the sources. The market list (Lagos, Abuja, NYC/NJ Metro, Miami) is the documented snapshot.
- Deployment and users: The sources do not document a live deployment or any real users.
- Links: github.com/JohnJodinho/price_monitor_lead_gen; github.com/my-dev-team-collab/joule-dynamics; github.com/JohnJodinho/joule-dynamics-server.
- Interview use: Full path from ingestion to the chat interface; why separate Data and Intelligence APIs; how the 7-day baseline and 25% threshold work; how the agent chooses tools; how LLM arguments are validated; how semantic tool discovery cuts tokens.

### P04. AfroXLMR Mini Nigerian Sentiment
- Type and period: NLP model fine-tuning and inference optimisation. The sources give no dates.
- Context: Public repository and Hugging Face model under John's accounts.
- Problem: Multilingual sentiment models often struggle with Nigerian Pidgin, regional languages, informal conversation and code-mixed text.
- Solution: Fine-tuned Davlan/afro-xlmr-mini (12 layers, 384 hidden dimensions, about 45 million parameters) for negative, neutral and positive sentiment in two stages, then exported to ONNX with dynamic INT8 quantization for CPU inference.
- Architecture and stack: PyTorch, Hugging Face Transformers, Optimum, ONNX, ONNX Runtime. Data: Masakhane AfriSenti, Cardiff NLP TweetEval, and private, consented, anonymised WhatsApp conversations. Published on Hugging Face.
- Key decisions and trade-offs:
  - Stage 1 on 97,543 public training samples with a custom LanguageBalancedTrainer using weighted sampling with replacement across five languages, so English was not downsampled. Learning rate 2e-5, three epochs, linear warmup, weight decay 0.01.
  - Stage 2 domain adaptation on the WhatsApp data at learning rate 5e-6, batch size 16, five epochs, 80/10/10 split, with public benchmarks re-evaluated afterwards to check for regression.
  - Anonymisation and custom USER and URL tokens in the tokenizer.
  - Chose ONNX INT8 for CPU-only inference.
- Metrics:
  - 94.29% accuracy and 94.13% macro F1: 105 held-out WhatsApp samples (private test set).
  - 62.59% accuracy and 62.68% macro F1: 31,143 held-out public multilingual samples.
  - 46.74% accuracy for Nigerian Pidgin: public benchmark.
  - 100% accuracy on the code-mixed WhatsApp subgroup: 6 samples only, not evidence of generalisation.
  - Model size 469.93 MB (PyTorch FP32) to 112.92 MB (ONNX INT8), a 75.97% reduction: README benchmark.
  - CPU inference about 42 ms to about 8.2 ms: README benchmark, hardware not stated.
  - Datasets: 140,256 public samples (English 76,706; Hausa 22,152; Igbo 15,715; Yoruba 15,127; Nigerian Pidgin 10,556) and 1,058 WhatsApp samples (English 500; Pidgin 498; mixed 60).
- Limits and unresolved issues: The WhatsApp test set is small (105 samples) and private. Pidgin accuracy on the public benchmark is weak. The 94.29% figure applies to the WhatsApp test set, not the multilingual benchmark.
- Deployment and users: Published on Hugging Face and used inside P05. No real users are documented.
- Links: github.com/JohnJodinho/afroxlmr-mini-nigerian-sentiment; huggingface.co/JohnAlbarkaIbrahim/afroxlmr-mini-nigerian-sentiment.
- Interview use: Why two-stage fine-tuning; weighted sampling instead of downsampling English; catastrophic forgetting checks; FP32 versus dynamic INT8; why public and WhatsApp scores differ; limits of a 105-sample test set.

### P05. SentimentScope
- Type and period: AI application with agentic RAG. The sources give no dates.
- Context: Personal project (experiences.md). Backend and frontend repositories under John's GitHub account.
- Solution: Exported WhatsApp chats (.txt or ZIP) are parsed into relational records. Celery workers run batch sentiment classification with the P04 model, embedding generation and vector indexing. A Chat with Your Chat feature answers questions through four tiers: a regex fast path for greetings, analytical questions translated to SQL, semantic retrieval from ChromaDB, and grounded generation. The React frontend shows analytics, sentiment dashboards, live progress and executive PDF reports.
- Architecture and stack: FastAPI, Celery, Redis (broker and Pub/Sub), PostgreSQL, ChromaDB, ONNX Runtime, Groq, Docker. Embeddings: Davlan/afro-xlmr-mini with attention-mask-aware mean pooling and L2 normalisation, 384 dimensions. Frontend: React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI, Framer Motion, Recharts, Axios, JSZip, jsPDF.
- Key decisions and trade-offs:
  - Long NLP work runs in Celery workers, not in API request handlers, and SSE reports progress.
  - Sentiment classification and embedding generation are separate inference tasks.
  - Quantitative questions go to SQL and semantic questions go to vector search, instead of one retrieval path for everything.
  - Source attribution, temporal and sender filters and anti-leak safeguards limit answers to the right conversation.
  - The frontend handles backend cold starts, retries, cancellation and health checks.
- Metrics:
  - 384 dimensions: embedding size, documentation.
  - Four routing tiers in the chat feature: documentation.
- Limits and unresolved issues: No retrieval-quality or answer-quality evaluation is recorded. No scale or load figures are recorded.
- Deployment and users: Hosting details and real users are not stated in the sources.
- Links: github.com/JohnJodinho/whatsapp-sentiment-backend; github.com/JohnJodinho/whatsapp-sentiment-frontend.
- Interview use: Why Celery instead of in-request processing; role of Redis; SQL versus vector retrieval routing; preventing answers from unrelated chats; mean pooling and L2 normalisation; handling failed background tasks.

### P06. Zibeh institutional website AI assistant
- Type and period: RAG chat assistant for an institutional website. Inside John's role at Zibeh, where the software, AI/ML and data track began in Jul 2024.
- Context: Employer work at Zibeh Institute of Technology (Jos), part-time and paid, reporting to the COO. Zibeh may be named.
- Related experience: E07, AI/ML and Data Lead Engineer, Zibeh Institute of Technology (Jos).
- Ownership: John leads AI/ML and data engineering work at Zibeh. The sources do not split this assistant's work between John and others. John states that the Software/AI/Data Generalist CV is the only correct source for facts on this assistant.
- Solution: A website chat assistant with a FastAPI backend, hybrid retrieval and reranking over indexed content, streamed answers and a React and TypeScript widget (CV).
- Architecture and stack: Python 3.12, FastAPI, PostgreSQL on Supabase with pgvector, React and TypeScript widget, hybrid retrieval (BGE embeddings at 768 dimensions, BM25, Reciprocal Rank Fusion), Cohere reranking, SSE streaming.
- Metrics:
  - 274 chunks in active releases: CV.
  - 263 backend tests and 69 widget tests: CV.
  - 215 retrieval cases and 130 FAQ-tuner cases: CV.
  - 92% held-out intent accuracy: CV, held-out set size not stated.
- Limits and unresolved issues: Other Zibeh CV lines (500+ PDFs, 10,000+ chunks, a 65% latency cut to under 120 ms, 98.5% grounding, under 0.5% bad-data errors, a 25% time cut for a seven-person analyst team) are not tied to this assistant in the sources, and John has not reviewed them. They are not used as defensible figures. Design decisions and setbacks were not recorded. John names the hardest part of the role as balancing teaching and mentoring with institute projects and outside contracts.
- Deployment and users: The sources do not state where the assistant runs or how many people use it.
- Interview use: Hybrid retrieval with BM25, dense vectors and RRF; why a reranker; how intent accuracy was measured on held-out data; how test counts were structured; what was owned in a part-time lead role.

### P07. VectorGallery (smart_image_gallery)
- Type and period: Multimodal semantic image-search engine. The sources give no dates.
- Context: Repository under John's GitHub account. VectorGallery is the current product name.
- Solution: A local engine that searches an image collection by text or by a reference image. Images enter through frontend upload, bulk API upload, a monitored seed folder or existing JSONL datasets, with batch embedding and archiving of processed images.
- Architecture and stack: FastAPI, CLIP (clip-ViT-B-32, 512-dimensional vectors), Sentence Transformers, zvec with HNSW indexing, Pillow, JSONL persistence. Frontend in vanilla JavaScript and Tailwind CSS. Endpoints: GET /api/images, GET /api/search, POST /api/images/upload, POST /api/search/image, GET /api/health.
- Key decisions and trade-offs:
  - data.jsonl is the source of truth and the zvec index is a rebuildable search index.
  - At startup the app compares JSONL and vector counts and rebuilds the index if they differ.
  - Each image is decoded once per batch to cut processing overhead.
- Metrics:
  - 512 dimensions: CLIP vector size, documentation.
- Limits and unresolved issues: Current development has open accuracy problems: similar products are returned instead of the exact SKU, closely related electronic components are hard to separate, small text and labels are missed, and busy backgrounds interfere. The engine must not be described as having exact-SKU retrieval, OCR, object detection, metadata-filtered retrieval or reranking unless those are implemented. No accuracy metrics are recorded.
- Deployment and users: Runs locally. No real users are documented.
- Links: github.com/JohnJodinho/smart_image_gallery.
- Interview use: How CLIP shares an embedding space across text and images; why keep JSONL beside zvec; rebuilding a stale index; why semantic similarity fails at exact-product matching; adding metadata filtering and reranking.

## Backend, cloud and data engineering

### P08. Azure IoT Soil Monitoring and Telemetry Backend
- Type and period: Cloud and backend platform for IoT telemetry. Jul 2024 to Oct 2024.
- Context: Paid contract for an agricultural technology company, anonymised at John's request. The client is a traditional hardware company with its own hardware team. John was recommended by a colleague at Zibeh. The project is the client's intellectual property and the client kept administrative ownership of the Azure subscription.
- Related experience: E06, Contract AI, Backend and Cloud Solutions Engineer, agricultural technology company (Jos).
- Ownership: John worked only on cloud and backend: IoT Hub identities and ingestion, Azure Functions processing, PostgreSQL schema, FastAPI API, deduplication, validation, crop-specific thresholds, device-health monitoring, scheduled Excel reports, CI/CD, monitoring and documentation. The client's hardware team built the nodes and revised the SIM800L power supply. A separately contracted developer built the dashboard.
- Problem: The client needed a reliable path from 40 field nodes (ESP32, SIM800L, four-in-one soil sensor) to an existing dashboard built by another team, covering secure ingestion, storage, device monitoring and standard Excel reports.
- Solution: Nodes send JSON telemetry over MQTT to Azure IoT Hub. Routing sends it to an Event Hubs-compatible stream, where Python Azure Functions validate, deduplicate and store it in PostgreSQL, while raw payloads are archived in Blob Storage. A FastAPI service serves the dashboard. A timer-triggered function builds Excel reports from an approved template.
- Architecture and stack: Azure IoT Hub (MQTT 3.1.1, TLS 1.2, QoS 1, individual device credentials), Event Hubs-compatible endpoint, Azure Functions in Python, Azure Database for PostgreSQL Flexible Server, Blob Storage, FastAPI, Pydantic, SQLAlchemy, Alembic, openpyxl, Microsoft Entra ID, Key Vault, Application Insights, Azure Monitor, Azure Bicep, GitHub Actions, MkDocs Material, Pytest, Hypothesis, Postman.
- Key decisions and trade-offs:
  - Registered all 40 nodes with individual identities so one stolen or replaced node can be revoked without touching the others. A shared credential was rejected.
  - Terminated TLS on the ESP32 and kept the SIM800L as a modem only, because common SIM800L firmware lacks the TLS 1.2 that IoT Hub requires (ADR-003).
  - Enforced uniqueness on device ID plus sequence number, because MQTT QoS 1 can deliver a message more than once (ADR-009).
  - Stored measurement, ingestion and processing timestamps separately, so delayed readings are not shown as current.
  - Kept small infrastructure and no streaming cluster or Kubernetes, because 40 nodes did not justify it.
  - Excel as primary storage was rejected; reports show reading counts and coverage beside averages.
- Metrics:
  - 5 farms, 8 nodes per farm, 40 nodes, 3 crops (tomato, bell pepper, cucumber): project file scope.
  - 10 ADRs (ADR-001 to ADR-010) and a seven-worksheet Excel template: project file.
  - API average 142 ms, p95 318 ms, telemetry processing p95 2.1 s, 99.7% successful processing, 0 duplicate records, report generation 18 s: field acceptance results, measured in field tests.
  - 3,840 messages per day at a 15-minute interval: illustrative design scenario. The brief does not specify the telemetry interval.
- Issues faced and fixes: Intermittent GPRS, including in the rainy season, was handled with local buffering, controlled reconnects and signal monitoring. Buffered messages arrived out of order after reconnects, so history is ordered by measurement time. Early zone averages ignored missing readings, so expected readings, received readings and coverage were added. Excel files rendered inconsistently across spreadsheet applications, so the template, number formats and table ranges were standardised and validated before upload. SIM800L resets from power spikes were fixed by the hardware team.
- Limits and unresolved issues: The telemetry interval and the report cadence are not specified in the brief, and the file's reporting schedule is a proposal. The 3,840-message daily figure is an illustrative design scenario at a 15-minute interval. John did not work on firmware, hardware or the frontend.
- Deployment and users: Delivered and handed over to the client with documentation, including a non-technical operations manual. The sources do not give production message volumes or user counts.
- Interview use: Handling duplicate MQTT messages; why TLS ends on the ESP32; keeping reports honest when devices go offline; ordering delayed telemetry; separating soil alerts from device alerts; why a small architecture fit 40 nodes.

### P09. Nexus Audit
- Type and period: Distributed web crawler and website audit platform. The sources give no dates.
- Context: Crawler and console repositories under John's GitHub account.
- Solution: Crawls websites, extracts structured data, evaluates technical quality with deterministic rules and exposes results through an API, six MCP tools and an operator console.
- Architecture and stack: FastAPI, Redis Streams, Redis Lua scripts, Scrapling, Playwright, Supabase PostgreSQL, Appwrite Storage, SQLAlchemy async, GitHub Actions. Console: React 19, TypeScript 5.9, Vite, React Router, Vercel.
- Key decisions and trade-offs:
  - Redis Streams with independent workers, Pending Entries List recovery for abandoned tasks and a dead letter queue for failing targets.
  - Per-domain rate limiting in Lua scripts so limits are atomic across workers.
  - Persistence workers commit results and message identifiers before acknowledging stream entries, so redelivery is idempotent.
  - Structured records live in PostgreSQL and large Markdown and screenshots in Appwrite.
  - Deterministic audit rules instead of an LLM, to avoid cost, latency and variability on testable properties.
  - The console uses fetch-based SSE because bearer headers are needed. Tokens are short-lived and held in memory only.
- Metrics:
  - 16 boolean audit rules across SEO, security headers, Content Security Policy, HSTS, X-Frame-Options, accessibility and performance: documentation.
  - Five finding zones (Head, Content, Navigation, Footer, Server) and six MCP tools: documentation.
  - 147 automated pytest tests: crawler repository documentation.
- Limits and unresolved issues: No throughput, crawl-scale or latency figures are recorded.
- Deployment and users: Documented deployment on Render (backend), Supabase, Upstash Redis, Appwrite and Vercel, with the console at console.jouledynamics.me. No real users are documented.
- Links: github.com/JohnJodinho/nexus-audit-crawler; github.com/JohnJodinho/nexus-audit-console.
- Interview use: Why Redis Streams; recovering a task from a crashed worker; atomic rate limiting in Lua; at-least-once delivery versus idempotent persistence; why audit rules are not LLM-based; why fetch-based SSE.

### P10. Nigeria Humanitarian Intelligence Platform (N-HIP)
- Type and period: Data engineering and business intelligence. The sources give no dates.
- Context: Repository under John's GitHub account. Primary source is the UN OCHA Humanitarian Data Exchange (HDX HAPI v2).
- Problem: Consolidate humanitarian data for Nigeria and find operational response gaps.
- Solution: A pipeline extracts HDX HAPI data, validates it, normalises administrative identifiers, processes boundaries, loads PostgreSQL and exposes analytical views to a Power BI report. GitHub Actions runs daily ingestion.
- Architecture and stack: Python, Requests, Pydantic v2, Pandas and GeoPandas, Shapely, TopoJSON, PostgreSQL 17, PostGIS 3.4, Supabase, Power BI with DAX and Power Query, GitHub Actions, Pytest. Star-schema model: dimensions for states, LGAs, organisations and sectors; facts for needs, IDP displacement and operational presence.
- Key decisions and trade-offs:
  - Validate records before loading so bad data does not enter the warehouse.
  - Normalised dimensional model with analytical views, including pipeline observability.
  - A critical-gap rule: people in need of at least 50,000 and fewer than 10 partners.
- Metrics:
  - 37 states, 774 LGAs and 19 humanitarian clusters: platform documentation.
  - 7.85 million people in need across 65 crisis-affected LGAs: documented indicator from HDX data.
  - 3.83 million displaced people across 331 surveyed LGAs; 147 partner organisations: documented indicators.
  - 32 critical-gap LGAs affecting about 2.96 million people: platform estimate using the rule above.
  - Six analytical report pages plus an executive dashboard.
- Limits and unresolved issues: The indicator figures reflect HDX data at ingestion, and the data date is not stated. No data-quality failure rates are recorded.
- Deployment and users: A published Power BI report exists. No real users are documented.
- Links: github.com/JohnJodinho/nigeria-humanitarian-intelligence-platform.
- Interview use: ETL design; star schema and fact versus dimension tables; what PostGIS adds; handling inconsistent administrative identifiers; why validate before loading; how the 32 gap LGAs were found.

## IoT, embedded and hardware

### P11. NFC ear-tag system for a cattle ranch
- Type and period: IoT hardware and tracking system. Feb 2023 to Nov 2023.
- Context: Unpaid SIWES II internship at nHub Foundation (Jos), reporting to the CTO. nHub may be named.
- Related experience: E12, Embedded Systems and IoT Engineering Intern (SIWES II), nHub Foundation (Jos).
- Ownership: John helped build the system as part of the internship team. Individual task splits are not recorded.
- Solution: An NFC ear-tag system tracking each animal's immunisation and health status for a cattle ranch in Jos. John also studied how IoT could help local businesses.
- Limits and unresolved issues: Day-to-day tasks, tools, numbers and setbacks are not recorded. The CV is the only source.
- Interview use: How NFC tags map to animal records; what an internship team contributes; how IoT suits local businesses.

### P12. Dual-axis solar tracking system
- Type and period: Embedded and energy hardware. Feb 2023 to Nov 2023.
- Context: Unpaid SIWES II internship at nHub Foundation (Jos), reporting to the CTO.
- Related experience: E12, Embedded Systems and IoT Engineering Intern (SIWES II), nHub Foundation (Jos).
- Ownership: John worked in a team of four. Individual task splits are not recorded.
- Solution: A dual-axis solar tracking system built by the four-person team.
- Limits and unresolved issues: Design, tools, control method and results are not recorded. The CV is the only source.
- Interview use: Why dual-axis tracking; what John contributed in a team of four.

## Mechanical design and engineering

### P13. Semi-Autonomous Wheelchair
- Type and period: Final-year mechanical engineering project. 2024.
- Context: B.Eng. Mechanical Engineering final-year project at the University of Jos, done as a team.
- Related experience: Education entry in experiences.md, final year project (related internships E12, E13, E14).
- Ownership: Team Lead of 7, as the resume states. John says he led the team and that proof exists. Experiences lists electric arc welding on the wheelchair frame as evidence for that skill.
- Solution: A 24 V wheelchair platform with dual 450 W DC geared motors and a 24 V 40 Ah Li-ion pack, analysed in SolidWorks and tested on the ground.
- Key decisions and trade-offs: The sources do not record design alternatives.
- Metrics:
  - Factor of safety 3.2 and 2 mm maximum displacement: SolidWorks FEA at a 100 kg load (CV).
  - Tested at 85 kg on five surfaces at 6.9 to 8.1 km/h: CV.
  - Ramp stability tested at 5, 7 and 13 degrees: CV, outcomes not stated.
  - 2nd place, NSE Kenol Creativity Challenge 2024: CV, number of entries not recorded; John says proof exists.
- Limits and unresolved issues: The semi-autonomous functions, sensors and control design are not described in the sources.
- Deployment and users: A competition and university project. No real users are documented.
- Interview use: How the team of 7 was led; FEA setup and the factor of safety; motor and battery sizing; test plan across surfaces and ramps.

### P14. Automated Biogas and CHP System
- Type and period: Mechanical and energy engineering project. 2023.
- Context: Team project. Degree option was Processing and Energy.
- Ownership: Team Leader of 6 and one of two presenters, as the resume states. John says proof exists.
- Solution: An automated biogas and combined heat and power system with a five-year economic analysis.
- Metrics:
  - 3.4 benefit-cost ratio: five-year analysis, CV.
  - Finalist at the Nigeria Energy Forum, Lagos, 2023: CV, number of entries not recorded.
- Limits and unresolved issues: Design, sizing and automation details are not recorded.
- Interview use: How the economic analysis was set up; how a team of 6 was led; what was presented at the Forum.

## Freelance and client work

### P15. Freelance data-extraction and ETL pipelines
- Type and period: Freelance data engineering. 2022 to 2025. John counts experience from 2022 and describes 2022 to 2023 as mostly school plus side projects such as scraping gigs.
- Context: Fiverr, remote. Clients are not named. About five informal data-extraction gigs under NDA are excluded.
- Related experience: E10, Freelance AI and data systems, Fiverr (remote).
- Ownership: John built the pipelines (CV).
- Solution: Custom Python data-extraction and ETL pipelines for 20+ distinct Fiverr buyers across real-estate and transportation platforms, exporting CSV and Excel, including recurring daily deliveries. In interviews John uses the general term real-estate and travel platforms. If asked, the platforms may be named (Airbnb, AirDNA, Vrbo, Vacasa, Zillow, BlaBlaCar).
- Architecture and stack: Python, Flask, Playwright, API integration, Google and Azure Maps reverse geocoding.
- Metrics:
  - 20+ clients: distinct Fiverr buyers, not orders. A buyer may have placed more than one order.
- Limits and unresolved issues: Per-client scope, volumes and outcomes are not recorded.
- Deployment and users: Delivered to buyers as files, with some on a recurring daily schedule.
- Interview use: Building scrapers with Playwright; handling site changes; reverse geocoding; recurring delivery; working with remote clients.

## Stack index

| Purpose | Technology or tool | Project IDs |
|---|---|---|
| Languages | Python | P01, P03, P06, P08, P09, P10, P15 |
| Languages | TypeScript | P05, P06, P09 |
| Languages | JavaScript (vanilla) | P07 |
| Frameworks | FastAPI | P01, P03, P05, P06, P07, P08, P09 |
| Frameworks | Flask | P01 (prototype), P15 |
| Frameworks | React | P03, P05, P06, P09 |
| Frameworks | Celery | P05 |
| Frameworks | Pydantic | P01, P08, P10 |
| Frameworks | SQLAlchemy | P03, P08, P09 |
| Scraping and automation | Playwright | P09, P15 |
| Scraping and automation | Scrapling | P03, P09 |
| Data stores | PostgreSQL | P01, P03, P05, P06, P08, P09, P10 |
| Data stores | pgvector | P01, P06 |
| Data stores | PostGIS | P10 |
| Data stores | Supabase | P03, P06, P09, P10 |
| Data stores | Redis | P05, P09 |
| Data stores | ChromaDB | P02, P05 |
| Data stores | zvec | P07 |
| Data stores | Cloud Storage or Blob Storage | P01, P08 |
| AI and ML | Gemini 2.5 Flash | P01 |
| AI and ML | Groq-hosted models | P03, P05 |
| AI and ML | PyTorch and Transformers | P02, P04 |
| AI and ML | PEFT, TRL, LoRA | P02 |
| AI and ML | llama.cpp, GGUF, Ollama | P02 |
| AI and ML | ONNX Runtime and INT8 quantization | P02 (embeddings), P04, P05 |
| AI and ML | CLIP | P07 |
| AI and ML | Sentence Transformers | P03, P07 |
| AI and ML | Hybrid retrieval with RRF | P01, P06 |
| AI and ML | RAGAS | P01 |
| AI and ML | vLLM | P02 |
| Infrastructure | Google Cloud Run, Pub/Sub, Cloud SQL | P01 |
| Infrastructure | Azure IoT Hub, Functions, Blob Storage, Key Vault, Bicep | P08 |
| Infrastructure | GitHub Actions | P03, P08, P09, P10 |
| Infrastructure | Docker | P01, P05 |
| Infrastructure | Render, Vercel, Upstash | P09 |
| Infrastructure | Kaggle and Google Colab | P02 |
| Documents and BI | OpenPyXL | P01, P08 |
| Documents and BI | Power BI | P10 |
| Hardware | ESP32, SIM800L, MQTT | P08 |
| Hardware | NFC tags | P11 |
| Hardware | SolidWorks, DC geared motors, Li-ion pack | P13 |

## Metrics register

| Number | What it measures | Basis | ID |
|---|---|---|---|
| 98.2% | RFP job completion | README acceptance test, headline table; per-size table gives 96.0% to 99.0% | P01 |
| 94.1% and 91.8% | RFP extraction field precision and recall | README acceptance results; test-set details not remembered by John | P01 |
| 0.94, 0.91, 0.89, 0.92 | RAGAS faithfulness, answer relevancy, context precision, context recall | README; 120 cases from 18 RFPs; split used for RAGAS not stated | P01 |
| 0.92 and 0.88 | Product-match precision and recall | README evaluation results | P01 |
| 0.97 | Correct source-page attribution | README evaluation results | P01 |
| 3.8 and 11.6 minutes | Typical processing time, 100-page and 500-page RFP | README headline table | P01 |
| 3.4 and 11.2 minutes | Median completion time, 100-page and 500-page RFP | README per-size table, acceptance workload with worker concurrency 2 | P01 |
| 30 jobs, 29 completed, 1 failed | Load test | README; mixed 50-, 100- and 250-page PDFs over 10 minutes | P01 |
| US$0.31 and US$1.08 | Variable cost per 100-page and 500-page RFP | README acceptance workload, excludes shared baseline cost | P01 |
| 12 | ADRs delivered | README ADR register, confirmed by John | P01 |
| 22.4 tokens/s and 1.42 s | Qwen2.5-1.5B Q4_K_M generation speed and time to first token | Team report, profiler on hardware like the ADTC laptop | P02 |
| 1.84 GB and 986 MB | Qwen2.5-1.5B Q4_K_M peak RAM and file size | Team report | P02 |
| 10.54 tokens/s, 29.25 s, 2.60 GB | AfriqueGemma-4B Q4_K_M speed, time to first token, peak RAM | Team report | P02 |
| 72.4% and 71.5% | SFT evaluation accuracy, Qwen and AfriqueGemma | Team report; token-level, not task-level | P02 |
| 1.1374 at step 620 | AfriqueGemma best evaluation loss | Model README and team report, 1.09 epochs | P02 |
| 1.5598 | Qwen best evaluation loss | Team report configuration table, 3 epochs, learning rate 4e-5 | P02 |
| 84.68 | ADTC profiler efficiency score | Team leader's submitted profiler run | P02 |
| 62.11, 26.20, 84.68, 55.85 | Round 1 accuracy, performance, efficiency, total | projects.md, from files and screenshots | P02 |
| Top 20 of about 200 submitting teams | ADTC semifinalist, no rank given | John and organisers' announcement; about 2,000 teams interested | P02 |
| 5,517 and 2,577 | Multilingual set (AfriqueGemma) and final English set (Qwen) | Team report, separate datasets | P02 |
| 150 prompts | John's notebook evaluation | John; visual check, no aggregate score | P02 |
| 65 listings | Active property listings | README snapshot, not current inventory | P03 |
| 25% and 7 days | Anomaly threshold and trailing baseline | README design values | P03 |
| 18 tools, more than 75% | Registered agent tools; schema token reduction | README; reduction method not described | P03 |
| 94.29% and 94.13% | AfroXLMR accuracy and macro F1 | 105 held-out WhatsApp samples | P04 |
| 62.59% and 62.68% | AfroXLMR accuracy and macro F1 | 31,143 held-out public samples | P04 |
| 46.74% | Nigerian Pidgin accuracy | Public benchmark | P04 |
| 6 samples at 100% | Code-mixed WhatsApp subgroup | Not evidence of generalisation | P04 |
| 469.93 MB to 112.92 MB (75.97%) | Model size, FP32 to INT8 | README benchmark | P04 |
| About 42 ms to about 8.2 ms | CPU inference time | README benchmark, hardware not stated | P04 |
| 140,256 and 1,058 | Public and WhatsApp dataset sizes | README | P04 |
| 274, 263, 69 | Active-release chunks, backend tests, widget tests | CV | P06 |
| 215 and 130 | Retrieval cases and FAQ-tuner cases | CV | P06 |
| 92% | Held-out intent accuracy | CV; held-out set size not stated | P06 |
| 40 nodes, 5 farms, 8 per farm | Deployment scope | Project file | P08 |
| 10 | ADRs delivered | Project file | P08 |
| 142 ms, 318 ms, 2.1 s, 99.7%, 0 duplicates, 18 s | API average, API p95, processing p95, processing success, duplicate records, report generation | Field acceptance results, measured in field tests | P08 |
| 3,840 per day | Messages at a 15-minute interval | Illustrative scenario; interval not specified in the brief | P08 |
| 147 | Automated pytest tests | Crawler repository documentation | P09 |
| 16 | Boolean audit rules | Documentation | P09 |
| 37, 774, 19 | States, LGAs, humanitarian clusters covered | Platform documentation | P10 |
| 7.85 million and 3.83 million | People in need (65 LGAs); displaced people (331 LGAs) | Documented indicators from HDX data | P10 |
| 147 and 32 | Partner organisations; critical-gap LGAs | Platform documentation; gap rule is at least 50,000 in need and fewer than 10 partners | P10 |
| About 2.96 million | People in the 32 gap LGAs | Platform estimate | P10 |
| 3.2 and 2 mm | Factor of safety and maximum displacement | SolidWorks FEA at 100 kg, CV | P13 |
| 85 kg, five surfaces, 6.9 to 8.1 km/h | Ground test conditions | CV | P13 |
| 2nd place | NSE Kenol Creativity Challenge 2024 | CV; entries not recorded | P13 |
| 3.4 | Benefit-cost ratio | Five-year analysis, CV | P14 |
| Finalist | Nigeria Energy Forum, Lagos, 2023 | CV; entries not recorded | P14 |
| 20+ | Fiverr clients | Distinct buyers, not orders | P15 |

## Honest limits
- P01 has no stated user count, and John cannot recall test-set details beyond the README. Its handover checklist is not marked as completed.
- P02 reached the top 20 semifinalists with no ranking and did not reach the final. The submitted efficiency score was not produced by John. The final model is English only. No task-level accuracy exists and the 150-prompt evaluation was a visual check.
- P03, P04, P05, P07, P09 and P10 have no documented real users. No dates are given for them.
- P04 is tested on a private 105-sample WhatsApp set, and its Pidgin accuracy on the public benchmark is 46.74%.
- P05 has no recorded evaluation of retrieval or answer quality.
- P06 figures come from a CV, and other Zibeh CV figures have not been reviewed by John.
- P07 has open accuracy problems with exact products and must not be described as exact-SKU retrieval.
- P08 acceptance figures are field measurements. John did not work on firmware, hardware or the frontend. The telemetry interval and report cadence are not specified in the brief.
- P11 and P12 are internship projects with thin detail. P13 and P14 rest on the resume and CV, and John's team leadership is stated only as the resume states it.
- P15 holds no per-client detail, and five NDA gigs are excluded.

## Claims guardrails

Safe to say:
- John built every version of the RFP platform and designed its async job architecture, hybrid retrieval and deterministic document generation (P01).
- In the README acceptance results for P01, extraction precision was 94.1% and recall 91.8%, with RAGAS faithfulness 0.94.
- John ran and debugged the fine-tuning and quantization pipelines for Homa and ran his own 150-prompt evaluation. The team profiler showed 22.4 tokens/s and 1.42 s time to first token for the final model (P02).
- Homa was a top 20 semifinalist of about 200 submitting teams in ADTC 2026.
- The final Homa model was chosen after benchmarking, on speed, time to first token and RAM.
- John worked on the cloud and backend side of the Azure IoT platform (P08).
- John fine-tuned and quantized AfroXLMR Mini, with the held-out WhatsApp and public benchmark scores stated separately (P04).
- John is Team Lead of 7 on the wheelchair project and Team Leader of 6 on the biogas project, as the resume states.

Avoid saying:
- That Homa switched models because of thermal throttling, that John measured the 84.68 efficiency score, or that Homa ranked in the top 20.
- That the final Homa model supports four languages, or that it has a median latency of about 4 s.
- That the P08 acceptance numbers or 3,840 daily messages are measured production results, or that John built the hardware, firmware or dashboard.
- That John built the Arduino and Raspberry Pi projects at Zibeh (students built them; see experiences.md).
- That VectorGallery has exact-SKU retrieval, OCR, object detection, metadata filtering or reranking.
- That AfroXLMR scores 94.29% on public multilingual data, or that its code-mixed subgroup result shows generalisation.
- That any project has real users unless a source says so.
- That named clients are known: the RFP client, the two construction companies and five data gigs under NDA, and the IoT client are not named.

## Resolved decisions
- IoT role title: Contract AI, Backend and Cloud Solutions Engineer, because experiences.md wins for titles.
- IoT scope: cloud and backend only, because John states so and it narrows the claim.
- IoT NDA: client described generically, because the file says NDA, John says none, and both support anonymising.
- IoT telemetry interval: not specified, because John's notes treat the 15-minute figures as illustrative.
- IoT acceptance results: measured in field tests, not simulated. The file's 'simulated' label was a compilation error, corrected at John's confirmation on 18 Dec 2026.
- IoT reporting cadence: not stated, because the revised schedule is a proposal and the brief gives none.
- IoT farm area: about 2 hectares or more per farm in the sources, and no total area is claimed, as the narrower choice.
- RFP timings: both kept, typical 3.8 and 11.6 minutes and median 3.4 and 11.2 minutes, because the bases differ.
- RFP completion rate: 98.2% in the headline table with the per-size range shown, because the bases differ.
- RFP extraction precision and recall: 94.1% and 91.8%, because that is the more specific figure.
- RFP OCR: Google Document AI OCR, because the README is more specific than experiences.md.
- RFP client and portfolio names: left out, because experiences.md says describe generally.
- Homa pivot reason: benchmark-based, because experiences.md and the team report show no throttling.
- Homa speed: 22.4 tokens/s and 1.42 s from the team report, and the 20 tokens/s and 4 s figures dropped as superseded and unsourced.
- Homa AfriqueGemma method: LoRA, because John corrected QLoRA.
- Homa Qwen best evaluation loss: 1.5598 from the team report, because it is the more detailed source and the higher value.
- Homa artifact sizes: 3.09 GB, 986 MB and 1.15 GB from the team report, because earlier notes were unverified.
- Homa interest count: about 2,000 and about 200 submitting, because experiences.md is the later source.
- Homa datasets: 5,517 multilingual for AfriqueGemma and 2,577 English for Qwen, kept separate.
- Homa 150-item evaluation: described as John's 150-prompt notebook check and as a 150-question benchmark in projects.md, kept as stated without merging scores.
- Homa ownership: John's items from experiences.md plus projects.md items; teammate items kept as teammates'.
- Zibeh assistant facts: taken from the Software CV only, because John says it is the only correct source.
- Zibeh other CV figures: left out of metrics, because John has not reviewed them.
- Power BI link: removed, because it carries an embedded report key.
- Third-party individuals: referred to by role, because names are personal identifiers.

## Source map
- P01: README__5_.md (RFP Intelligence README), Experiences.md (E05).
- P02: Homa_model.md, README.md (AfriqueGemma-4B model README), projects.md (Project 7), Experiences.md (E02).
- P03: projects.md (Project 2), Experiences.md (scope note).
- P04: projects.md (Project 3).
- P05: projects.md (Project 5), Experiences.md (scope note).
- P06: Experiences.md (E07, detail ledger).
- P07: projects.md (Project 6).
- P08: Project_Azure-Based_IoT_Soil_Moni.md, Experiences.md (E06).
- P09: projects.md (Project 1).
- P10: projects.md (Project 4).
- P11, P12: Experiences.md (E12).
- P13: Experiences.md (education, projects pointer list, skills matrix).
- P14: Experiences.md (competitions, memberships, projects pointer list).
- P15: Experiences.md (E10).

## Critical issues
- Several Zibeh CV figures (500+ PDFs, 10,000+ chunks, 65% latency cut, 98.5% grounding, 25% time cut) have no supporting basis in any source. They are left out of the metrics register and not used in claims.
- The Power BI link in projects.md carried an embedded report key. It was removed and only the repository is listed.

END OF PROJECTS
