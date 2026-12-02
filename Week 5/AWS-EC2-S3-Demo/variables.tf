variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "CompanyABC"
}

variable "environment" {
  description = "Development Environment "
  type        = string
  default     = "Development"
}

variable "vpc_cidr" {
  description = "VPC CIDR block"
  type        = string
  default     = "10.20.0.0/16"
}

variable "subnet_cidr" {
  description = "Subnet CIDR block"
  type        = string
  default     = "10.20.1.0/24"
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "admin_ip_cidr" {
  description = "Admin IP CIDR block"
  type        = string
}


variable "ssh-public_key_path" {
  description = "Path to the SSH public key"
  type        = string
  default     = "~/.ssh/aws_terraform_key.pub"
}

variable "bucket_name" {
  description = "S3 bucket name"
  type        = string
}

variable "create_ec2" {
  description = "Whether to create EC2 instance"
  type        = bool
  default     = true
}

variable "create_s3" {
  description = "Whether to create S3 bucket"
  type        = bool
  default     = true
}


        