# ParcelDesk – SRE practical assignment

ParcelDesk is an internal parcel booking and dispatch application. The branch team uses it to book shipments, look up a reference and send parcels to a dispatch partner. During peak hours, the operations team has reported delays and failed dispatches. Your job is to make service health visible and demonstrate a repeatable response to incidents.

The web UI is plain HTML, CSS and JavaScript. A small dependency-free Node.js service serves the UI, performs simulated business transactions and exports measurements from actual HTTP requests. The partner failure and slow processing are deliberately simulated, not real third-party outages. Shipment data and counters are held in memory. No database, customer data, cloud credentials or paid service is required.

## 1. VM requirements

Use a dedicated Ubuntu Linux VM (Ubuntu 22.04/24.04 recommended), 2 vCPU, 4 GB RAM, approximately 15 GB free disk, Docker Engine with the Compose v2 plugin, and internet access to pull images. A Windows laptop can use SSH to reach the Linux VM. If Docker is not installed, ask the trainer to provide an approved installation: https://docs.docker.com/engine/install/ubuntu/

VM and ports: keep inbound access limited to SSH from your approved network. The application, Grafana and Prometheus bind to VM loopback only. Do not change them to public listeners; the application has no production authentication and includes a training-only fault control. Node exporter reads host metrics via a read-only host mount; deploy only on your assigned lab VM.

## 2. Copy and start

Copy this ZIP to the VM (WinSCP or SCP), extract it, and open a terminal in the extracted ParcelDesk-SRE directory.

```bash
unzip ParcelDesk_SRE_Assignment.zip
cd ParcelDesk-SRE
docker --version
docker compose version
cp .env.example .env
nano .env
# Replace the sample password with your own lab password, then save.
docker compose up -d --build
docker compose ps
docker compose logs --tail=30 app
```

The first startup needs image registry access. Image tags are pinned for reproducibility except for the Node 22 patch release. If you are not authorized to use Docker, request the trainer's help rather than changing permissions.

From your VM, check:

```bash
curl -fsS http://127.0.0.1:8080/health
curl -fsS http://127.0.0.1:8080/api/shipments
curl -fsS http://127.0.0.1:8080/metrics | head -30
curl -fsS http://127.0.0.1:9090/-/ready
```

On your laptop, open PowerShell (replace user and IP with your VM details):

```powershell
ssh -N -L 8080:127.0.0.1:8080 -L 3000:127.0.0.1:3000 -L 9090:127.0.0.1:9090 ubuntu@VM_IP
```

Keep that terminal open. Browse these addresses on your laptop:

| Component | Address | Purpose |
|---|---|---|
| ParcelDesk | http://localhost:8080 | Book, track and dispatch |
| Prometheus targets | http://localhost:9090/targets | Verify app and VM exporters are UP |
| Grafana | http://localhost:3000 | Build your own dashboards |

If testing directly in a VM desktop browser, use the same localhost addresses without SSH. If localhost ports on your laptop are occupied, choose different **local** ports in the SSH arguments.

## 3. Connect the monitoring stack

In Grafana, sign in as admin with the password from your .env file (on an existing Grafana volume, use the previously configured password). Open Connections > Data sources > Add new data source > Prometheus. Set server URL to `http://prometheus:9090` (not localhost; Grafana runs in its own container). Save & test. Check both Prometheus targets and verify a simple query `up` in Explore. Do not import a prebuilt dashboard.

Data flow:

```
Laptop browser -- SSH tunnel --> ParcelDesk web/API :8080
                                         | /metrics (scraped every 10s)
                                         v
Linux VM --> node exporter :9100 --> Prometheus :9090 <-- Grafana :3000
                                     (time-series store)      (student dashboards)
```

## 4. Operate the application

1. Book a shipment and note the generated reference.
2. Track it with that reference.
3. Dispatch the same shipment in the register.
4. Try an unknown tracking reference (HTTP 404, client error).
5. Open the metrics endpoint again. Metrics update on completed requests; wait at least 30 seconds for multiple scrapes. Health checks, UI assets and metrics scrapes are excluded from business metrics.

