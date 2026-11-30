variable "resource_group_name" {
  description = "Existing Azure resource group"
  type        = string
}

variable "azure_location" {
  description = "Azure region"
  type        = string
  default     = "centralindia"
}

variable "storage_account_name" {
  description = "Globally unique storage account name"
  type        = string
}

variable "account_tier" {
  description = "Storage account performance tier"
  type        = string
  default     = "Standard"
}

variable "replication_type" {
  description = "Storage replication type"
  type        = string
  default     = "LRS"
}

variable "container_name" {
  description = "Blob container name"
  type        = string
  default     = "documents"
}

variable "environment" {
  description = "Application environment"
  type        = string
  default     = "Development"
}

variable "company_name" {
  description = "Company name"
  type        = string
  default     = "SmartCart Technologies"
}