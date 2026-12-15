#!make
-include .env

ENVIRONMENT := $(or $(strip $(ENVIRONMENT)),local)
DOCKER_NAME := $(or $(strip $(DOCKER_NAME)),laporwarga)
IMAGE_VERSION := $(or $(strip $(IMAGE_VERSION)),latest)
FE_REPO := $(or $(strip $(FE_REPO)),git@github.com:HIMA-IF-UBSI-Sukabumi/laporwarga-fe.git)
FE_BRANCH := $(or $(strip $(FE_BRANCH)),main)

export IMAGE_VERSION

COMPOSE_FILE := docker-compose.$(ENVIRONMENT).yaml

.PHONY: ps sync-web serve down logs shell-app shell-web docker-build-app docker-build-web db-generate db-migrate db-push db-studio db-seed

ps:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) ps

sync-web:
	git subtree pull --prefix=files/web $(FE_REPO) $(FE_BRANCH) --squash

serve:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) up -d --build

down:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) down

logs:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) logs -f

shell-app:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec -it app sh

shell-web:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec -it web sh

docker-build-app:
	docker build -f ops/$(ENVIRONMENT)/Dockerfile -t laporwarga/app:$(IMAGE_VERSION) .

docker-build-web:
	docker build -f ops/$(ENVIRONMENT)/web.Dockerfile -t laporwarga/web:$(IMAGE_VERSION) .

db-generate:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec app npx drizzle-kit generate

db-migrate:
ifeq ($(ENVIRONMENT),production)
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec app node dist/shared/infrastructure/database/migrate.js
else
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec app npx drizzle-kit migrate
endif

db-push:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec app npx drizzle-kit push

db-studio:
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec app npx drizzle-kit studio

db-seed:
ifeq ($(ENVIRONMENT),production)
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec app node dist/shared/infrastructure/database/seed.js
else
	docker compose -f $(COMPOSE_FILE) -p $(DOCKER_NAME) exec app npm run db:seed
endif
