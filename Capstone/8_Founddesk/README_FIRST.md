# FoundDesk — Azure Capstone with Terraform and GitHub Actions

Business scenario: campus lost-and-found property register. V1 runs locally; v2 requires an as-of date, seven-day review-due counter, aging indication and filter.

## Distribute to students
1. FoundDesk_Application.zip — extract, follow README.md and verify v1 locally.
2. FoundDesk_Student_Assignment/FoundDesk_Assignment_Requirements_and_Evaluation_Rubric.html — one student document with local tests, Terraform, CI/CD, monitoring, developer change, failure/rollback, submission and 100-mark rubric.

## Trainer only
Use FoundDesk_Trainer_Azure_Permissions_GitHub_Actions.html to pre-provision isolated team RG, separate artifact and Terraform state containers, VM UAMI, scoped service principal and GitHub OIDC trust. Confirm repository protection and approvals; follow documented trainer-controlled fallback if GitHub plan lacks features. No Azure administrator rights or account keys for students.

This is an assignment, not a full solution. Participants implement Terraform, workflows, deployment and monitoring, v2 and recovery. Use fictional items only; all stored data is browser-local.
