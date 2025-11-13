# API REST - Gerenciamento de Usuários

API REST desenvolvida em Java com Spring Boot para gerenciamento completo de usuários (CRUD) com interface web moderna e intuitiva.

## 🚀 Tecnologias Utilizadas

- **Java 17**
- **Spring Boot 3.5.7**
- **Spring Data JPA**
- **H2 Database** (banco em arquivo para persistência)
- **Bean Validation**
- **HTML5, CSS3, JavaScript** (Interface Web)
- **Maven**

## 📁 Estrutura do Projeto

```
src/main/
├── java/com/example/desafio/desafio/
│   ├── config/
│   │   ├── DataInitializer.java          # Inicialização de dados
│   │   └── H2ConsoleConfig.java          # Configuração do H2 Console
│   ├── controller/
│   │   └── UsuarioController.java        # Endpoints REST
│   ├── dto/
│   │   ├── UsuarioRequestDTO.java        # DTO para requisições
│   │   └── UsuarioResponseDTO.java       # DTO para respostas
│   ├── entity/
│   │   └── Usuario.java                  # Entidade JPA
│   ├── exception/
│   │   ├── BusinessException.java        # Exceção de negócio
│   │   ├── GlobalExceptionHandler.java   # Tratamento global de exceções
│   │   └── ResourceNotFoundException.java # Exceção de recurso não encontrado
│   ├── repository/
│   │   └── UsuarioRepository.java        # Repositório JPA
│   └── service/
│       └── UsuarioService.java           # Lógica de negócio
└── resources/
    ├── static/
    │   ├── index.html                    # Interface web CRUD
    │   ├── styles.css                    # Estilos da interface
    │   └── app.js                        # Lógica JavaScript
    └── application.properties            # Configurações da aplicação
```

## 📋 Campos do Usuário

- **id** (Long): Identificador único, gerado automaticamente
- **nome** (String): Nome do usuário (obrigatório, 2-100 caracteres)
- **email** (String): Email do usuário (obrigatório, único, formato válido)
- **dataCriacao** (LocalDateTime): Data de criação, preenchida automaticamente

## 🎯 Funcionalidades

### API REST
- ✅ CRUD completo (Criar, Ler, Atualizar, Deletar)
- ✅ Paginação e ordenação
- ✅ Validações de entrada e negócio
- ✅ Tratamento de erros padronizado

### Interface Web
- ✅ Interface moderna e responsiva
- ✅ Formulário para criar/editar usuários
- ✅ Tabela interativa com ordenação por clique nos cabeçalhos
- ✅ Paginação com controle de itens por página
- ✅ Modal de confirmação para exclusão
- ✅ Mensagens de sucesso/erro em tempo real
- ✅ Validação de formulários no frontend

### Recursos Adicionais
- ✅ Usuário inicial criado automaticamente na inicialização
- ✅ H2 Console com campos pré-preenchidos
- ✅ Banco de dados em arquivo (persistência entre reinicializações)

## 🌐 Endpoints da API

### Base URL
```
http://localhost:8080/api/usuarios
```

### 1. Criar Usuário
**POST** `/api/usuarios`

**Request Body:**
```json
{
  "nome": "João Silva",
  "email": "joao@example.com"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@example.com",
  "dataCriacao": "2024-01-15T10:30:00"
}
```

### 2. Listar Usuários (com Paginação e Ordenação)
**GET** `/api/usuarios`

**Parâmetros de Query:**
- `page`: Número da página (padrão: 0)
- `size`: Tamanho da página (padrão: 10)
- `sort`: Campo para ordenação (padrão: id,asc)
  - Exemplos: `sort=id,desc`, `sort=nome,asc`, `sort=email,desc`

**Exemplos:**
```
GET /api/usuarios?page=0&size=5&sort=nome,asc
GET /api/usuarios?page=1&size=20&sort=dataCriacao,desc
```

**Response (200 OK):**
```json
{
  "content": [
    {
      "id": 1,
      "nome": "João Silva",
      "email": "joao@example.com",
      "dataCriacao": "2024-01-15T10:30:00"
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 10,
    "sort": {
      "sorted": true,
      "unsorted": false
    }
  },
  "totalElements": 1,
  "totalPages": 1,
  "last": true,
  "first": true,
  "numberOfElements": 1
}
```

### 3. Buscar Usuário por ID
**GET** `/api/usuarios/{id}`

**Response (200 OK):**
```json
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@example.com",
  "dataCriacao": "2024-01-15T10:30:00"
}
```

**Response (404 Not Found):**
```json
{
  "status": 404,
  "message": "Usuário não encontrado com id: 1",
  "timestamp": "2024-01-15T10:30:00"
}
```

### 4. Atualizar Usuário
**PUT** `/api/usuarios/{id}`

**Request Body:**
```json
{
  "nome": "João Silva Santos",
  "email": "joao.silva@example.com"
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "nome": "João Silva Santos",
  "email": "joao.silva@example.com",
  "dataCriacao": "2024-01-15T10:30:00"
}
```

### 5. Deletar Usuário
**DELETE** `/api/usuarios/{id}`

**Response (204 No Content)**

## ✅ Validações Implementadas

### Validações de Entrada
- **Nome**: Obrigatório, mínimo 2 caracteres, máximo 100 caracteres
- **Email**: Obrigatório, formato válido de email

### Validações de Negócio
- **Email único**: Não permite cadastro de emails duplicados
- **Recurso existente**: Verifica se o usuário existe antes de atualizar/deletar

## 🔧 Tratamento de Erros

A API retorna respostas padronizadas para diferentes tipos de erro:

