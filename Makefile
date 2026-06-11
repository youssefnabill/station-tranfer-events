.PHONY: run test docker-up docker-test

run:
	./scripts/run.sh

test:
	bun run test

docker-up:
	docker compose up --build

docker-test:
	docker compose run --rm app test
