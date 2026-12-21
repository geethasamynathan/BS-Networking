# SmartCart AIOps & FinOps from a fresh AWS account

**Trainer lab | Region ap-south-1 | short-lived resources | no student IAM keys**

## 1. Before deploying

Use an authorized administrator identity, not the root user for routine work. Enable MFA. In Billing and Cost Management > Budgets create a small monthly cost budget (e.g. USD 5 or your approved cap), with email alerts at 50% and 100%. A budget is NOT a hard spending limit and alerts are delayed. Review active charges, plan eligibility and AWS pricing before provisioning. Enable Cost Explorer now; first data may take about 24 hours. Use Mumbai (ap-south-1). This kit provisions actual billable resources; delete them after the session.

Get your current internet-facing public IPv4 from your approved network/IP-check method. Append /32. Do not use the example address in the template or open port 8080 to the whole internet. The app is HTTP, unauthenticated, intended for one trainer and synthetic inputs only; do not pass credentials or sensitive data. If using a corporate VPN, use its public egress IPv4; changing IPs require a stack update.

## 2. Deploy using CloudFormation GUI

1. Extract the ZIP on Windows.
2. In AWS Console select Mumbai. Search CloudFormation.
3. Stacks > Create stack > With new resources (standard).
4. Choose existing template, Upload a template file, choose smartcart-lab.json. Next.
5. Stack name: smartcart-aiops. TrainerCIDR: YOUR actual current IPv4/32. Leave LatestAmi unchanged.
6. Next > Next; review, acknowledge that CloudFormation may create IAM resources; Submit/Create stack.
7. Monitor Events. Wait for CREATE_COMPLETE. Note that EC2 user-data installation can still be running.
8. In Outputs find ApplicationURL, InstanceId, LambdaName, LogGroup, EvidenceBucketName, IdleVolumeId, DashboardName and AlarmName.
9. Open ApplicationURL in your local browser (not AWS CloudShell). Wait several minutes if necessary. Check /health at the same host and port.
10. Click Normal orders. Expect HTTP 200. The EC2 server calls Lambda through AWS CLI using the instance profile and regional AWS endpoint. Lambda has no function URL. No access keys are required.

What gets created: dedicated VPC, public subnet, internet gateway and routes, restricted security group, EC2 with AL2023 and detailed monitoring, SSM and Lambda-invoke IAM role, Lambda execution role, Lambda function, 3-day log group, CloudWatch dashboard, one-minute Lambda error alarm with no actions, CloudWatch Agent memory metrics (if agent starts), 1 GiB unattached encrypted gp3 EBS volume and private encrypted S3 bucket.

## 3. SmartCart operations demo

A. Normal: click Normal orders 3 times; each invocation creates 80 successful synthetic order logs.
B. Fault: click Payment failure twice, Database failure twice. Each fault generates 30 synthetic logs, 10 of them errors, and raises an intentional Lambda exception. Browser reports HTTP 503. The underlying synthetic payment logs show 504 or DB 503.
C. Slow: click Slow checkout twice. Lambda sleeps 2 seconds, publishes duration, returns success. Synthetic order log latency is illustrative, not measured per order.
D. Recovery: click Normal orders again. Expect HTTP 200; old errors remain.
E. CloudWatch > Dashboards > smartcart-aiops-Operations. Set last 30 min, refresh. Observe Invocations (Sum), Errors (Sum), Duration (Average), CPUUtilization (Average), and optional memory. Data may take minutes. Browser counters are batches, not actual orders. Lambda error count is failed batch invocations, not number of order error messages.
F. Alarms > smartcart-aiops-LambdaErrors: error count >=1 in 60 seconds. Monitor history if the alarm already returned to OK. Missing data is not breaching; normal success must be checked separately. Alarm has no notifications or remediation attached.
G. Logs > Logs Insights > select /aws/lambda/smartcart-aiops-orders, Standard log class, last 30 min, language Logs Insights QL. Run:

    fields @timestamp, @message
    | filter @message like /Payment gateway timeout|Database connection pool exhausted/
    | sort @timestamp desc

ML query:

    fields @timestamp, @message
    | pattern @message
    | anomaly

If no anomalies detected, repeat tests and widen time range, or run pattern without anomaly and explain limitations. A fresh data set may not contain enough history/variation for ML to flag it. A deterministic count check:

    fields @timestamp, @message
    | filter @message like /Payment gateway timeout|Database connection pool exhausted/
    | stats count(*) as errorLogEvents by bin(1m)

For continuous ML detector optionally use CloudWatch Logs anomaly detection; it needs training time. It does not replace the one-minute fixed error alarm.

## 4. CPU simulation (isolated trainer EC2 only)

EC2 > Instances > SmartCart-Web > Connect > Session Manager > Connect. If unavailable wait for SSM registration; check Fleet Manager managed node and instance role. Run:

    timeout 120s bash -c 'while :; do :; done'

This occupies one logical CPU and auto-stops after two minutes. On t3.micro (two vCPUs) CPU may rise toward ~50% capacity depending on workload and CPU credits. In CloudWatch dashboard inspect the CPU utilization and recovery; detailed monitoring is enabled. Check optional memory metric CWAgent > InstanceId > mem_used_percent. For native metric anomaly detection select CPU metric > Graphed metrics > anomaly detection (expected range) after sufficient historical data. New models may not be ready during this lab.

## 5. FinOps live resource evidence

