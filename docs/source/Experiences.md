# EXPERIENCES: John Albarka Ibrahim
Compiled: 11 December 2026    Sources: Olam Agri CV, Software/AI/Data Generalist CV, AI Engineer CV, RFP Intelligence README, Azure IoT soil monitoring project file, Homa (Fallback AI) team report, voice intake session

Tag legend: [CV] from a CV file. [STATED] said by John in this session or in an uploaded project document he confirmed as factual. [UNVERIFIED] John was unsure or no source exists.

Scope notes from John: five informal data-extraction gigs under NDA are kept out of this file. Personal projects (Joule Dynamics platform, SentimentScope) are left out. The Software/AI/Data Generalist CV is the only correct source for Zibeh website assistant facts.

## 1. Timeline (month by month)
| Period | What I was doing | Entry ID | Gap or overlap note |
|---|---|---|---|
| Jul 2020 to Oct 2020 | Automobile trainee, Kano | E14 | |
| Nov 2020 to Oct 2021 | Not discussed | | Gap, not explained in session (degree runs 2018 to 2024) |
| Nov 2021 to Jan 2022 | SIWES I, mechanical intern | E13 | |
| Feb 2023 to Nov 2023 | SIWES II, embedded systems and IoT intern | E12 | |
| Jun 2022 to Aug 2022 | Annotation and review tasks, Appen and TELUS International | E11 | Overlaps E12 |
| 2022 to 2025 | Fiverr freelance data extraction | E10 | Overlaps many entries |
| 2022 to 2023 | Mostly at school, side projects such as scraping gigs | E10 | Stated by John |
| Jul 2023 to Jan 2025 | Microsoft Learn Student Ambassador (Beta) | E09 | Overlaps E06, E07, E08 |
| Jan 2024 | Start at Zibeh Institute of Technology, hardware and robotics track | E07 | |
| Feb 2024 to May 2024 | 3MTT / A+ Computer Training, AI/ML trainer | E08 | Overlaps E07 |
| Jul 2024 to present | Zibeh software, AI/ML and data track | E07 | Overlaps most later entries |
| Jul 2024 to Oct 2024 | AgTech IoT backend contract | E06 | Overlaps E07 |
| Sep 2024 | Graduated, B.Eng. Mechanical Engineering | Section 3 | |
| Nov 2024 to Mar 2025 | RFP platform client contract | E05 | Overlaps E07 |
| May 2025 | TeKnowledge bootcamp (one week) | E04 | Overlaps E07 |
| Jun 2025 to Jun 2026 | NYSC service, school teacher in Bauchi | E03 | Weekly travel to Jos for Zibeh |
| Jul 2026 to Oct 2026 | Fallback AI, AI/ML engineer (voluntary) | E02 | Overlaps E03, E07 |
| Nov 2026 | One TELUS image-evaluation task | E01 | |

## 2. Work, internship, freelance, teaching and volunteer entries

### E01. AI image-evaluation task, TELUS Digital (remote)
- Type and mode: single task, remote
- Dates: Nov 2026 [STATED]
- May the employer or client be named? Yes [STATED]
- Summary: One task on TELUS only, no Appen. Evaluated and annotated generative AI image-editing outputs against detailed guidelines, judging overall quality, lighting consistency, depth-of-field realism and leftover artifacts [STATED].
- Number of tasks: one [STATED]
- CV wording versus reality: "Jun 2022 to Nov 2026" on the Software CV merges two separate periods. Needs rewording (see Section 12).

