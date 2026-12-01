# ==========================================
# 1. Resource Group
# ==========================================

resource "azurerm_resource_group" "web_rg" {
  name     = var.resource_group_name
  location = var.location
  tags     = var.tags
}

# ==========================================
# 2. Virtual Network
# ==========================================

resource "azurerm_virtual_network" "web_vnet" {
  name                = var.vnet_name
  location            = azurerm_resource_group.web_rg.location
  resource_group_name = azurerm_resource_group.web_rg.name
  address_space       = var.vnet_address_space

  tags = var.tags
}

# ==========================================
# 3. Subnet
# ==========================================

resource "azurerm_subnet" "web_subnet" {
  name                 = var.subnet_name
  resource_group_name  = azurerm_resource_group.web_rg.name
  virtual_network_name = azurerm_virtual_network.web_vnet.name
  address_prefixes     = var.subnet_address_prefixes
}

# ==========================================
# 4. Network Security Group
# ==========================================

resource "azurerm_network_security_group" "web_nsg" {
  name                = var.nsg_name
  location            = azurerm_resource_group.web_rg.location
  resource_group_name = azurerm_resource_group.web_rg.name

  security_rule {
    name                       = "Allow-SSH"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = var.admin_ip_cidr
    destination_address_prefix = "*"
  }

  security_rule {
    name                       = "Allow-HTTP"
    priority                   = 110
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "*"
    destination_address_prefix = "*"
  }

  tags = var.tags
}

# ==========================================
# 5. Associate NSG with Subnet
# ==========================================

resource "azurerm_subnet_network_security_group_association" "web_nsg_assoc" {
  subnet_id                 = azurerm_subnet.web_subnet.id
  network_security_group_id = azurerm_network_security_group.web_nsg.id
}

# ==========================================
# 6. Public IP Address
# ==========================================

resource "azurerm_public_ip" "web_ip" {
  name                = "${var.vm_name}-pip"
  resource_group_name = azurerm_resource_group.web_rg.name
  location            = azurerm_resource_group.web_rg.location

  allocation_method = "Static"
  sku               = "Standard"

  tags = var.tags
}

# ==========================================
# 7. Network Interface
# ==========================================

resource "azurerm_network_interface" "web_nic" {
  name                = "${var.vm_name}-nic"
  location            = azurerm_resource_group.web_rg.location
  resource_group_name = azurerm_resource_group.web_rg.name

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.web_subnet.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.web_ip.id
  }

  tags = var.tags
}

# ==========================================
# 8. Linux Virtual Machine
# ==========================================

resource "azurerm_linux_virtual_machine" "web_vm" {
  name                = var.vm_name
  location            = azurerm_resource_group.web_rg.location
  resource_group_name = azurerm_resource_group.web_rg.name

  size           = var.vm_size
  admin_username = var.admin_username

  disable_password_authentication = true

  network_interface_ids = [
    azurerm_network_interface.web_nic.id
  ]

  admin_ssh_key {
    username   = var.admin_username
    public_key = file(pathexpand(var.ssh_public_key_path))
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "StandardSSD_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "0001-com-ubuntu-server-jammy"
    sku       = "22_04-lts-gen2"
    version   = "latest"
  }

  custom_data = base64encode(
    templatefile("${path.module}/cloud-init.yaml.tftpl", {
      html_base64 = filebase64("${path.module}/website/index.html")
      css_base64  = filebase64("${path.module}/website/style.css")
      js_base64   = filebase64("${path.module}/website/script.js")
    })
  )

  depends_on = [
    azurerm_subnet_network_security_group_association.web_nsg_assoc
  ]

  tags = var.tags
}