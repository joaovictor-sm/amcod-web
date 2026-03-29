# Amcod Web

Frontend da galeria de partituras musicais Amcod.

## Tecnologias

- **Framework:** React 19 + TypeScript
- **Build:** Vite
- **Estilização:** Tailwind CSS v4
- **Componentes:** shadcn/ui + Radix UI
- **Requisições:** ky + TanStack Query
- **Formulários:** React Hook Form + Zod
- **Roteamento:** React Router DOM
- **Visualização de PDF:** react-pdf
- **Linter/Formatter:** Biome
- **Package manager:** pnpm

## Pré-requisitos

- Node.js 24+
- pnpm
- API do Amcod rodando

## Configuração

### 1. Instale as dependências
```bash
cd web
pnpm install
```

### 2. Configure as variáveis de ambiente
```bash
cp .env.example .env
```
```env
VITE_API_URL=http://localhost:3333
```

### 3. Inicie o servidor de desenvolvimento
```bash
pnpm dev
```

O frontend estará disponível em `http://localhost:5173`.

## Estrutura de pastas
```
src/
├── components/
│   └── ui/          # Componentes shadcn/ui e customizados
├── contexts/
│   └── auth-context.tsx   # Contexto de autenticação
├── hooks/
│   └── use-auth.ts        # Hook de autenticação
├── lib/
│   ├── api.ts             # Cliente HTTP com ky
│   └── utils.ts           # Utilitários (cn)
├── pages/
│   ├── login.tsx
│   ├── register.tsx
│   └── partituras/
│       ├── index.tsx      # Listagem com filtros
│       ├── nova.tsx       # Formulário de upload
│       └── partitura-pdf.tsx  # Visualizador de PDF
├── routes/
│   └── index.tsx          # Configuração de rotas
├── App.tsx
└── main.tsx
```

## Páginas

### Login e Registro
Autenticação com e-mail e senha. O token JWT é armazenado no `localStorage` e enviado automaticamente em todas as requisições.

### Galeria de Partituras
Lista todas as partituras com filtros por nome e instrumento. Administradores veem o botão de excluir em cada item.

### Visualizador de PDF
Renderiza o PDF diretamente no browser via react-pdf, sem expor a interface do Google Drive. Suporta navegação entre páginas e download do arquivo.

### Nova Partitura
Formulário de upload exclusivo para administradores. Permite selecionar um instrumento existente ou criar um novo na hora.

## Autenticação

O contexto de autenticação (`AuthContext`) gerencia o estado do usuário e expõe:

- `isAuthenticated` — se o usuário está logado
- `isAdmin` — se o usuário é administrador
- `login(email, password)` — realiza o login
- `logout()` — remove o token e redireciona

Rotas privadas redirecionam para `/login` se não autenticado. Rotas públicas redirecionam para `/partituras` se já autenticado.

## Scripts
```bash
pnpm dev      # Inicia em modo desenvolvimento
pnpm build    # Compila para produção
pnpm preview  # Preview da build de produção
pnpm lint     # Executa o linter
pnpm format   # Formata o código
pnpm check    # Lint + format juntos
```

## Hospedagem

Recomendado: **Vercel** ou **Netlify** — ambos suportam SPA com React Router e têm free tier generoso.

Lembre de configurar a variável `VITE_API_URL` apontando para a URL da API em produção.
