# MetaFolow — Painel de Metas & KPIs em Tempo Real para Smart TVs

## Resumo Executivo

O **MetaFolow** é uma plataforma web de gestão à vista personalizável para acompanhamento de metas, vendas, OKRs e indicadores de desempenho (KPIs) em tempo real, projetada para exibição contínua (24/7) em Smart TVs, monitores corporativos e dispositivos como Fire TV Stick. A aplicação substitui planilhas estáticas e relatórios manuais por um painel de alto contraste com rotação automática de telas e um construtor administrativo dinâmico — onde gestores podem criar, editar, reordenar ou remover categorias de metas, personalizar todos os títulos e rótulos do sistema, definir quais indicadores somam no Total Geral e quais ficam à parte, além de testar tudo em 1 clique por meio do **Modo Demo Admin**.

---

## Capturas de Tela

> Insira abaixo os prints da aplicação em execução:

### 1. Modo Smart TV — Visão Geral Consolidada (Tela 1)
![MetaFolow - Visão Geral Modo TV](./docs/screenshots/tela-1-visao-geral.png)

### 2. Modo Smart TV — Andamento por Categoria e Metas à Parte (Tela 2)
![MetaFolow - Por Categoria Modo TV](./docs/screenshots/tela-2-por-categoria.png)

### 3. Acesso Administrativo & Modo Demo em 1 Clique
![MetaFolow - Modal Login e Modo Demo](./docs/screenshots/modal-login-demo.png)

### 4. Painel Administrativo — Prévia Automática, Títulos e Modelos Prontos
![MetaFolow - Painel Admin Configurações](./docs/screenshots/painel-admin-config.png)

### 5. Painel Administrativo — Construtor Dinâmico de Categorias (Soma no Geral vs. À Parte)
![MetaFolow - Painel Admin Categorias](./docs/screenshots/painel-admin-categorias.png)

---

## Como Funciona (Fluxo do Usuário)

O sistema opera em dois perfis integrados em tempo real — **Modo Exibição Pública (Smart TV)** e **Modo Administrativo (Autenticado ou Demo em 1 Clique)**:

### 1. Perfil Público — Modo Exibição Smart TV (Sem Login)
Qualquer Smart TV ou navegador pode abrir a URL do **MetaFolow** diretamente em tela cheia, sem necessidade de autenticação:
- **Carrossel Automático Inteligente:** Alterna automaticamente entre duas telas principais com uma barra de progresso linear no topo indicando o tempo restante (configurável entre 5s e 300s). Clicar em qualquer ponto da tela pausa ou retoma a rotação; os botões de paginação no cabeçalho permitem navegar manualmente.
- **Tela 1 — Visão Geral Consolidada:** Apresenta faixas de alto contraste com os indicadores configurados (ex.: *Renovações*, *Novas Vendas* e *Total Geral*), exibindo Meta, Realizado, Faltam, barra de progresso, selo automático de *Meta Batida* (ao atingir 100%) e gráfico circular (*Donut SVG*). Na base, exibe uma barra empilhada (*Stacked Bar*) com a proporção de composição do resultado.
- **Tela 2 — Andamento por Categoria (Layout Dinâmico):** Organiza os cards automaticamente em grade responsiva conforme a quantidade cadastrada, separando em até duas seções personalizáveis:
  - **Metas Principais:** Categorias marcadas como *"Soma no Geral"*, cujos números alimentam automaticamente os totais da Tela 1.
  - **Metas à Parte:** Indicadores independentes exibidos em seção dedicada sem interferir no Total Geral.
- **Prevenção Anti-Descanso 24/7 (`KeepAwakeTV`):** Componente invisível que evita que Smart TVs, Android TV e Fire TV Stick entrem em descanso de tela, combinando *Screen Wake Lock API*, vídeo dinâmico via `Canvas.captureStream` (com fallback WebM base64) e oscilador *Web Audio API* inaudível sob watchdog periódico.

### 2. Perfil Administrativo — Construtor de Metas (Firebase Auth ou Demo Admin)
- **Acesso em 1 Clique (`Demo Admin`) ou Login Real:** No rodapé da TV há o botão **Demo Admin** (para testar todo o painel imediatamente sem credenciais, salvando alterações apenas localmente no navegador) e o ícone de cadeado para login administrativo via **Firebase Authentication** (e-mail e senha).
- **Configuração Total de Títulos e Rótulos:** Permite customizar o título da campanha no cabeçalho, nome da organização no rodapé, unidade de medida (ex.: `vendas`, `pedidos`, `contratos`, `entregas`, `metas`), rótulos dos indicadores e títulos das seções, além de oferecer **Modelos Prontos em 1 clique** (*Vendas B2B & SaaS*, *Varejo & E-commerce* e *OKRs & Operações*).
- **CRUD Completo de Categorias de Metas:**
  - Adicionar quantas metas/categorias desejar, editar nomes livremente, escolher ícone e cor, reordenar ou excluir qualquer item.
  - Alternar em cada card se ele **Soma no Geral** ou **É à Parte**.
  - Alternar entre **2 Indicadores** (ex.: Base + Novos) ou **Meta Única** (Meta + Realizado).
