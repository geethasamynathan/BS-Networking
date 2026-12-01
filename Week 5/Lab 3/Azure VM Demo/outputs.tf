output "resource_group_name" {
  description = "Created resource group"
  value       = azurerm_resource_group.web_rg.name
}

output "vm_name" {
  description = "Virtual machine name"
  value       = azurerm_linux_virtual_machine.web_vm.name
}

output "public_ip_address" {
  description = "VM public IP address"
  value       = azurerm_public_ip.web_ip.ip_address
}

output "private_ip_address" {
  description = "VM private IP address"
  value       = azurerm_network_interface.web_nic.private_ip_address
}

output "website_url" {
  description = "URL to access the application"
  value       = "http://${azurerm_public_ip.web_ip.ip_address}"
}

output "ssh_command" {
  description = "Command to connect to the VM"
  value       = "ssh ${var.admin_username}@${azurerm_public_ip.web_ip.ip_address}"
}