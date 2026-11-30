#!make
include .env

IMAGE_VERSION ?= latest

export IMAGE_VERSION

ps:
	@if [ "$(ENVIRONMENT)" = "local" ]; then \
		docker compose -f docker-compose.local.yaml -p ${DOCKER_NAME} ps; \
	else \
		docker compose -f docker-compose.production.yaml -p ${DOCKER_NAME} ps; \
	fi

serve:
	@if [ "$(ENVIRONMENT)" = "local" ]; then \
		docker compose -f docker-compose.local.yaml -p ${DOCKER_NAME} up -d; \
	else \
		docker compose -f docker-compose.production.yaml -p ${DOCKER_NAME} up -d; \
	fi

down:
	@if [ "$(ENVIRONMENT)" = "local" ]; then \
		docker compose -f docker-compose.local.yaml -p ${DOCKER_NAME} down; \
	else \
		docker compose -f docker-compose.production.yaml -f docker-compose.util.yaml -p ${DOCKER_NAME} down; \
	fi

shell:
	@if [ "$(ENVIRONMENT)" = "local" ]; then \
		docker compose -f docker-compose.local.yaml -p ${DOCKER_NAME} exec -it web sh; \
	else \
		docker compose -f docker-compose.production.yaml -p ${DOCKER_NAME} exec -it fpm sh; \
	fi

docker-build-web:
	docker build --build-arg IMAGE_VERSION=${IMAGE_VERSION} -f ops/${ENVIRONMENT}/Dockerfile -t laporwarga/web:${IMAGE_VERSION} .

