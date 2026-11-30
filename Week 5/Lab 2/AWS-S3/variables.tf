variable "aws_region" {
  description = "AWS Region"
  type        = string
  default     = "ap-south-1"
}

variable "bucket_name" {
  description = "Globally Unique S3 Bucket Name"
  type        = string
}

variable "environment" {
  description = "Application Environment"
  type        = string
  default     = "Development"
}

variable "company_name" {
  description = "Company Name"
  type        = string
  default     = "SmartCart Technologies"
}
