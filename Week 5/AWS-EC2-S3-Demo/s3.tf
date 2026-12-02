resource "aws_s3_bucket" "documents" {
  count  = var.create_s3 ? 1 : 0
  bucket = var.bucket_name

  force_destroy = false

  tags = {
    Name        = "${var.project_name}-Documents"
    Environment = var.environment
  }
}

resource "aws_s3_bucket_public_access_block" "documents" {
  count = var.create_s3 ? 1 : 0

  bucket = aws_s3_bucket.documents[0].id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_object" "company_info" {
  count  = var.create_s3 ? 1 : 0
  bucket = aws_s3_bucket.documents[0].id
  key    = "documents/company-info.txt"

  source = "${path.module}/documents/company-info.txt"

  source_hash = filemd5(
  "${path.module}/documents/company-info.txt")

  content_type = "text/plain"

  depends_on = [aws_s3_bucket_public_access_block.documents]


}