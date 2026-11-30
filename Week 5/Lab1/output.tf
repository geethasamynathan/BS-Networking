output "company_name" {
  description = "Company name used in this deployment"
  value       = var.company_name
}

output "created_files" {
  description = "files created for all environments"

  value = {
    for name, file in local_file.environment_config :
    name => file.filename
  }
}

output "environment_count" {
  description = "Number of environments configured"
  value       = length(var.environments)
}

output "environment_summary" {
  description = "Environment configuration summary"
  value = {
    for name, config in var.environments :
    name => {
      cpu       = config.cpu
      memory_gb = config.memory_gb
      instances = config.instances
    }
  }
}