### E02. AI/ML Engineer, Fallback AI (remote)
- Type and mode: voluntary, remote [STATED]
- Dates: Jul 2026 to Oct 2026, finished [STATED]
- May the employer or client be named? Not asked directly. Fallback AI appears by name on the CV. See Open items.
- Reported to (role) / worked with: team leader and cloud computing expert (Ibrahim Sule), who ran the official profiler and checked work against project requirements. Three core members: John as AI/ML engineer, Somto Chukwu as data engineer and data curator, Ibrahim Sule as team leader [STATED].
- Summary: Team built Homa, an offline agricultural assistant for low-end laptops (8 GB RAM, 4 vCPUs) for the Africa Deep Tech Challenge (ADTC) 2026 [STATED]. John fine-tuned and quantized the models [STATED].
- Responsibilities: ran and debugged the training and quantization pipelines for AfriqueGemma-4B and Qwen2.5-1.5B-Instruct on Kaggle and Google Colab only. Both used LoRA (AfriqueGemma-4B was first said to be QLoRA, then corrected by John to LoRA). Exported to GGUF for CPU-only deployment, llama.cpp for inference [STATED].
- What I owned versus what others owned: John owned fine-tuning, quantization and his own 150-prompt notebook evaluation. Somto gathered data from different platforms. Ibrahim ran the official profiler (accuracy, efficiency, performance, time to first token, tokens per second). John also ran the profiler on his own side during development, but the submitted run was Ibrahim's [STATED].
- Achievements with proof: team reached the top 20 semifinalists. About 2,000 teams showed interest, about 200 submitted, 20 were announced as semifinalists without ranking, ranking happened only at the 10-team finals, which the team did not reach [STATED]. Proof: organizers' announcement and the public repositories (links in the team report).
- Evaluation done by John: 150 prompts, from team members plus his own, run in a notebook and checked by eye for groundedness, identity (who owns the model, the Fallback AI team, its purpose) and sound agricultural advice [STATED].
- Final model results (team report, profiler): Qwen2.5-1.5B Q4_K_M, 22.4 tokens/s, 1.42 s time to first token, 1.84 GB peak RAM, 986 MB file, 72.4% SFT evaluation accuracy [STATED]. AfriqueGemma-4B: 10.54 tokens/s, 29.25 s time to first token, 2.60 GB peak RAM, 71.5% [STATED]. The 84.68 efficiency score came from Ibrahim's profiler run [STATED].
- Tools, languages, platforms: PyTorch, Transformers, PEFT, TRL SFTTrainer, LoRA, llama.cpp, GGUF (F16, Q4_K_M, Q5_K_M), Ollama, Kaggle, Google Colab, ChromaDB, afro-xlmr-mini embeddings (ONNX INT8) [STATED, team report].
- Hardest problem and how I solved it: AfriqueGemma-4B was too slow to first token (29.25 s) and heavier on RAM for the target laptop. Team benchmarked smaller models (Phi-3-Mini, Gemma-2-2B, Qwen2.5-1.5B) and switched to Qwen2.5-1.5B-Instruct, which was already instruction-tuned with native ChatML. Also fixed a CUDA out-of-memory failure during adapter merging by merging on CPU [STATED, team report].
- Design decisions and tradeoffs: final Qwen model trained on 2,577 cleaned English pairs (about 1,400 duplicates removed, 252 knowledge-graph examples, corrective examples). The earlier multilingual set of about 5,517 examples (English, Hausa, Igbo, Yoruba) trained AfriqueGemma only. Standard Q4_K_M beat IQ4_XS on CPU speed. Offline RAG is optional because irrelevant retrieval sometimes hurt answers [STATED, team report].
- Why I started / why I left or moved on: role ended Oct 2026. Reasons for joining and leaving not stated.
- Teaching or client details: not applicable
- CV wording versus reality: see Section 12 (pivot reason, speed numbers, dataset, method, evaluation line).
- Likely interview questions this entry answers: Why did you switch from a 4B to a 1.5B model? How did you evaluate groundedness? What did you personally own on a three-person team? How did you handle an 8 GB RAM limit?

### E03. School teacher, NYSC service (Bauchi)
- Type and mode: national service, on-site in Bauchi [STATED]
- Dates: Jun 2025 to Jun 2026, completed, discharge certificate obtained [CV]
- May the employer or client be named? Not asked.
- Summary: Served as a school teacher in Bauchi. John keeps this off his CV and shares it only if asked in an interview. Bauchi is under two hours from Jos, so he travelled to Jos weekly for non-virtual duties at Zibeh [STATED].
- Open details: school name, subjects, class sizes not recorded.

