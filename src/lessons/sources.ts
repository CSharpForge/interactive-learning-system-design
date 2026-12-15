/** What each lesson is based on: book chapters first, then at most one official page to check it online. */
export interface Source { label: string; url: string }
export interface Book { title: string; authors: string; edition?: string; year: number; url: string; chapters: Record<number, string> }
/** A chapter of a book; `url` points at that chapter when the book is free to read online. */
export interface Reading { book: keyof typeof BOOKS; chapter: number; url?: string }

/** Chapter titles are copied from each publisher's table of contents (checked 2026-12-15). */
export const BOOKS = {
  ddia: { title: "Designing Data-Intensive Applications", authors: "Martin Kleppmann", edition: "1st edition", year: 2017, url: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/",
    chapters: { 1: "Reliable, Scalable, and Maintainable Applications", 2: "Data Models and Query Languages", 3: "Storage and Retrieval", 4: "Encoding and Evolution", 5: "Replication", 6: "Partitioning", 7: "Transactions", 8: "The Trouble with Distributed Systems", 9: "Consistency and Consensus", 10: "Batch Processing", 11: "Stream Processing", 12: "The Future of Data Systems" } },
  sre: { title: "Site Reliability Engineering", authors: "Beyer, Jones, Petoff, Murphy (eds.), Google", year: 2016, url: "https://sre.google/sre-book/table-of-contents/",
    chapters: { 3: "Embracing Risk", 4: "Service Level Objectives", 6: "Monitoring Distributed Systems", 8: "Release Engineering", 17: "Testing for Reliability", 19: "Load Balancing at the Frontend", 20: "Load Balancing in the Datacenter", 21: "Handling Overload", 22: "Addressing Cascading Failures", 26: "Data Integrity: What You Read Is What You Wrote", 27: "Reliable Product Launches at Scale" } },
} satisfies Record<string, Book>

export const READING: Record<string, Reading[]> = {
  'bottleneck': [{ book: 'ddia', chapter: 1 }, { book: 'sre', chapter: 22, url: "https://sre.google/sre-book/addressing-cascading-failures/" }],
  'cache-aside': [{ book: 'ddia', chapter: 1 }, { book: 'ddia', chapter: 11 }],
  'cache-expiry': [{ book: 'ddia', chapter: 11 }],
  'cdn': [{ book: 'sre', chapter: 19, url: "https://sre.google/sre-book/load-balancing-frontend/" }],
  'circuit-breaker': [{ book: 'sre', chapter: 22, url: "https://sre.google/sre-book/addressing-cascading-failures/" }],
  'consistent-hashing': [{ book: 'ddia', chapter: 6 }],
  'health-checks': [{ book: 'sre', chapter: 20, url: "https://sre.google/sre-book/load-balancing-datacenter/" }],
  'idempotency': [{ book: 'ddia', chapter: 11 }, { book: 'ddia', chapter: 12 }],
  'latency-load': [{ book: 'ddia', chapter: 1 }, { book: 'sre', chapter: 21, url: "https://sre.google/sre-book/handling-overload/" }],
  'load-balancing': [{ book: 'sre', chapter: 20, url: "https://sre.google/sre-book/load-balancing-datacenter/" }],
  'queues': [{ book: 'ddia', chapter: 11 }],
  'rate-limiting': [{ book: 'sre', chapter: 21, url: "https://sre.google/sre-book/handling-overload/" }, { book: 'sre', chapter: 22, url: "https://sre.google/sre-book/addressing-cascading-failures/" }],
  'replication': [{ book: 'ddia', chapter: 5 }],
  'scale-up-out': [{ book: 'ddia', chapter: 1 }],
  'sharding': [{ book: 'ddia', chapter: 6 }],
  'stampede': [{ book: 'sre', chapter: 22, url: "https://sre.google/sre-book/addressing-cascading-failures/" }],
}

/** Lessons no book on the list covers, and why; they rest on their official page instead. */
export const WITHOUT_BOOK: Record<string, string> = {
}

/** One official page per lesson, so a reader without the book can still check the idea. */
export const SOURCES: Record<string, Source[]> = {
  'bottleneck': [],
  'cache-aside': [{ label: "Microsoft Learn: Cache-Aside pattern", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside" }],
  'cache-expiry': [{ label: "Redis: EXPIRE command", url: "https://redis.io/docs/latest/commands/expire/" }],
  'cdn': [{ label: "RFC 9111: HTTP Caching", url: "https://www.rfc-editor.org/rfc/rfc9111" }],
  'circuit-breaker': [{ label: "Martin Fowler: Circuit Breaker", url: "https://martinfowler.com/bliki/CircuitBreaker.html" }],
  'consistent-hashing': [{ label: "Apache Cassandra docs: Dynamo-style architecture", url: "https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html" }],
  'health-checks': [{ label: "AWS docs: Health checks for Application Load Balancer target groups", url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html" }],
  'idempotency': [{ label: "RFC 9110: HTTP Semantics (idempotent methods)", url: "https://www.rfc-editor.org/rfc/rfc9110" }],
  'latency-load': [],
  'load-balancing': [{ label: "NGINX: Using nginx as HTTP load balancer", url: "https://nginx.org/en/docs/http/load_balancing.html" }],
  'queues': [{ label: "Microsoft Learn: Queue-Based Load Leveling pattern", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling" }],
  'rate-limiting': [{ label: "RFC 6585: Additional HTTP Status Codes (429)", url: "https://www.rfc-editor.org/rfc/rfc6585" }],
  'replication': [{ label: "PostgreSQL docs: High availability, load balancing and replication", url: "https://www.postgresql.org/docs/current/warm-standby.html" }],
  'scale-up-out': [{ label: "Microsoft Learn: Autoscaling guidance", url: "https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling" }],
  'sharding': [{ label: "Microsoft Learn: Sharding pattern", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding" }],
  'stampede': [{ label: "Scaling Memcache at Facebook (NSDI 2013)", url: "https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf" }],
}
