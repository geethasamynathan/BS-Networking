output "storage_account_name"{
    description ="created Storage Account name"
    value=azurerm_storage_account.documents.name
}

output "storage_account_id"{
    description ="created Storage Account ID"
    value=azurerm_storage_account.documents.id
}


output "blob_endpoint"{
    description ="blob service endpoint"
    value=azurerm_storage_account.documents.primary_blob_endpoint
}

output "container_name"{
    description ="created container name"
    value=azurerm_storage_container.documents.name
}