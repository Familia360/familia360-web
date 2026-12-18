.PHONY: run
run: node_modules/.installed
	npm run dev

node_modules/.installed: package.json package-lock.json
	npm ci
	@touch $@