- **Prévia em Tempo Real e Controle Remoto:** Recalcula instantaneamente os totais da Tela 1 durante a edição, publica mudanças ao vivo em todas as TVs conectadas e permite disparar um recarregamento remoto (`Forçar Recarregamento das TVs`).

---

## Tecnologias e Arquitetura

### Stack Principal
- **Frontend:** React 18, Vite 5, Tailwind CSS 3 e ícones Lucide React.
- **Backend / Serverless:** Firebase (Cloud Firestore, Firebase Authentication e Firebase Hosting).
- **Design System:** Plus Jakarta Sans + Inter, paleta SaaS neutra em Slate com destaques em Indigo (`#4F46E5`) e Emerald (`#10B981`) e `tabular-nums` para estabilidade numérica em telas grandes.

### Decisões Técnicas Relevantes
- **Arquitetura de Documento Único (Custo Zero no Plano Spark):** Todo o estado do painel (títulos, rótulos e array dinâmico de categorias) é armazenado em um único documento no Firestore (`dashboard/dados_atuais`), observado via `onSnapshot`. Cada TV consome apenas 1 leitura ao iniciar e 1 leitura adicional somente quando há publicação.
- **Retrocompatibilidade Automática:** A função `normalizeDashboardData` converte automaticamente estruturas legadas para o formato dinâmico de categorias sem quebrar dados existentes.
- **Segurança via Firestore Rules:** O arquivo [`firestore.rules`](./firestore.rules) permite leitura pública exclusiva no documento `dashboard/dados_atuais`, exige autenticação (`request.auth != null`) para escrita e bloqueia todos os demais caminhos por padrão.
- **Modo Demo Isolado (`localStorage` + `BroadcastChannel`):** Garante que visitantes de portfólio possam explorar o Painel Admin e visualizar o Modo TV atualizado em tempo real sem depender de credenciais nem alterar o banco de produção.

---

## Estrutura do Projeto

```text
├── public/
│   ├── favicon.svg              # Ícone SVG vetorial da aplicação
│   └── manifest.json            # Manifesto PWA / Modo Fullscreen para Smart TVs
├── src/
│   ├── components/
│   │   ├── AdminPanel.jsx       # Construtor dinâmico de metas, rótulos e presets
│   │   ├── BrandLogo.jsx        # Logotipo SVG reutilizável (MetaFolow)
│   │   ├── CategoryIcon.jsx     # Seletor dinâmico de ícones Lucide por categoria
│   │   ├── FooterTV.jsx         # Rodapé configurável, botão Demo Admin e cadeado
│   │   ├── HeaderTV.jsx         # Cabeçalho, barra de progresso e controle de rotação
│   │   ├── KeepAwakeTV.jsx      # Motor anti-sleep (WakeLock + Canvas Video + Web Audio)
│   │   ├── LoginModal.jsx       # Login Firebase Auth + botão de acesso rápido Demo
│   │   ├── Screen1Overview.jsx  # Tela 1: Totais dinâmicos, Donut SVG e Stacked Bar
│   │   └── Screen2Segments.jsx  # Tela 2: Grid adaptativo (Principais + À Parte)
│   ├── services/
│   │   └── firebase.js          # Integração Firestore/Auth, Presets e Modo Demo Local
│   ├── utils/
│   │   └── metrics.js           # Motor de cálculo dinâmico, normalização e pt-BR
│   ├── App.jsx                  # Orquestração de estado, carrossel e sincronização
│   ├── index.css                # Diretivas Tailwind e utilitários globais
│   └── main.jsx                 # Ponto de entrada React
├── .env.example                 # Modelo de variáveis de ambiente do Firebase
├── .firebaserc                  # Configuração de projeto do Firebase CLI
├── firebase.json                # Configuração de Hosting e Firestore Rules
├── firestore.rules              # Regras de segurança do Cloud Firestore
└── index.html                   # Documento base com meta tags e fontes
```

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js 18+ e npm instalados.

### Passo a passo

1. **Clone o repositório e instale as dependências:**
   ```bash
   git clone https://github.com/brunomiguelaa/meta-folow.git
   cd meta-folow
   npm install
   ```

2. **Configure as variáveis de ambiente (opcional):**
   Copie o arquivo de exemplo para criar o seu `.env`:
   ```bash
   cp .env.example .env
   ```
   Preencha as variáveis `VITE_FIREBASE_*` com as credenciais do seu app Web no Console do Firebase (com **Cloud Firestore** e **Authentication > E-mail/Senha** habilitados).
   > **Teste rápido sem Firebase:** Você pode rodar direto sem configurar o `.env` — ou clicar no botão **Demo Admin** no rodapé da tela a qualquer momento para personalizar títulos, adicionar/remover categorias e ver tudo refletir ao vivo na TV.

3. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:5173` no navegador.

4. **Build de produção:**
   ```bash
   npm run build
   ```
   Para publicar no Firebase Hosting, atualize o ID do projeto em `.firebaserc` e execute:
   ```bash
   firebase deploy
   ```

---

## Licença

Projeto disponibilizado para fins de portfólio e demonstração técnica.