### E04. Virtual AI/ML Trainer, TeKnowledge (remote)
- Type and mode: paid, single bootcamp, remote [STATED]
- Dates: May 2025, one week [STATED]
- May the employer or client be named? Yes [STATED]
- Summary: Azure AI and Microsoft Copilot bootcamp covering LLM integration, AI services, and working conversational and automation prototypes [CV]. Participants: 50+ [STATED, John's decision].
- CV wording versus reality: the Software CV's "70+ participants" combined TeKnowledge and 3MTT. Needs rewording.

### E05. RFP Intelligence and BlueSheet platform, freelance client contract (remote)
- Type and mode: contract, remote, client in the United States, found through Fiverr [STATED]
- Dates: Nov 2024 to Mar 2025 [STATED]. Original delivery Q4 2024, architecture modernisation 2025 [STATED, README].
- May the employer or client be named? No. John chooses not to name the client even though no NDA was signed. Describe as "a US-based water-sector construction and infrastructure contractor" [STATED].
- How found, scope, payment: client messaged John under his active document-analysis gig on Fiverr. First version was fixed pay, then the client retained him in a contractual role [STATED].
- Summary: converted water-industry RFP PDFs into structured bid intelligence. Output is an Excel BlueSheet plus an optional Word bid-analysis report [STATED, README].
- What I owned: John built all versions (the original Q4 2024 Flask prototype and the modernised platform) [STATED].
- Achievements with proof (README, John says all figures are factual): up to 1,000-page PDFs, 100 MB limit, 50-page batches, 30 concurrent jobs, 98.2% job completion in acceptance test, 94.1% field precision, 91.8% recall, RAGAS faithfulness 0.94, context recall 0.92, answer relevancy 0.91, context precision 0.89, typical 100-page RFP in 3.8 minutes, 500-page in 11.6 minutes [STATED]. John cannot recall test-set details beyond the README.
- Tools, languages, platforms: Python, Flask (prototype), FastAPI, Google Cloud Run, Pub/Sub, Cloud SQL PostgreSQL with pgvector, Cloud Storage, Gemini (2.5 Flash for routine inference), text-embedding-005, PyMuPDF with OCR, OpenPyXL, python-docx, Pydantic, hybrid retrieval with RRF [STATED, README].
- Hardest problem and how I solved it: the prototype held state in process-local Python queues, so long RFPs timed out and state vanished across Cloud Run instances. Rebuilt as durable asynchronous document-processing jobs with explicit states and retry-safe stages [STATED, README].
- Documentation delivered: Technical Design Document, 12 ADRs, OpenAPI specs, data-quality validation test plan, user and developer onboarding guides [STATED].
- Reported to / worked with: not recorded.
- CV wording versus reality: see Section 12. Similar work for two further companies was under an NDA with a signed MOU. John does not want details recorded [STATED].

### E06. Contract AI, Backend and Cloud Solutions Engineer, agricultural technology company (Jos)
- Type and mode: paid contract [STATED, CV]. Jos, mainly cloud and backend work.
- Dates: Jul 2024 to Oct 2024 [CV, project file]
- May the employer or client be named? No. The project file says the name is withheld under an NDA. John says there was no NDA but wants client details anonymized. Treat as anonymous [STATED].
- How found: recommended by a colleague at Zibeh [STATED].
- Scope: Azure IoT soil-monitoring and telemetry backend for 5 greenhouse farms, 8 nodes per farm, 40 ESP32 + SIM800L nodes. Crops: tomato, bell pepper, cucumber [STATED, project file]. John worked only on cloud and backend. The client was a traditional hardware company with its own hardware team, and a separate contracted frontend developer built the dashboard [STATED]. Project is the client's intellectual property.
- Responsibilities: Azure IoT Hub (MQTT over TLS 1.2), Event Hubs, Azure Functions, PostgreSQL, FastAPI, sequence-based deduplication, schema validation, crop-specific thresholds, device-health monitoring, scheduled Excel reports with OpenPyXL (7-worksheet template), CI/CD, monitoring [STATED, project file].
- Documentation: TDD, 10 ADRs (ADR-001 to ADR-010), FastAPI/OpenAPI integration guide, data-quality test plans, MkDocs site, non-technical operations manual [STATED].
- Hardest problem and how I solved it: SIM800L modem lacks TLS 1.2 support needed by Azure IoT Hub, so TLS was moved to the ESP32. Also handled duplicate MQTT delivery with sequence-number idempotency, intermittent GPRS with retry and buffering, delayed telemetry by separating measurement, ingestion and processing timestamps, and added reading counts and coverage so incomplete reports are visible [STATED, project file].
- Note: the project file says telemetry frequency was not specified. The 15-minute capacity figures in the file are illustrative, not measured [STATED, project file].
- Likely interview questions: How did you deal with duplicate MQTT messages? Why terminate TLS on the ESP32? How do you keep reports honest when devices go offline?

### E07. AI/ML and Data Lead Engineer, Zibeh Institute of Technology (Jos)
- Type and mode: part-time, paid, ongoing [STATED]
- Dates: Jan 2024 to present. Software, AI/ML and data track started Jul 2024. Hardware and robotics track runs from Jan 2024 [STATED].
- Title (John's decision): AI/ML and Data Lead Engineer [STATED]. The Olam CV title "Lead Technologist, AI and Robotics" covers the hardware track.
- May the employer or client be named? Yes [STATED]
- Reported to: the COO [STATED]
- Summary: leads AI/ML and data engineering work and teaches. Software track mentors 50+ learners in Python, SQL, Power BI and applied AI/ML with an 80%+ practical project completion rate [CV]. Hardware track trained 40+ professional-program students in embedded systems, automation and IoT [CV]. Counts are for separate tracks [STATED].
- Selected initiative, institutional AI website assistant: Python 3.12, FastAPI, PostgreSQL/Supabase, pgvector, React/TypeScript widget, hybrid retrieval (BGE 768-dim, BM25, RRF), Cohere reranking, SSE streaming, 274-chunk active releases, 263 backend tests, 69 widget tests, 215 retrieval cases, 92% held-out intent accuracy. Per John, the Software/AI/Data Generalist CV is the only correct source for these facts [CV, STATED].
- Hardest problem: balancing classroom teaching and mentoring with other institute projects while working on outside contracts and jobs, since the role is part time [STATED].
- Hardware projects: the 10+ Arduino and Raspberry Pi projects were all built by students [STATED].
- Other CV claims not discussed in session: 500+ PDFs, 10,000+ chunks, 65% latency cut, 98.5% grounding, 25% time cut for a seven-person analyst team [CV, unreviewed by John beyond directing me to the Software CV].
- CV wording versus reality: see Section 12.

### E08. AI/ML Trainer, 3MTT / A+ Computer Training Technology Ltd. (Bauchi and virtual)
- Type and mode: paid, hybrid. On-site in Bauchi every Friday, the other two or three days of the week virtual [STATED]
- Dates: Feb 2024 to May 2024 [CV]
- May the employer or client be named? Yes [STATED]
- Summary: 12-week applied AI/ML programme covering Python, machine learning, computer vision, LLM fundamentals and generative AI [CV]. Participants: 20+ [STATED, John's decision]. 90% hands-on project completion rate [CV]. Software CV claims 90% to 100%, which differs; only 90% is on the AI Engineer CV.
- CV wording versus reality: Software CV's "70+ participants" merged TeKnowledge and 3MTT. Needs rewording.

### E09. Microsoft Learn Student Ambassador (Beta), University of Jos and Jos at large
- Type and mode: voluntary community role [STATED]
- Dates: Jul 2023 to Jan 2025. John says these are the correct dates, with proof available [STATED]
- May the organization be named? Yes, Microsoft Learn Student Ambassador is a public programme.
- Summary: organised technical workshops and community sessions on Responsible AI, LLMs, Microsoft Azure and emerging AI technologies [STATED]. Organised 8+ technology and data events reaching 200+ students [STATED].
- Not on any CV. Decide whether to add it.

### E10. Freelance AI and data systems, Fiverr (remote)
- Type and mode: freelance, remote
- Dates: 2022 to 2025 [CV]. John counts experience from 2022 and describes 2022 to 2023 as mostly school plus side projects such as scraping gigs [STATED].
- May the platform be named? Yes. Clients are not named.
- Scope: custom Python data-extraction and ETL pipelines (Flask, Playwright, API integration, Google and Azure Maps reverse geocoding) for 20+ clients across real-estate and transportation platforms, exporting CSV and Excel, including recurring daily deliveries [CV].
- Client count definition: distinct Fiverr buyers. A buyer may have placed more than one order [STATED].
- Platform names (Airbnb, AirDNA, Vrbo, Vacasa, Zillow, BlaBlaCar): John says they can be mentioned, but in interviews use a general term such as "real-estate and travel platforms" unless asked which [STATED].
- NDA note: about five informal data-extraction gigs under NDA are kept out of this file [STATED].

### E11. Annotation and review tasks, Appen and TELUS International (remote)
- Dates: Jun 2022 to Aug 2022 [STATED]
- Summary: data annotation, labeling and review tasks following detailed client guidelines; kept work accurate and consistent to quality standards; flagged unclear guidelines and edge cases to project leads; worked remotely across several projects on flexible schedules [STATED].
- Task count: cannot remember [STATED]
- May the employers be named? Yes [STATED]

### E12. Embedded Systems and IoT Engineering Intern (SIWES II), nHub Foundation (Jos)
- Type and mode: unpaid internship [STATED]
- Dates: Feb 2023 to Nov 2023 [CV]
- May the employer be named? Yes [STATED]
- Reported to: the CTO [STATED]
- Summary: worked in a team of four on a dual-axis solar tracking system. Studied how IoT could help local businesses and helped build an NFC ear-tag system tracking each animal's immunisation and health status for a cattle ranch in Jos [CV].

### E13. Mechanical Engineering Intern (SIWES I), Fix It Automobile Works (Jos)
- Type and mode: unpaid internship [STATED]
- Dates: Nov 2021 to Jan 2022 [CV]
- May the employer be named? Yes [STATED]
- Reported to: the chief technician [STATED]
- Summary: 20+ car repairs, mostly Mercedes-Benz, seeing about 90% through from start to finish. Maintenance of hydraulic jacks, screw jacks and engine cranes. Worked on gearboxes and engine systems, learned the OBD scanner, followed lifting and hydraulic safety rules [CV].

### E14. Automobile Trainee, Ojomash Automobile Clinic (Kano)
- Type and mode: unpaid [STATED]
- Dates: Jul 2020 to Oct 2020 [CV]
- May the employer be named? Yes [STATED]
- Reported to: the chief technician [STATED]
- Summary: 25+ repairs from diagnosis to fix, 7+ minor repairs handled independently in the last two months. Maintenance of hydraulic and screw jacks and engine cranes; worked on gearboxes, alternators and wiper motors [CV].

## 3. Education
- Degree, institution, dates: B.Eng. Mechanical Engineering, First Class Honours, University of Jos, 2018 to 2024, graduated September 2024, CGPA 4.63/5.00, Departmental Best Graduating Student, option Processing and Energy [CV]
- Final year project: Semi-Autonomous Wheelchair, team lead of 7, 2nd place at the NSE Kenol Creativity Challenge 2024. John says proof exists, and he led the team; stick to what the resume says [STATED, CV]. Details: 24V platform, SolidWorks FEA at 100 kg gave factor of safety 3.2 and 2 mm maximum displacement, dual 450W DC geared motors, 24V 40Ah Li-ion pack, tested at 85 kg on five surfaces at 6.9 to 8.1 km/h, ramp stability at 5, 7 and 13 degrees [CV].
- Related internships: E12, E13, E14.
- Date differences: Olam CV says September 2024, other CVs say 2024. No conflict.
- National Youth Service Corps: Jun 2025 to Jun 2026, completed (see E03) [CV].

## 4. Certifications and training
| Name | Issuer | Date | Expiry | Evidence available? | What I can actually do with it |
|---|---|---|---|---|---|
| Azure AI Engineer Associate (AI-102) | Microsoft | 2024 [STATED] | 28 Dec 2026 [STATED] | Not asked | Not recorded |
| Azure AI Fundamentals (AI-900) | Microsoft | 2024 [STATED] | Not stated | Not asked | Not recorded |
| Azure Data Fundamentals (DP-900) | Microsoft | 2023 [STATED] | Not stated | Not asked | Not recorded |
| Azure Fundamentals (AZ-900) | Microsoft | 2023 [STATED] | Not stated | Not asked | Not recorded |
| Python 3 Programming Specialization | University of Michigan (Coursera) | Not stated | None | Not asked | Not recorded |
| Coding for Everyone: C and C++ Specialization | UC Santa Cruz (Coursera) | Not stated | None | Not asked | Not recorded |
Note: Power Platform Fundamentals (PL-900) appears on the Software CV only. John's list omitted it. See Section 11.

## 5. Competitions, awards and recognition
| Name | Placement | Date | Number of entries or basis | Project | Evidence |
|---|---|---|---|---|---|
| NSE Kenol Creativity Challenge | 2nd place | 2024 [CV] | Not recorded | Semi-autonomous wheelchair | John says proof exists [STATED] |
| Nigeria Energy Forum, Lagos | Finalist | 2023 [CV] | Not recorded | Automated Biogas and CHP system | Proof exists per John (project-level) [STATED] |
| Africa Deep Tech Challenge 2026 | Top 20 semifinalist, no rank given | 2026 [STATED] | About 2,000 interested, about 200 submitted [STATED] | Homa (Fallback AI) | Organizers' announcement, public repositories |
| Departmental Best Graduating Student | Award | 2024 [CV] | Not recorded | | Not asked |

## 6. Memberships, leadership and community roles
- Microsoft Learn Student Ambassador (Beta), Jul 2023 to Jan 2025: 8+ events, 200+ students [STATED]
- Graduate Member, Nigerian Institution of Mechanical Engineers (NiMechE), Feb 2026: certificate held, no other role [STATED]
- Team Lead of 7 (wheelchair) and Team Leader of 6 (biogas): John states he was the leader; stick to the resume [STATED]

## 7. Projects pointer list (details belong in projects.md)
| Project | Dates | My role | Outcome | In projects.md? |
|---|---|---|---|---|
| Semi-Autonomous Wheelchair | 2024 | Team Lead of 7 | 2nd place, NSE Kenol Creativity Challenge | Not checked |
| Automated Biogas and CHP System | 2023 | Team Leader of 6, one of two presenters | Finalist, Nigeria Energy Forum, Lagos; 3.4 benefit-cost ratio on five-year analysis [CV] | Not checked |
| Homa (Fallback AI) | Jul to Oct 2026 | Fine-tuning and quantization | ADTC 2026 semifinalist | See E02 |
| RFP Intelligence and BlueSheet platform | Nov 2024 to Mar 2025 | Sole builder | See E05 | See E05 |
| Azure IoT soil monitoring | Jul to Oct 2024 | Backend and cloud | See E06 | See E06 |
| Zibeh website assistant | 2024 to present | Lead | See E07 | See E07 |
Personal projects (Joule Dynamics platform, SentimentScope) are excluded at John's request.

## 8. Skills evidence matrix
John asked for no skill tiers. Years and evidence are listed without levels.
| Skill | Years | Where used (Entry IDs) | Strongest proof | Honest level |
|---|---|---|---|---|
| Python | Since 2022 [STATED] | E05, E06, E07, E10 | RFP platform, IoT backend | Not tiered |
| SQL and PostgreSQL | Not stated | E05, E06, E07 | RFP and IoT schemas | Not tiered |
| FastAPI | Not stated | E05, E06, E07 | RFP and IoT APIs | Not tiered |
| RAG and retrieval | Not stated | E05, E07 | RAGAS scores in README | Not tiered |
| Model fine-tuning and quantization | Not stated | E02 | Homa GGUF artifacts | Not tiered |
| Azure and GCP | Not stated | E05, E06 | Cloud Run, IoT Hub | Not tiered |
| Power BI and Excel | Not stated | E07 | Teaching and reporting | Not tiered |
| Embedded systems, Arduino, Raspberry Pi | Not stated | E07, E12 | nHub projects, student projects | Not tiered |
| Electric arc welding, workshop maintenance | Not stated | E13, E14, wheelchair | Wheelchair frame | Not tiered |

## 9. Languages and communication
- English: fluent. Nigerian Pidgin: fluent. Yoruba: conversational. Hausa: beginner [STATED]
- Speaking and writing notes: not recorded.

## 10. Numbers I can defend
| Number | What it measures | Basis | Source | Safe wording |
|---|---|---|---|---|
| 4+ years | Total experience, building and tutoring | Counted from 2022 | STATED | "4+ years since 2022" |
| 40+ and 50+ | Zibeh hardware learners and software learners | Separate tracks | STATED | "40+ hardware and 50+ software learners" |
| 20+ | 3MTT participants | Not recorded | STATED | "20+ participants" |
| 50+ | TeKnowledge participants | Not recorded | STATED | "50+ participants" |
| 8+ events, 200+ students | Student Ambassador reach | Not recorded | STATED | As stated |
| 20+ clients | Distinct Fiverr buyers | Buyers, not orders | STATED | "20+ distinct Fiverr buyers" |
| 98.2%, 94.1%, 91.8%, 0.94, 0.92 | RFP acceptance, precision, recall, faithfulness, context recall | README test configuration; test-set details not remembered | README | "In acceptance testing, ..." |
| 12 ADRs and 10 ADRs | RFP and IoT decision records | Counted in README and project file | STATED | As stated |
| 40 nodes, 5 farms | IoT deployment scope | Project file | STATED | As stated |
| 22.4 tokens/s, 1.42 s TTFT | Homa Qwen2.5-1.5B generation speed and time to first token | Team profiler | STATED | "Team profiler measured ..." |
| 84.68 efficiency score | ADTC profiler efficiency | Ibrahim's submitted run | STATED | "The team's profiler scored 84.68" |
| Top 20 of about 200 submitting teams | ADTC semifinalist | Organizers' announcement | STATED | "Top 20 semifinalist out of about 200 submitting teams" |

## 11. CV conflicts and decisions
| Topic | CV version A | CV version B | What I said | Decision (John) |
|---|---|---|---|---|
| Zibeh start | Jan 2024 (Olam) | Jul 2024 (other two) | Jan 2024 overall, Jul 2024 for software track | Both, by track |
| Zibeh end | Present | Jul 2026 | Present | Present |
| Zibeh title | Lead Technologist, AI and Robotics / AI/ML and Data Engineering Team Lead | AI/ML Engineer and Data Analytics Lead | AI/ML and Data Lead Engineer | AI/ML and Data Lead Engineer |
| Zibeh learners | 40+ and 50+ | 50+ | Hardware 40+, software 50+ | Both are true, separate tracks |
| 3MTT / TeKnowledge counts | 70+ combined | 20+ and 50+ | 20+ and 50+ | 20+ and 50+ |
| Years of experience | 4+ | 2+ | 4+ from 2022 | 4+ |
| TELUS and Appen dates | Jun 2022 to Nov 2026 | None | Jun to Aug 2022; one TELUS task Nov 2026 | Two separate periods |
| Fallback pivot reason | Thermal throttling | Report: none observed | Approved report wording | Benchmark-based wording |
| Fallback speed numbers | ~20 tok/s, ~4 s median latency | 22.4 tok/s, 1.42 s TTFT | Approved | Report figures; drop ~4 s |
| Fallback dataset | 5,517 multilingual | 2,577 English (final) | Approved | Separate the two |
| AfriqueGemma method | LoRA/QLoRA | Report: LoRA | LoRA | LoRA |
| Certifications | Olam lists 2; Software lists 7 | AI Engineer lists 6 | Listed 6, omitted PL-900 | PL-900 pending |
| IoT NDA | Project file: NDA | John: no NDA | Anonymize client | Anonymous |

## 12. CV claims audit
| CV line | Verdict | Reason | Proposed wording using only my facts |
|---|---|---|---|
| "Conducted systematic model evaluation... ~20 tokens/s, ~4s median latency, 84.68 efficiency score" | Needs rewording | Profiler results were Ibrahim's run | "Ran a 150-prompt notebook evaluation for groundedness, identity and agricultural accuracy; team profiler showed 22.4 tokens/s, 1.42 s time to first token and an 84.68 efficiency score." |
| "Pivoting... due to CPU thermal throttling" | Do not claim | Report observed none | "Switched to Qwen2.5-1.5B after benchmarking showed about 2x generation speed, 95% lower time to first token and lower RAM." |
| "~4s median latency" | Do not claim | No source | Drop |
| "5,517-example multilingual SFT dataset" | Needs rewording | Used for AfriqueGemma only | "Curated a 5,517-example multilingual set for AfriqueGemma-4B, then a cleaned 2,577-pair English set for the final Qwen2.5-1.5B model." |
| "LoRA/QLoRA... AfriqueGemma-4B" | Needs rewording | John confirmed LoRA | "LoRA fine-tuning and GGUF Q4_K_M quantization" |
| "Top 20 among 200+ teams" | Defensible | Semifinalist, no rank | "Top 20 semifinalist among about 200 submitting teams" |
| "Led end-to-end... fine-tuning" | Defensible | John stands by it | As written |
| "Jun 2022 to Nov 2026" TELUS, Appen, TeKnowledge, 3MTT | Needs rewording | Four separate engagements | List separately with true dates |
| "70+ participants" | Needs rewording | Merged count | "20+ (3MTT) and 50+ (TeKnowledge)" |
| "Jul 2024 to Jul 2026" Zibeh (AI Engineer CV) | Needs rewording | Role is ongoing | "Jan 2024 to present" |
| "Jul 2024 to present" Zibeh (Software CV) | Needs rewording | Hardware track began Jan 2024 | "Jan 2024 to present; AI/ML track from Jul 2024" |
| "Led 10+ Arduino and Raspberry Pi projects from circuit design through firmware..." | Needs rewording | Built by students | "Supervised students who built 10+ Arduino and Raspberry Pi projects" |
| "2+ years" (AI Engineer CV) | Needs rewording | Counted from 2024 certification | "4+ years" |
| "Delivered similar solutions for two additional construction companies in 2025" | Needs rewording | NDA and MOU, no details | "Delivered similar solutions for other construction clients under NDA" |
| "20+ clients" | Defensible | Distinct buyers | "20+ distinct Fiverr buyers" |
| RFP metrics (94.1%, 91.8%, 0.94, 0.92, 98.2%) | Defensible | README, John says factual | "In acceptance testing, ..." |
| IoT lines (40 nodes, 5 farms, 10 ADRs, 7-sheet reports) | Defensible | Project file | As written; anonymize client |
| Zibeh website assistant lines | Defensible | John says the Software CV is the only correct source | As written |
| Other Zibeh and Olam CV lines (500+ PDFs, 10,000+ chunks, 25% time cut, factory visits) | Not classified | Not discussed; John said compile | Review before sending |

## 13. Things not to claim, and what to say instead
| Do not say | Say instead |
|---|---|
| Fallback AI switched models because of thermal throttling | The switch was based on benchmarked speed, time to first token and RAM |
| I measured the 84.68 efficiency score | The team's profiler measured it |
| Ranked in the top 20 of ADTC | Top 20 semifinalist |
| Built 10+ Arduino and Raspberry Pi projects | Supervised students who built them |
| 70+ participants trained | 20+ at 3MTT and 50+ at TeKnowledge |
| Final model supported four languages | The final Qwen model was English-only; earlier AfriqueGemma work covered four languages |
| Name the RFP client, the two NDA construction companies, or the five NDA data gigs | Describe generally |

## 14. Detail ledger (append-only; nothing said in the session may be missing)
L001 [STATED] Nothing missing from the inventory.
L002 [STATED] A few informal short gigs exist, mostly with NDA clauses. About five, all data-extraction. John decided to keep these out of the file.
L003 [STATED] Fallback AI title and dates confirmed: AI/ML Engineer, Jul 2026 to Oct 2026, remote.
L004 [STATED] Fallback AI was voluntary and finished Oct 2026.
L005 [STATED] Reported to Ibrahim Ibi Sule (Ibrahim Sule), team leader, cloud computing expert.
L006 [STATED] Three core members: John (AI/ML engineer), Somto Chukwu (data engineer), Ibrahim Sule (team leader).
L007 [STATED] Ibrahim Sule made sure everything was tidy and met project requirements.
L008 [STATED] John did the model fine-tuning and evaluation on Kaggle and Google Colab, which were the only platforms used.
L009 [STATED] Project was an agricultural fine-tuned model for low-end target devices with 8 GB RAM and 4 CPUs, for a competition and hackathon.
L010 [STATED] John ran and debugged training and quantization pipelines for AfriqueGemma-4B and Qwen2.5-1.5B-Instruct.
L011 [STATED] LoRA for Qwen because it is small and needs no quantized frozen base. AfriqueGemma-4B was first said to be QLoRA, later corrected by John to LoRA ("It was a mistake").
L012 [STATED] Export to GGUF for CPU-only deployment, llama.cpp for inference.
L013 [STATED] Somto was the data curator, gathering data from different platforms.
L014 [STATED] Ibrahim ran the main profiler (accuracy, efficiency, performance, time to first token, tokens per second) against hackathon requirements. John also ran it on his side, but Ibrahim's run was submitted.
L015 [STATED] John's evaluation: 150 prompts from team members plus his own, run in a notebook, checked by eye for groundedness, identity and agricultural advice.
L016 [STATED] Efficiency score came from the profiler, not John's evaluation.
L017 [STATED] Approved wording for the evaluation bullet; 20 tokens/s and 4 s later superseded by report figures.
L018 [STATED] ADTC: over 200 teams submitted, close to 2,000 showed interest. Top 20 announced for semifinals without ranking. Ranking only at the 10-team final. Team did not reach the final. Placement within top 20 is not known.
L019 [STATED] John stands by "Led" for fine-tuning and quantization.
L020 [STATED] John asked not to repeat questions already answered in CVs or documents.
L021 [STATED] The Homa team report is confirmed factual.
L022 [STATED] Approved: pivot wording, speed numbers (22.4 tokens/s, 1.42 s TTFT, drop ~4 s), dataset wording.
L023 [STATED] John instructed that all remaining questions be asked at once, and treats the uploaded mds as 100 percent factual.
L024 [STATED] Zibeh: start Jan 2024, present, title AI/ML and Data Lead Engineer.
L025 [STATED] 40+ hardware and 50+ software learners are separate tracks.
L026 [STATED] 3MTT 20+, TeKnowledge 50+.
L027 [STATED] 4+ years of experience from 2022; 2+ was counted from the 2024 certification.
L028 [STATED] TELUS and Appen Jun to Aug 2022: annotation, labeling and review following client guidelines, flagging unclear guidelines, remote, flexible schedules.
L029 [STATED] Nov 2026: single TELUS task on image-editing outputs; no Appen.
L030 [STATED] Zibeh role is part-time and paid, reporting to the COO.
L031 [STATED] Zibeh website assistant facts come only from the Software/AI/Data Generalist CV.
L032 [STATED] Zibeh hardest part: teaching and mentoring plus other institute projects plus outside contracts. Still working there.
L033 [STATED] Zibeh may be named in interviews.
L034 [STATED] RFP client found via Fiverr document-analysis gig, fixed pay first, then a contract from Nov 2024 to Mar 2025.
L035 [STATED] RFP client unnamed by choice, US-based, no NDA.
L036 [STATED] Two further construction companies were under NDA with a signed MOU; no details to be recorded.
L037 [STATED] John built all versions of the RFP system.
L038 [STATED] Cannot remember RFP test-set details; use the README.
L039 [STATED] 12 ADRs confirmed for the RFP project.
L040 [STATED] Fiverr clients are distinct buyers, who may have multiple orders.
L041 [STATED] Platform names can be mentioned but use a general term in interviews unless asked.
L042 [STATED] IoT client not under NDA, but anonymize sensitive details.
L043 [STATED] IoT contract found via a colleague at Zibeh; John did only cloud and backend; client is a traditional hardware company with its own team; frontend developer was separate and contracted; project is the company's intellectual property.
L044 [STATED] Cannot recall exact count of 2022 TELUS and Appen tasks.
L045 [STATED] TELUS, Appen, TeKnowledge and 3MTT may be named.
L046 [STATED] Personal projects are left out.
L047 [STATED] 4+ years covers building and tutoring.
L048 [STATED] NYSC in Bauchi as a school teacher, kept off CV unless asked; Bauchi is under two hours from Jos; weekly travel to Jos for Zibeh.
L049 [STATED] AI-102 expires 28 December 2026.
L050 [STATED] 2022 to 2023 mostly at school with side projects such as scraping gigs.
L051 [STATED] Microsoft Learn Student Ambassador Jul 2023 to Jan 2025, proof exists.
L052 [STATED] Languages: English fluent, Yoruba conversational, Pidgin fluent, Hausa beginner.
L053 [STATED] Nothing else John would rather not claim.
L054 [STATED] Software and AI work at Zibeh began Jul 2024.
L055 [STATED] 3MTT: Bauchi on Fridays, other two or three days virtual, paid, may be named.
L056 [STATED] TeKnowledge: paid, single one-week bootcamp, May 2025.
L057 [STATED] Ambassador: 8+ events reaching 200+ students, UNIJOS and Jos at large; workshops on Responsible AI, LLMs, Azure and emerging AI.
L058 [STATED] nHub reported to CTO; Fix It and Ojomash reported to chief technician; all unpaid; all may be named.
L059 [STATED] NASCO Foods visit dates not remembered; leave out.
L060 [STATED] Wheelchair and biogas: proof exists; state John as leader; stick to resume.
L061 [STATED] NiMechE certificate held, no other role.
L062 [STATED] Certification years: AI-102 2024, AI-900 2024, DP-900 2023, AZ-900 2023; Python 3 (Michigan, Coursera); C and C++ (UC Santa Cruz, Coursera).
L063 [STATED] The 10+ Arduino and Raspberry Pi projects were all built by students.
L064 [STATED] No skill tiers.
L065 [STATED] Instruction: compile.
L066 [CV] Zibeh software CV: 80%+ practical completion, 274-chunk releases, 263 backend tests, 69 widget tests, 215 retrieval cases, 130 FAQ-tuner cases, 92% held-out intent accuracy.
L067 [CV] Zibeh AI Engineer CV: 500+ PDFs, 10,000+ chunks, 65% latency cut to under 120 ms, 98.5% grounding, under 0.5% bad-data errors, 25% time cut for seven-person team.
L068 [CV] Fallback: 5,517 SFT examples, 2,935 chunks into 25,635 nodes and 40,078 edges, 221 decision paths, 148 records rejected, 150-question benchmark.
L069 [CV] Wheelchair details and biogas details as in Section 3 and Section 7.
L070 [CV] Industrial exposure: factory visits to NASCO Foods, Jos, 2 visits.
L071 [CV] Olam CV states NYSC Jun 2025 to Jun 2026 with discharge certificate.
L072 [STATED] Team report details (models, configs, benchmarks, data sources, quantization findings, RAG design) recorded in E02 from the confirmed report.
L073 [STATED] RFP README and IoT project file details recorded in E05 and E06 from the confirmed files.

## 15. Coverage report
- Areas covered: A (work entries E01 to E14), B, C (list only), D, E, F, G (years and evidence only, no tiers), H, I, J, K, L, M
- Areas skipped by John: skill levels (no tiers); NASCO Foods visit details; NDA gigs; personal projects
- CV entries never discussed in detail: E12, E13, E14 day-to-day, numbers, tools, setbacks; E10 details; wheelchair and biogas role breakdown; Zibeh numbers other than website assistant
- Unresolved placeholders (count and list): none written; gaps are in Section 16

## 16. Open items for John
1. May Fallback AI be named in interviews? Not asked directly.
2. Zibeh: mistake or setback and lesson, and why you started, were not recorded.
3. Zibeh: confirm the 25% time cut, 500+ PDFs, 10,000+ chunks, 65% latency and 98.5% grounding as defensible.
4. Fallback AI: the report states 22.4 tokens/s and 1.42 s. Confirm that is the version you want on CVs, and whether ~20 tokens/s ever had a source.
5. Certifications: dates for Python 3 and C/C++, whether PL-900 is real, and evidence for each. Expiry dates other than AI-102 are unknown.
6. NYSC: school name and subjects, if you want them recorded.
7. nHub, Fix It, Ojomash: day-to-day, numbers, tools, setbacks and reasons for leaving not recorded. Dates for E14 (Jul to Oct 2020) are CV-only.
8. Gap Nov 2020 to Oct 2021 not explained.
9. IoT: the project file says NDA, you say none. Confirm which wording to use if an interviewer asks.
10. Interview wording for the two NDA construction companies and the five NDA gigs, if asked.
11. Wheelchair and biogas: team roles stay as the resume says. Add proof links if available.
12. Student Ambassador: add it to the CV?
13. Check the new audit table against your CVs before sending any application.

END OF EXPERIENCES