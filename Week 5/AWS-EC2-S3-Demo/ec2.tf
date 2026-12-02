data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-focal-20.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

resource "aws_key_pair" "web" {
  key_name = "${var.project_name}-key"

  public_key = file(
    pathexpand(var.ssh-public_key_path)
  )

  tags = {
    Name = "${var.project_name}-web-instance"
  }
}

resource "aws_instance" "web" {

  count = var.create_ec2 ? 1 : 0

  ami           = data.aws_ami.ubuntu.id
  instance_type = var.instance_type
  subnet_id     = aws_subnet.public.id

  associate_public_ip_address = true

  vpc_security_group_ids = [
    aws_security_group.web.id
  ]

  key_name = aws_key_pair.web.key_name

  root_block_device {
    volume_size           = 10
    volume_type           = "gp3"
    encrypted             = true
    delete_on_termination = true
  }

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required"
  }

  user_data = templatefile(
    "${path.module}/user-data.sh.tftpl",
    {
      html_base64 = filebase64(
        "${path.module}/website/index.html"
      )

      css_base64 = filebase64(
        "${path.module}/website/style.css"
      )

      js_base64 = filebase64(
        "${path.module}/website/script.js"
      )
    }
  )

  user_data_replace_on_change = true

  depends_on = [
    aws_route_table_association.public
  ]

  tags = {
    Name = "${var.project_name}-web-server"
  }
}