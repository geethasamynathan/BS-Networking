# 1. string
variable "company_name" {
  description = "Name of the company"
  type        = string
  default     = "SmartCart Technologies"
}

# 2. Number
variable "application_port" {
  description = "Application listening Port"
  type        = number
  default     = 8000
}


# 3. Boolean
variable "maintenance_mode" {
  description = "Enable or disable maintenance_mode"
  type        = bool
  default     = false
}

# 4. List 
variable "application_modules" {
  description = "List of application Modules"
  type        = list(string)
  default     = ["Products", "Orders", "Payments"]
}


# 5.SET

variable "allowed_protocols" {
  description = "unique network proptocols"
  type        = set(string)
  default     = ["HTTP", "HTTPS", "TCP"]
}


# 6. Map
variable "environment_owners" {
  description = "Responsible team for each environment"
  type        = map(string)
  default = {
    development = "Development Team"
    testing     = "Quality Assurance Team"
    production  = "Operations Team"
  }
}

# 7. Object
variable "application" {
  description = "Application information"

  type = object({
    name    = string
    version = string
    is_web  = bool
  })

  default = {
    name    = "SmartCart E-Commerce"
    version = "1.0.0"
    is_web  = true
  }
}

# 8.TUPLE

variable "release_information" {
  description = "Release name, build number abd stability"
  type        = tuple([string, number, bool])
  default     = ["Release-2026", 101, true]
}

# 9. Map of Objects
variable "environments" {
  description = "configuration of each Environment"

  type = map(object({
    cpu            = number
    memory_gb      = number
    instances      = number
    debug_enabled  = bool
    backup_enabled = bool
  }))
}

# 10. ANY
variable "custom_metadata" {
  description = "Additional application metaddata"
  type        = any
  default = {
    department  = "IT"
    cost_center = 1001
  }
}



# 11.Nullable variable
variable "support_email" {
  description = "Optional support email address"
  type        = string
  nullable    = true
  default     = null
}