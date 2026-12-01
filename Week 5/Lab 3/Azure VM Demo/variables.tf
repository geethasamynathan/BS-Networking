variable "resource_group_name" {
  description = "Name of the Azure resource group"
  type        = string
}

variable "location" {
  description = "Azure deployment region"
  type        = string
  default     = "centralindia"
}

variable "vnet_name" {
  description = "Virtual network name"
  type        = string
}

variable "vnet_address_space" {
  description = "Virtual network address range"
  type        = list(string)
}

variable "subnet_name" {
  description = "Web server subnet name"
  type        = string
}

variable "subnet_address_prefixes" {
  description = "Web subnet address range"
  type        = list(string)
}

variable "nsg_name" {
  description = "Network Security Group name"
  type        = string
}

variable "vm_name" {
  description = "Virtual machine name"
  type        = string
}

variable "vm_size" {
  description = "Azure virtual machine size"
  type        = string
  default     = "Standard_B2s"
}

variable "admin_username" {
  description = "Linux administrator username"
  type        = string
  default     = "azureuser"
}

variable "admin_ip_cidr" {
  description = "Administrator public IP with CIDR"
  type        = string
}

variable "ssh_public_key_path" {
  description = "Location of the SSH public key"
  type        = string
  default     = "~/.ssh/id_rsa.pub"
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default     = {}
}