### Erro de Validação (400 Bad Request)
```json
{
  "status": 400,
  "message": "Erro de validação",
  "errors": {
    "nome": "Nome é obrigatório",
    "email": "Email deve ter um formato válido"
  },
  "timestamp": "2024-01-15T10:30:00"
}
```

### Recurso Não Encontrado (404 Not Found)
```json
{
  "status": 404,
  "message": "Usuário não encontrado com id: 999",
  "timestamp": "2024-01-15T10:30:00"
}
```

### Erro de Negócio (400 Bad Request)
```json
{
  "status": 400,
  "message": "Email já cadastrado: joao@example.com",
  "timestamp": "2024-01-15T10:30:00"
}
```

## 🚀 Como Executar

### Pré-requisitos
- Java 17 ou superior
- Maven 3.6+

### Executar a Aplicação

1. Compilar o projeto:
```bash
mvn clean install
```

2. Executar a aplicação:
```bash
mvn spring-boot:run
```

A aplicação estará disponível em: `http://localhost:8080`

### Acessar a Interface Web

Após iniciar a aplicação, acesse:
```
http://localhost:8080/
```

A interface web permite:
- ✅ Criar novos usuários através do formulário
- ✅ Visualizar todos os usuários em uma tabela
- ✅ Ordenar clicando nos cabeçalhos das colunas (ID, Nome, Email, Data de Criação)
- ✅ Editar usuários clicando no botão "Editar"
- ✅ Excluir usuários com confirmação via modal
- ✅ Controlar a paginação e quantidade de itens por página

### Acessar o Console H2

Durante o desenvolvimento, você pode acessar o console do H2 em:
```
http://localhost:8080/h2-console
```

**Configurações de conexão (pré-preenchidas automaticamente):**
- JDBC URL: `jdbc:h2:file:./data/desafiodb`
- Username: `sa`
- Password: `sa`

> **Nota:** Os campos são preenchidos automaticamente pela configuração do H2ConsoleConfig.

## 📝 Usuário Inicial

Ao iniciar a aplicação, um usuário inicial é criado automaticamente:

- **Nome:** Leandro Climaco
- **Email:** climacobnu@gmail.com

Este usuário é criado apenas se não existir um usuário com este email no banco de dados.

## 💻 Exemplos de Uso com cURL

### Criar usuário
```bash
curl -X POST http://localhost:8080/api/usuarios \
  -H "Content-Type: application/json" \
  -d '{"nome":"João Silva","email":"joao@example.com"}'
```

### Listar usuários
```bash
curl http://localhost:8080/api/usuarios?page=0&size=10&sort=nome,asc
```

### Buscar por ID
```bash
curl http://localhost:8080/api/usuarios/1
```

### Atualizar usuário
```bash
curl -X PUT http://localhost:8080/api/usuarios/1 \
  -H "Content-Type: application/json" \
  -d '{"nome":"João Silva Santos","email":"joao.silva@example.com"}'
```

### Deletar usuário
```bash
curl -X DELETE http://localhost:8080/api/usuarios/1
```

## ✨ Boas Práticas Implementadas

✅ **Separação de responsabilidades**: Controller, Service, Repository  
✅ **DTOs para transferência de dados**: Separação entre entidade e DTO  
✅ **Validações**: Bean Validation nas entidades e DTOs  
✅ **Tratamento de exceções**: Handler global com respostas padronizadas  
✅ **Paginação e ordenação**: Suporte nativo do Spring Data  
✅ **Códigos HTTP apropriados**: 201, 200, 204, 400, 404, 500  
✅ **Transações**: Uso de `@Transactional` no service  
✅ **Validações de negócio**: Verificação de email único, existência de recursos  
✅ **Interface web responsiva**: Design moderno e adaptável  
✅ **Persistência de dados**: Banco em arquivo para manter dados entre reinicializações  

## 🎨 Interface Web

### Funcionalidades da Interface

1. **Formulário de Criação/Edição**
   - Validação em tempo real
   - Mensagens de erro claras
   - Modo de edição com botão de cancelar

2. **Tabela Interativa**
   - Ordenação por clique nos cabeçalhos
   - Indicadores visuais de ordenação (▲ ▼ ↕)
   - Efeito hover nos cabeçalhos clicáveis
   - Ações rápidas (Editar/Excluir) em cada linha

3. **Paginação**
   - Controles de navegação (Anterior/Próxima)
   - Informação de página atual e total
   - Seletor de itens por página
   - Layout responsivo

4. **Feedback Visual**
   - Mensagens de sucesso (verde)
   - Mensagens de erro (vermelho)
   - Loading durante carregamento
   - Modal de confirmação para exclusão

## 📊 Estrutura de Dados

A tabela `usuarios` é criada automaticamente com a seguinte estrutura:

```sql
CREATE TABLE usuarios (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    data_criacao TIMESTAMP NOT NULL
);
```

## 📦 Banco de Dados

O banco de dados H2 é configurado para usar arquivo, garantindo persistência dos dados:

- **Localização:** `./data/desafiodb.mv.db` (criado automaticamente)
- **Tipo:** Arquivo (não em memória)
- **Persistência:** Os dados são mantidos entre reinicializações da aplicação

## 🔐 Segurança

> **Nota:** Esta aplicação é para fins de desenvolvimento e demonstração. Para produção, considere:
> - Implementar autenticação e autorização
> - Configurar HTTPS
> - Desabilitar o H2 Console em produção
> - Implementar rate limiting
> - Adicionar logging e monitoramento

## 📄 Licença

Este projeto foi desenvolvido por Leandro Climaco, como parte de um desafio técnico.
