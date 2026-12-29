terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  backend "s3" {
    bucket       = "jacob-tfstate-iiskzpwc"
    key          = "url-shortener/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }

  required_version = ">= 1.11"
}

provider "aws" {
  region = "us-east-1"
}

resource "aws_ecr_repository" "url_shortener" {
  name                 = "url-shortener-repo"
  region               = "us-east-1"
  image_tag_mutability = "IMMUTABLE"
  force_delete         = true

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_lifecycle_policy" "url_shortener_policy" {
  repository = aws_ecr_repository.url_shortener.name
  policy     = <<EOF
  {
    "rules": [
    {
        "rulePriority": 1,
        "description": "Expire untagged images older than 14 days",
        "selection": {
            "tagStatus": "untagged",
            "countType": "sinceImagePushed",
            "countUnit": "days",
            "countNumber": 14
        },
        "action": {
            "type": "expire"
        }
    },
    {
        "rulePriority": 2,
        "description": "Keep the last 10 images",
        "selection": {
            "tagStatus": "any",
            "countType": "imageCountMoreThan",
            "countNumber": 10
        },
        "action": {
            "type": "expire"
        }
    }
    ]
  }
  EOF
}
