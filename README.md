# System Design Interview — An Insider's Guide (Alex Xu, Vol 1)

Concise gist of all 16 chapters. Enough to recall each pattern; not a replacement for reading the book.

---

## Part I — Foundations

### 1. Scale From Zero To Millions Of Users
Incremental journey from a single server to a globally distributed system. Layers introduced in order: DB separation → vertical vs horizontal scaling → load balancer → DB replication (master-slave) → cache (read-through / cache-aside, TTLs, eviction) → CDN for static assets → stateless web tier → multi-data-center with geoDNS → message queues to decouple components → logging/metrics/automation → DB sharding (choose a good partition key; watch celebrity/hotspot rows).

### 2. Back-Of-The-Envelope Estimation
Quick capacity math for interviews. Master three toolkits: **powers of two** (byte → PB), **latency numbers every programmer should know** (L1 ≈ 0.5 ns, main memory ≈ 100 ns, SSD read ≈ 150 µs, disk seek ≈ 10 ms, cross-region RTT ≈ 150 ms), and **availability nines** (99.9% ≈ 8.7 h/yr, 99.99% ≈ 52 min/yr). Worked example: QPS, storage, and bandwidth for a Twitter-scale service.

### 3. A Framework For System Design Interviews
Four-step playbook: (1) **Understand the problem & establish scope** — ask clarifying questions, agree on features/constraints; (2) **Propose high-level design** — draw box-and-line, get buy-in; (3) **Deep dive** — expand on the pieces the interviewer probes; (4) **Wrap up** — recap, discuss bottlenecks, next-scale ("if you had 10× the users…"), monitoring, and error/rollout scenarios. Dos: think out loud, propose alternatives, name tradeoffs. Don'ts: go silent, over-engineer, or dive into a component before agreeing on the whole.

---

## Part II — Classic Design Problems

### 4. Rate Limiter
Algorithms compared: **token bucket** (burst-friendly, most common), **leaking bucket** (fixed rate out), **fixed window counter** (edge burst problem), **sliding window log** (accurate, memory-heavy), **sliding window counter** (best balance). Distributed: use Redis with Lua scripts / sorted sets to avoid race conditions. Discuss hard vs soft limits, per-user/IP/API-key granularity, `429` with `Retry-After`, and rate-limit HTTP headers.

### 5. Consistent Hashing
Mod-N hashing forces mass cache invalidation when a server is added/removed. **Consistent hashing** places both servers and keys on a hash ring; only ~K/N keys move per membership change. **Virtual nodes** (each server = many points on the ring) fix load skew. Used in DynamoDB, Cassandra, Discord, Akamai, and Google's Maglev load balancer.

### 6. Key-Value Store
Design a Dynamo-style distributed KV store. **Partition** via consistent hashing, **replicate** for HA, tune the **CAP** knob (typically AP + eventual consistency). Quorum reads/writes with **N/W/R** (W + R > N for strong consistency). **Vector clocks** for concurrent-update reconciliation. **Gossip** for membership, **Merkle trees** for anti-entropy repair, **sloppy quorum + hinted handoff** for temp failures. Storage engine: SSTables + **LSM trees** (write-optimized).

### 7. Unique ID Generator In Distributed Systems
Options: multi-master DB auto-increment (steps of N), UUIDs (128-bit, unsortable), ticket server (SPOF), and the recommended **Twitter Snowflake**: 64-bit ID = sign (1) + timestamp-ms (41) + datacenter (5) + machine (5) + sequence (12). Sortable by time, ~4096 IDs/ms/machine, no coordination on the hot path. Watch out for clock drift (use NTP).

### 8. URL Shortener
Requirements at ~100 M URLs/day. Two APIs: `POST /shorten` and `GET /{short}` (use 301 vs 302 depending on whether you want analytics). Data model: `(short_url PK, long_url, created_at)`. Two hashing strategies: (a) hash-then-resolve-collisions (MD5/CRC32 + fixed prefix); (b) **base62-encode an ID** from a unique ID generator (cleaner, deterministic). Cache hot short→long lookups in Redis; add a rate limiter to prevent abuse.