## 5. Generate workload and inject incidents

Open another VM shell in the same directory. Run this command and leave it running during scenario changes:

```bash
docker compose exec app node traffic.js 1800 3
```

The arguments are duration in seconds and concurrent workers. Each worker repeatedly lists, books, tracks and attempts dispatch of a newly booked shipment, with pauses. Traffic is closed-loop, so RPS will drop when requests slow down. No external system receives traffic. Use only one generator at a time. Stop it with Ctrl+C when your evidence is complete.

Run the following scenario commands in a separate VM terminal. Record exact start and end times.

```bash
# baseline / recovery
curl -sS -X POST http://127.0.0.1:8080/lab/scenario -H 'Content-Type: application/json' -d '{"mode":"normal"}'
# latency incident
curl -sS -X POST http://127.0.0.1:8080/lab/scenario -H 'Content-Type: application/json' -d '{"mode":"slow"}'
# dispatch partner incident
curl -sS -X POST http://127.0.0.1:8080/lab/scenario -H 'Content-Type: application/json' -d '{"mode":"dispatch-error"}'
# inspect current scenario
curl -fsS http://127.0.0.1:8080/lab/state
```

Normal mode introduces a small processing delay; slow mode makes all business API requests take roughly 0.9–1.6 seconds. Dispatch-error mode causes about 60% of valid dispatch attempts to fail with HTTP 503; other endpoints still work. Actual outcomes vary. Reset to normal before ending the exercise.

For service downtime, keep the traffic generator stopped, run `docker compose stop app`, wait 90 seconds and then run `docker compose start app`. Observe the Prometheus scrape target and Grafana alert. Restart the generator for fresh traffic; the service's memory and counters reset. Do not delete Prometheus or Grafana volumes.

## 6. Assignment documents

- Open **assignment/Student_Assignment.html** in your browser (no web server required). This contains business requirements, panel-level expectations, alert conditions, incident timeline, evidence checklist and marking rubric.
- Use **assignment/METRIC_REFERENCE.md** for metric names, labels and data semantics. It is a reference, not a solved dashboard.
- Fill in **assignment/Incident_Report_Template.md** for your submission.

No Grafana dashboard JSON or final PromQL answers are provided. Students are expected to construct and validate the panels.

## 7. Troubleshooting

- No data: check Prometheus Targets and `docker compose logs prometheus app node-exporter`; send business requests, wait multiple scrapes, set Grafana time range to Last 15 minutes. Newly created status-label series may need at least two scrapes before rates are visible.
- Grafana connection refused: check `docker compose ps`, the SSH tunnel and data source URL. From Grafana's container, localhost is not Prometheus.
- Query returns more than one value: review grouping and labels. Avoid accidentally mixing node exporter data with app metrics.
- App unavailable: check `docker compose logs --tail=50 app` and restart only if needed.
- VM disk metrics: select the host root mountpoint `/` and its real device/filesystem; exclude pseudo filesystems. If your VM restricts the host mount or exporter, ask the trainer to review its permissions. Container network metrics are not part of this assignment.
- View request logs: `docker compose logs --timestamps --tail=100 app`. The JSON log lines have route, status and duration. No log aggregation or traces are bundled.
- When finished: `docker compose stop`. Saved dashboards and time series remain in Docker volumes. `docker compose down` removes the containers/network but keeps named volumes. Avoid `down -v` unless the trainer explicitly approves a full reset.

## References
- Grafana Prometheus data source: https://grafana.com/docs/grafana/latest/datasources/prometheus/
- Variables: https://grafana.com/docs/grafana/latest/datasources/prometheus/template-variables/
- Alert rules: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-grafana-managed-rule/
- Prometheus metric types: https://prometheus.io/docs/tutorials/understanding_metric_types/
- Node exporter: https://github.com/prometheus/node_exporter
