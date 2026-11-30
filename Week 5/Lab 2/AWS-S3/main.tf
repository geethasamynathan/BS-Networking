terraform {
    required_providers {
        aws = {
            source  = "hashicorp/aws"
            version = "~> 5.0"
        }
    }
}

provider "aws" {
    region = var.aws-region
}

resource "aws_s3_bucket" "documents" {
    bucket = var.bucket_name
    acl    = "private"

    tags = {
        Name        = var.bucket_name
        Environment = var.environment
        Company     = var.company_name
        ManagedBy= "Terraform"
    }
}

resource "aws_s3_bucket_public_access_block" "documents" {
    bucket = aws_s3_bucket.my_bucket.id

    block_public_acls       = true
    block_public_policy     = true
    ignore_public_acls      = true
    restrict_public_buckets = true
}