EC2 > EBS > Volumes > filter State=available. Find SmartCart-IdleDemo, 1 GiB, encrypted, unattached. This is billable provisioned storage but intentionally unused. Do NOT manually delete it during the analysis; CloudFormation cleanup will delete it at the end after trainer approval. Compute Optimizer idle EBS recommendations use a longer attachment-history lookback, so this new volume will not immediately appear there.

S3 > bucket in EvidenceBucketName output > Upload. Upload aws-billing-demo.csv, utilization-demo.csv and approval.csv. They are fictional teaching data. You can upload actual screenshots if approved. Keep bucket private.

Billing > Cost Explorer > last 14 or 30 days > Daily > Group by Service. New account data may be absent or delayed. Cost Anomaly Detection > configure/review monitor and alerts if permitted. A new service generally needs 10 days of usage history; billing lag can be up to 24h. Compute Optimizer > opt in with admin authorization (avoid paid enhanced infrastructure metrics for this lab) > EC2 recommendations, idle resources. Standard EC2 recommendation requires at least 30 hours of CloudWatch data in 14 days; generation can take another 24h. Do not leave lab infrastructure running just to wait for this. Review sample data instead.

## 6. AI-assisted FinOps exercise

Open aws-billing-demo.csv in Excel or VS Code and provide it to your approved AI tool. Prompt: "Analyze first ten days as baseline. Identify unusual spend, cost driver, excess cost, hypotheses and AWS evidence. Do not perform any resource changes." Expected average daily total $31.40; EC2 $18.20; Dec 11 $104, Dec 12 $109; excess $150.20 total, EC2 $148.60 excess; peak 247.1% above baseline.

Right-sizing: utilization-demo.csv is a fictional workload currently on m5.xlarge (4 vCPU, 16 GiB), not the deployed t3.micro. Consider m5.large (2 vCPU, 8 GiB) only after representative load tests and memory, EBS/network, peak verification. Illustrative rates $0.20/h vs $0.10/h, 730 hours = $73/month compute savings. No change to actual EC2 instance.

Idle EBS: fictional 100 GiB old dev storage at $0.10/GiB-month estimates $10/month before backup costs. Live 1 GiB demo is distinct from this fictional inventory. Never delete recovery/unknown resources without owner and retention checks.

Schedule: fictional five dev servers, $0.10/hour each, 720 hours per month vs 9 hours x 22 working days = $261/month estimated compute savings. Storage/other charges can continue.

## 7. Human approval

Open approval.csv. Record actual evidence, requester, owner, decision, approval date and rollback plan. All proposed actions start Pending. Do not use AI-generated scripts to delete, stop, resize resources automatically. This lab implements a manual gate; no approval action automatically changes infrastructure. Clean up only resources created by the lab after authorization.

## 8. Troubleshooting

- CREATE_FAILED: inspect first failure in stack Events, check IAM permissions, region, account quotas/instance availability, CIDR syntax, allowed account plan. Do not blindly retry.
- Page not available: EC2 checks must pass, verify public IPv4 in Outputs, correct :8080 and HTTP, security group CIDR matches current public IPv4. In SSM run:
    sudo systemctl status smartcart --no-pager
    sudo journalctl -u smartcart -n 40 --no-pager
    sudo tail -n 80 /var/log/cloud-init-output.log
    curl -i http://localhost:8080/health
- HTTP 502: check journal for backend error. Confirm instance profile is attached, Lambda name/region and role policy. Run aws --version in Session Manager. No need to install keys.
- HTTP 503 after Payment/Database: expected intentional failure. Normal should give 200.
- No Lambda metrics/logs: click normal, wait several minutes, verify Mumbai region, function name, log group and time range.
- Memory graph blank: sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a status; inspect /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log. Agent is optional.
- SSM not Online: allow time, verify role, SSM agent, outbound internet via public subnet and route, and account access to StartSession.
- Cost Explorer empty: expected in a fresh account; use CSV for the short demo.

## 9. Approved cleanup

1. Save needed evidence offline. S3 > lab bucket > Empty. CloudFormation cannot delete a non-empty bucket.
2. CloudFormation > Stacks > smartcart-aiops > Delete > confirm. Wait for DELETE_COMPLETE.
3. Verify EC2 instance terminated, demo EBS gone, Lambda gone, dashboard/alarm/log group gone, bucket removed. Any failed resource deletion: review Events, resolve the documented cause, and retry only that authorized stack deletion.
4. Review any billing monitor, optional Compute Optimizer opt-in, budgets or anomaly alarms you manually created. Retain budgets if wanted; remove only lab-specific settings with approval. Past charges and historical billing remain.
5. Check Cost Explorer again next day. A short lab may still incur charges for EC2, public IPv4, EBS, monitoring, log ingestion/queries, Lambda and S3. No promise of free-tier use.

## Files

smartcart-lab.json: self-contained deployment template (upload this only)
app.py / index.html: EC2 source included inside the template
lambda_function.py: backend source included in template
build_template.py: regenerates template from source (Python 3)
aws-billing-demo.csv / utilization-demo.csv / approval.csv: teaching input files
test_lab.py: local unit tests (python -m unittest -v test_lab.py)

## Official references

- https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax-Anomaly.html
- https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html
- https://docs.aws.amazon.com/compute-optimizer/latest/ug/requirements.html
- https://docs.aws.amazon.com/compute-optimizer/latest/ug/view-idle-recommendations.html
- https://docs.aws.amazon.com/systems-manager/latest/userguide/ami-preinstalled-agent.html
- https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create.html

Validation: source syntax and four backend tests run locally. Template JSON and embedded source verified; live deployment is not tested against an AWS account. Console labels vary, account authorization and capacity may affect results.
