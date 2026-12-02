output "vpc_id" {
  value = aws_vpc.main.id
}

output "subnet_id" {
  value = aws_subnet.public.id
}

output "ec2_instance_id" {
  value = try(aws_instance.web[0].id, null)
}

output "ec2_public_ip" {
  value = try(aws_instance.web[0].public_ip, null)
}

output "website_url" {
  value = try("http://${aws_instance.web[0].public_ip}", null)
}


output "s3_bucket_name" {
  value = try(aws_s3_bucket.documents[0].bucket, null)
}

output "s3_object_key" {
  value = try(aws_s3_object.company_info[0].key, null)
}