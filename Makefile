.PHONY: up down logs ps db-shell

up:
	docker compose -f docker-compose.dev.yml up -d

down:
	docker compose -f docker-compose.dev.yml down

logs:
	docker compose -f docker-compose.dev.yml logs -f

ps:
	docker compose -f docker-compose.dev.yml ps

db-shell:
	docker exec -it api-model-postgres-dev psql -U docker -d app