### 9. Web Crawler
Design goals: **scalability**, **politeness** (respect `robots.txt`, per-host rate), **extensibility**, **robustness** (traps, dead links, huge pages). Pipeline: seed URLs → **URL frontier** (priority + politeness queues) → HTML downloader (with DNS resolver cache, robots cache) → content parser + **seen-content dedup** (MD5/SHA-1) → URL extractor → URL filter → seen-URL cache → content storage. BFS in practice, guarded against spider traps and dynamic-content re-crawl loops.

### 10. Notification System
Supports **push** (APNs/FCM/WNS), **SMS** (Twilio/Nexmo), and **email** (SendGrid). Flow: producers → notification service → per-channel **message queues** → per-channel workers → 3rd-party providers → delivery. Persist notifications for retries and analytics. Cross-cutting: **retry with exponential backoff**, dedup keys, rate limiting/frequency capping, respect user opt-outs and quiet hours, and end-to-end tracking (sent/delivered/opened/clicked).

### 11. News Feed System
Two flows: (a) **Publish** — write to post DB and **fanout on write** into each follower's feed cache; use **hybrid fanout** for celebrities (they pull instead of push to avoid write amplification). (b) **Read** — hit feed cache, hydrate post/user objects from object cache, apply ranking model, render. Redis for feed & object caches; CDN for media. Scale via sharding, read replicas, aggressive caching, and message queues between publish and fanout.

### 12. Chat System
1-1 and small group chat. **WebSocket** for bidirectional real-time delivery (vs long polling). Services: stateful **chat servers** (sticky sessions via a service-discovery layer), **presence servers** (heartbeats for online/offline), API servers, push notification servers. Chat history in a **KV store** partitioned by user_id, sorted by message_id (Snowflake). Group chat uses a per-user sync queue so late joiners catch up. Extensions: media (compression/thumbnails), end-to-end encryption (Signal protocol), read receipts.

### 13. Search Autocomplete ("Top-k")
Backed by a weighted **trie** where each node stores its top-k completions. **Data aggregation service** (batch or streaming) builds the trie offline from search-log frequency. Serving: LRU cache in front of the trie, replicate + shard the trie by prefix, top-k precomputed on each node for O(len(prefix)) reads. Trade freshness vs cost; handle real-time trending via a stream layer, multilingual via Unicode nodes, per-country tries via CDN.

### 14. YouTube (Video Sharing)
**Upload flow**: original → transcoding **DAG pipeline** (multiple codecs + resolutions + thumbnails, in parallel) → CDN + cold storage; metadata to DB. **Watch flow**: manifest from CDN, **adaptive bitrate streaming** (DASH/HLS) picks resolution client-side. Cost levers: serve popular content from CDN edges, cold content from cheaper regional storage; encode by region; pre-signed direct uploads to storage. Also covers live streaming (lower latency, chunked encoding), takedowns, and safe error handling.

### 15. Google Drive
File upload/sync/share across devices. Client **splits files into blocks**, deduplicates, compresses, and encrypts before upload; only changed blocks are sent (delta sync). Metadata in a **SQL DB** (file tree, versions, ACLs); blocks in an **object store** (S3-like). **Notification service** (long polling) tells other clients when files change. Conflict resolution: last-write-wins with the loser preserved as a versioned copy. Optimizations: hot/cold tiering, direct-to-storage uploads to skip the block server (with tradeoffs on chunking parity).

---

## Part III — Continuing

### 16. The Learning Continues
Curated links to real-world architecture write-ups (Facebook Timeline, Twitter, Instagram, Uber, Airbnb, Pinterest, Netflix, Amazon Dynamo, Google's Bigtable/Chubby/GFS, Slack, etc.) plus company engineering blogs and recommended books/talks for deepening system-design fundamentals. Emphasis: study both the **principles** and the **underlying technologies** — asking "what problem does this solve?" for each.

---

## Recurring themes across the design chapters

- **Clarify requirements first** — functional + non-functional (QPS, storage, latency, availability, consistency).
- **Estimate capacity** before designing (Ch 2's numbers).
- **Decouple with queues**; keep the web tier stateless.
- **Cache everything hot** (client, CDN, app, DB); pick eviction & TTL deliberately.
- **Shard when a single DB is the bottleneck**; pick partition keys that spread load.
- **Replicate for availability**; understand CAP + quorum tradeoffs.
- **Monitor, log, alert** — every system needs metrics, tracing, and rollout/rollback plans.
- **Discuss tradeoffs out loud** in the interview; there is no single right answer.
