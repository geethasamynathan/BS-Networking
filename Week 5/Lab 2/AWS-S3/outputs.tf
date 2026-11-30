output "bucket_name" {
  description = "Name of the created S3 bucket"
  value       = aws_s3_bucket.documents.bucket
}
output "bucket_arn" {
  description = "ARN of the created S3 bucket"
  value       = aws_s3_bucket.documents.arn
}

output "bucket_region" {
  description = "Region of the created S3 bucket"
  value       = aws_s3_bucket.documents.region
}