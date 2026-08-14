# MeuPet Agenda

MVP para gestão de agendamentos do **Pet Shop Estrela**, desenvolvido para prática de testes manuais e automação web.

## Tecnologias

- Node.js e Express
- SQLite
- HTML, CSS e JavaScript puro

## Como executar

1. No terminal, entre na pasta do projeto.
2. Instale as dependências:

   ```bash
   npm install
   ```

3. Inicie a aplicação:

   ```bash
   npm start
   ```

4. Acesse `http://localhost:3000` no navegador.

### Acesso

- Usuário: `estrela`
- Senha: `123456`

## Documentação da API

A API está documentada com Swagger (OpenAPI 3.0.3) e pode ser acessada em:

- **Swagger UI**: `http://localhost:3000/api-docs`
- **Especificação JSON**: `http://localhost:3000/api-docs.json`

### Endpoints principais

- **Autenticação**: `POST /api/login`, `POST /api/logout`, `GET /api/session`
- **Agendamentos**: `GET /api/agendamentos`, `POST /api/agendamentos`, `PUT /api/agendamentos/:id`, `DELETE /api/agendamentos/:id`

## Estrutura

- `backend/`: servidor Express e inicialização do banco SQLite.
- `backend/data/`: banco `meupet.db`, criado automaticamente na primeira execução.
- `frontend/`: tela de login, agenda e formulário de agendamento.

## Regras implementadas

- Datas passadas, horários não previstos e duplicidade de data/horário são bloqueados.
- Campos obrigatórios são validados no navegador e no servidor.
- O endereço é obrigatório quando **Leva e Busca** é **Sim**.
- Telefone recebe máscara durante a digitação.
- A exclusão exige confirmação.
