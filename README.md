# MatchUp Tech (MVP)

Aplicativo de conexoes profissionais para estudantes universitarios.

## Stack
- Backend: FastAPI + SQLAlchemy + Alembic
- Banco: PostgreSQL
- Infra: Docker + Docker Compose
- Mobile: React Native (Expo) + TypeScript

## Estrutura
- backend: API, modelos, migracoes e seed
- mobile: app Expo com telas Discovery e Matches
- docker-compose.yml: orquestracao local de banco + backend

## Pre-requisitos
- Docker e Docker Compose
- Node.js 18+
- npm 9+

## 1) Subir backend e banco
Na raiz do projeto:

```bash
docker compose up -d --build
```

Verificar status:

```bash
docker compose ps
```

## 2) Aplicar migracoes

```bash
docker compose exec backend alembic upgrade head
```

## 3) Popular dados de demo (seed)

```bash
docker compose exec backend python -m app.seed
```

## 4) Testar API rapidamente
Health:

```bash
curl http://localhost:8000/health
```

Swagger:
- http://localhost:8000/docs

## 5) Rodar app mobile
Em outro terminal:

```bash
cd mobile
npm install
npm run start
```

Depois, abra no:
- Android emulator
- iOS simulator (macOS)
- Expo Go (dispositivo fisico)
- Web: `npm run web`

## Configuracao da URL da API no mobile
O app tenta resolver automaticamente a URL da API.

Se estiver em dispositivo fisico, defina explicitamente no terminal:

```bash
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:8000 npm run start
```

Exemplo:

```bash
EXPO_PUBLIC_API_URL=http://192.168.0.10:8000 npm run start
```

## Fluxo de demonstracao recomendado
1. Rodar migracoes e seed.
2. Abrir tela Discovery e enviar likes/pass.
3. Gerar like reciproco de teste.
4. Abrir tela Matches e validar conexao reciproca.

## Comandos uteis
Parar ambiente Docker:

```bash
docker compose down
```

Parar e remover volumes (zera banco):

```bash
docker compose down -v
```

Rebuild da API:

```bash
docker compose up -d --build backend
```

## Observacoes
- O .env da raiz controla credenciais e portas usadas pelo Docker e backend.
- Para uma demo limpa, use `docker compose down -v`, depois rode migracao e seed novamente.
