/** Official documentation each lesson's facts were checked against (shown under "Checked against"). */
export interface Source { label: string; url: string }

export const SOURCES: Record<string, Source[]> = {
  'latency-load': [
    { label: "Google SRE Book: Handling Overload", url: 'https://sre.google/sre-book/handling-overload/' },
  ],
  'scale-up-out': [
    { label: "Microsoft Learn: Autoscaling guidance", url: 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling' },
    { label: "Google SRE Book: Handling Overload", url: 'https://sre.google/sre-book/handling-overload/' },
  ],
  'load-balancing': [
    { label: "NGINX: Using nginx as HTTP load balancer", url: 'https://nginx.org/en/docs/http/load_balancing.html' },
  ],
  'cache-aside': [
    { label: "Microsoft Learn: Cache-Aside pattern", url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside' },
  ],
  'cache-expiry': [
    { label: "Redis: EXPIRE command", url: 'https://redis.io/docs/latest/commands/expire/' },
    { label: "MDN: Cache-Control header", url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control' },
  ],
  'stampede': [
    { label: "Scaling Memcache at Facebook (NSDI 2013)", url: 'https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf' },
    { label: "Microsoft Learn: Cache-Aside pattern", url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside' },
  ],
  'replication': [
    { label: "PostgreSQL docs: High availability, load balancing and replication", url: 'https://www.postgresql.org/docs/current/warm-standby.html' },
  ],
  'sharding': [
    { label: "Microsoft Learn: Sharding pattern", url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding' },
  ],
  'consistent-hashing': [
    { label: "Amazon Dynamo paper (SOSP 2007)", url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf' },
    { label: "Apache Cassandra docs: Dynamo-style architecture", url: 'https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html' },
  ],
  'queues': [
    { label: "Microsoft Learn: Queue-Based Load Leveling pattern", url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling' },
  ],
  'circuit-breaker': [
    { label: "Martin Fowler: Circuit Breaker", url: 'https://martinfowler.com/bliki/CircuitBreaker.html' },
    { label: "Microsoft Learn: Circuit Breaker pattern", url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker' },
  ],
  'bottleneck': [
    { label: "Google SRE Book: Addressing Cascading Failures", url: 'https://sre.google/sre-book/addressing-cascading-failures/' },
    { label: "Google SRE Book: Handling Overload", url: 'https://sre.google/sre-book/handling-overload/' },
  ],
  'rate-limiting': [
    { label: "RFC 6585: Additional HTTP Status Codes (429)", url: 'https://www.rfc-editor.org/rfc/rfc6585' },
    { label: "Microsoft Learn: Rate Limiting pattern", url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/rate-limiting-pattern' },
    { label: "AWS Builders' Library: Timeouts, retries, and backoff with jitter", url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/' },
  ],
  'idempotency': [
    { label: "Stripe docs: Idempotent requests", url: 'https://docs.stripe.com/api/idempotent_requests' },
    { label: "RFC 9110: HTTP Semantics (idempotent methods)", url: 'https://www.rfc-editor.org/rfc/rfc9110' },
  ],
  'cdn': [
    { label: "MDN: CDN (glossary)", url: 'https://developer.mozilla.org/en-US/docs/Glossary/CDN' },
    { label: "RFC 9111: HTTP Caching", url: 'https://www.rfc-editor.org/rfc/rfc9111' },
    { label: "Microsoft Learn: Content Delivery Network guidance", url: 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/cdn' },
  ],
  'health-checks': [
    { label: "AWS docs: Health checks for Application Load Balancer target groups", url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html' },
    { label: "Kubernetes docs: Liveness, readiness and startup probes", url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/' },
  ],
}
