# Еталон частини 1 task-1 і тест класу. Стенд — у сусідній папці (make up у lichylnyk-stand).
.PHONY: test-int

# Тест класу: make -C stand test-int TAG=provider-gw/v4.7.0 (червоний), provider-gw/v4.6.3 або reference (зелені).
test-int:
	@sh test-int.sh "$(TAG)"
