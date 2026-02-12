# 🚀 OrçaPRO

Sistema moderno de gestão de orçamentos, clientes e agenda de serviços, com foco em produtividade, organização e visualização estratégica de dados.

---

## 📌 Sobre o Projeto

O **OrçaPRO** é uma aplicação web desenvolvida para facilitar o controle de:

- Cadastro de clientes (Pessoa Física e Pessoa Jurídica)
- Criação e gestão de orçamentos
- Geração de PDF de orçamento
- Agendamento de serviços
- Visualização de dados via dashboard analítica

A aplicação possui layout moderno, totalmente responsivo e suporte a Dark Mode.

---

## 🛠️ Stack Tecnológica

- **Vue.js 3**
- **Vite**
- **Tailwind CSS**
- **Chart.js** (gráficos da dashboard)
- **Firebase** (persistência de dados)
- **ViaCEP API** (consulta automática de endereço via CEP)

---

## 🎨 Interface e Experiência

- Layout moderno e minimalista
- Estrutura Mobile First
- Menu responsivo com hambúrguer no mobile
- Dark Mode com toggle no header
- Persistência de tema
- Componentização seguindo boas práticas Vue

---

## 📊 Funcionalidades

### 👤 Clientes
- Cadastro de Pessoa Física e Pessoa Jurídica
- Máscara automática para:
    - CPF
    - CNPJ
- Campo CEP como primeiro campo do endereço
- Consulta automática ao ViaCEP
- Preenchimento automático de:
    - Logradouro
    - Bairro
    - Cidade
    - Estado
- Botões padronizados:
    - 💾 Salvar (ícone)
    - ➕ Novo

---

### 📄 Orçamentos
- Criação de orçamento vinculado ao cliente
- Adição de múltiplos itens
- Cálculo automático de valores
- Geração de PDF estruturado
- Correção de layout no PDF (sem sobreposição de descrição)
- Ajustes de alinhamento de botões (remoção padronizada)

---

### 📅 Agenda
- Confirmação de orçamento
- Criação automática de evento na agenda
- Definição de:
    - Data
    - Turno
    - Intervalo (range)

---

### 📊 Dashboard
- Cards com indicadores principais
- Gráficos dinâmicos:
    - Orçamentos por período
    - Receita acumulada
    - Serviços agendados
- Visualização estratégica dos dados já cadastrados

---

### 🌙 Dark Mode
- Alternância via botão no topo ao lado de "Sair"
- Aplicação global via Tailwind (`dark:`)
- Persistência de preferência do usuário

---

### 📱 Responsividade

- Layout totalmente adaptável
- Menu lateral colapsável no mobile
- Navegação por menu hambúrguer
- Ajustes automáticos para:
    - Mobile
    - Tablet
    - Desktop

---

## 🔐 Autenticação

- Sistema de login
- Botão "Sair" funcional com redirecionamento correto

---

## 📂 Estrutura Base do Projeto

```bash
src/
 ├── components/
 ├── views/
 ├── router/
 ├── services/
 ├── assets/
 └── App.vue
```

---

## 🚀 Como Executar o Projeto

### 1️⃣ Clonar o repositório

```bash
git clone https://github.com/seu-usuario/orcapro.git
```

### 2️⃣ Instalar dependências

```bash
npm install
```

### 3️⃣ Rodar o projeto

```bash
npm run dev
```

---

## 🔮 Roadmap Futuro

- Exportação para Excel
- Controle de permissões por usuário
- Filtros avançados na dashboard
- Relatórios mensais automáticos
- Notificações de agendamento
- Transformar em PWA

---

## 📄 Licença

MIT License

---

Desenvolvido com foco em performance, organização e escalabilidade.
