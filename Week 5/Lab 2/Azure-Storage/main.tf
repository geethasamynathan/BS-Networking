terraform {
    required_providers{
        azurerm = {
            source  = "hashicorp/azurerm"
            version = "~> 4.6"
        }
    }
}

provider "azurerm" {
    features {}
    use_cli=true
    storage_use_azuread=true
    resource_provider_registrations="none"
}

data "azurerm_resource_group" "lab" {
    name = var.resource_group_name
}

resource "azurerm_storage_account" "documents" {
    name                     = var.storage_account_name
    resource_group_name      = data.azurerm_resource_group.lab.name
    location                 = var.azure_location
    account_tier             = var.account_tier
    account_replication_type = var.replication_type
    account_kind             = "StorageV2"


    allow_nested_items_to_be_public=false
    shared_access_key_enabled=false
    min_tls_version="TLS1_2"

    tags= {
        Environment = var.environment
        Company     = var.company_name
        ManagedBy   = "Terraform"
    }
}

resource "azurerm_storage_container" "documents" {
    name                  = var.container_name
    storage_account_id    = azurerm_storage_account.documents.id
    container_access_type = "private"
}