
# 1. STRING
company_name = "SmartCart Technologies"

# 2. NUMBER
application_port = 8080

# 3. BOOLEAN
maintenance_mode = false

# 4. LIST
application_modules = [
  "Products",
  "Orders",
  "Payments"
]

# 5. SET
allowed_protocols = [
  "HTTP",
  "HTTPS",
  "TCP"
]

# 6. MAP
environment_owners = {
  development = "Development Team"
  testing     = "Quality Assurance Team"
  production  = "Operations Team"
}

# 7. OBJECT
application = {
  name    = "SmartCart E-Commerce"
  version = "1.0.0"
  is_web  = true
}

# 8. TUPLE
release_information = [
  "Release-2026",
  101,
  true
]

# 9. MAP OF OBJECTS
environments = {
  development = {
    cpu            = 2
    memory_gb      = 4
    instances      = 1
    debug_enabled  = true
    backup_enabled = false
  }

  testing = {
    cpu            = 4
    memory_gb      = 8
    instances      = 2
    debug_enabled  = true
    backup_enabled = true
  }

  production = {
    cpu            = 8
    memory_gb      = 16
    instances      = 3
    debug_enabled  = false
    backup_enabled = true
  }
}

# 10. ANY
custom_metadata = {
  department  = "IT"
  cost_center = 1001
}

# 11. NULLABLE
support_email = null
