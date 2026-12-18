# Metric reference

Metrics are captured by the server when a business API HTTP response finishes. Prometheus adds job and instance labels. API labels are bounded; tracking IDs and user data are not used as labels. A closed connection before a response finishes is not counted, so this lab measures completed responses rather than all client attempts.

| Metric | Type | Labels | Meaning |
|---|---|---|---|
| parceldesk_http_requests_total | counter | method, route, status | completed business API responses |
| parceldesk_http_request_duration_seconds_bucket | histogram bucket | method, route, status, le | cumulative count at or below boundary in seconds |
| parceldesk_http_request_duration_seconds_sum | counter | method, route, status | accumulated duration in seconds |
| parceldesk_http_request_duration_seconds_count | counter | method, route, status | observations |
| parceldesk_http_in_flight | gauge | none | current business API requests |
| parceldesk_shipments_total | counter | event | booked, dispatched, dispatch_failed |
| parceldesk_pending_shipments | gauge | none | currently booked, not dispatched |
| parceldesk_fault_mode | gauge | mode | one-hot scenario indicator, useful as incident evidence |
| process_resident_memory_bytes | gauge | none | app process resident memory |
| process_cpu_seconds_total | counter | none | app process CPU time, user + system; rate is CPU cores |
| process_start_time_seconds | gauge | none | app process start time |
| up | gauge | job, instance | Prometheus scrape success, not an end-to-end availability probe |
| node_cpu_seconds_total | counter | cpu, mode | host CPU time per mode |
| node_memory_MemAvailable_bytes | gauge | none | estimated available host memory |
| node_memory_MemTotal_bytes | gauge | none | total host memory |
| node_filesystem_avail_bytes | gauge | device, fstype, mountpoint | available filesystem bytes |
| node_filesystem_size_bytes | gauge | device, fstype, mountpoint | filesystem size |
| node_load1 | gauge | none | host load average, 1 minute |

## API routes

- GET /api/shipments – latest shipments (200)
- POST /api/shipments – book (201, invalid selection 400)
- GET /api/track – track (200, missing reference 404)
- POST /api/dispatch – dispatch (200, missing 404, already dispatched 409, partner failure 503)

The GET and POST /api/shipments routes are distinguished by method. A dispatch retry that fails again adds another failed event; business events are attempts/outcomes, not unique shipments. Counters may reset when the service restarts; use counter-aware calculations. Histogram percentiles are approximations from buckets. Prefer rates for traffic, ratios with a common time window for errors, and counter increases for period totals. Do not treat a missing denominator or scrape target as healthy.

## SLI scope

Use 2xx plus 5xx completed business API responses as eligible traffic for the lab's server-success SLI. Exclude 4xx, health, static UI, and scrape requests. Successful eligible responses are 2xx. Report 4xx separately. For an operation-specific view, apply both normalized route and method filters. During a full outage there may be no completed requests; the request SLI is undefined, and the separate scrape health panel/alert captures that interval. This is not a complete production availability SLI: a real service needs external probes and client-side failure coverage.

Lab objectives: successful eligible responses >=99.5% over observed window; all completed successful API responses p95 <=500 ms (5-minute windows). These are practice SLOs, not contractual SLAs. For error budget use the request SLI, not scrape uptime. No requests = no SLI data.
