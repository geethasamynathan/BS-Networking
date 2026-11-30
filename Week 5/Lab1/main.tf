terraform {
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}
resource "local_file" "environment_config" {
  for_each = var.environments

  filename = "${path.module}/${each.key}.txt"
  content  = <<-EOT
  ================================================
  ${var.company_name}
  ENVIRONMENT CONFIGURATION 
  ================================================
  Environment     :${upper(each.key)}
  owner           :${var.environment_owners[each.key]}

  Application Details:
  -----------------------------------------------
  Application Name: ${var.application.name}
  Application Version: ${var.application.version}
  Web Application   : ${var.application.is_web ? "Yes" : "No"}
  Application Port: ${var.application_port}
  Maintenance Mode: ${var.maintenance_mode ? "Enabled" : "Disabled"}

  SERVER  CONFIGURATION:
  ------------------------------------------------
    CPU Cores        : ${each.value.cpu}
    Memory (GB)      : ${each.value.memory_gb}
    Sever Instances  : ${each.value.instances}
    Debug Mode       : ${each.value.debug_enabled ? "Enabled" : "Disabled"} 
    Backup           : ${each.value.backup_enabled ? "Enabled" : "Disabled"}

    APPLICATION MODULES:
    ------------------------------------------------
    modules          : ${join(", ", var.application_modules)}
    primary Module   : ${var.application_modules[0]}

     NETWORK CONFIGURATION:
    ------------------------------------------------
    Allowed Protocols: ${join(", ", sort(tolist(var.allowed_protocols)))}
  
    RELEASE INFORMATION:
    ------------------------------------------------
    Release Name     : ${var.release_information[0]}
    Build Number     : ${var.release_information[1]}
    Stability        : ${var.release_information[2] ? "Stable" : "Unstable"}

    ADDITIONAL  INFORMATION:
    ------------------------------------------------
    Metadata         : ${jsonencode(var.custom_metadata)}
    Support Email    : ${coalesce(var.support_email, "Not Configured")}

    =====================================================
  EOT
}