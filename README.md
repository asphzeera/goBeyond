# goBeyond 🚀

> **Controle em malha fechada (Closed-Loop) para hábitos e mudança de identidade.**  
> Aplicação do Modelo Comportamental de Fogg ($B=MAP$) e da Teoria do Fluxo através de calibração diária por IA.

---

## 🛠️ Ambiente de Desenvolvimento (Nix / NixOS)

O projeto está totalmente configurado para ambientes com **Nix Flakes**:

1. **Entrar no DevShell do Nix:**
   ```bash
   nix develop
   ```
   *Isso disponibiliza automaticamente o Node.js v22 e ferramentas necessárias.*

2. **Compilar o APK Localmente (100% Offline no NixOS):**
   ```bash
   build-apk-debug    # Gera APK Debug (rápido, assinado com chave de teste)
   # ou
   build-apk          # Gera APK Release (otimizado)
   ```
   *O APK será gerado em `android/app/build/outputs/apk/debug/app-debug.apk` ou `release/app-release.apk`.*

3. **Iniciar o servidor Expo:**
   ```bash
   npm start
   ```

4. **Opções de execução:**
   - **No Celular (Recomendado):** Abra o aplicativo **Expo Go** (Android ou iOS) e aponte a câmera para o QR Code gerado no terminal.
   - **No Navegador:** Pressione `w` no terminal ou execute `npm run web`.

---

## 🧠 Arquitetura do MVP

### 1. Telas Principais
- **Tela 1: Onboarding do Objetivo** (`src/screens/OnboardingScreen.tsx`):
  - *"O que você quer alcançar?"*
  - *"Por que isso é importante para quem você quer se tornar?"*
  - Gera a micro-tarefa irrisória do **Dia 1** (2 a 5 minutos) para eliminar inércia.
- **Tela 2: Dashboard da Tarefa** (`src/screens/DashboardScreen.tsx`):
  - Exibe a tarefa do dia de forma limpa, direta e sem distrações.
  - Acesso ao botão *"Concluir & Calibrar (O Quebra Nozes)"*.
  - Histórico dos ciclos anteriores.
- **Tela 3: Feedback "O Quebra Nozes"** (`src/screens/FeedbackScreen.tsx`):
  - *"Você concluiu?"* (Sim / Parcial / Não)
  - *"Qual foi a dificuldade de executar?"* (Escala de 1 a 5)
  - Dispara a calibração com a IA para formular a tarefa do dia seguinte.
- **Configurações & Chaves de IA** (`src/screens/SettingsModal.tsx`):
  - Permite alternar entre **Google Gemini** e **OpenAI**.
  - Campo para inserir a chave de API (salva com persistência local).
  - Possibilidade de reiniciar o progresso para testar novos hábitos.

---

## 🤖 Motor de Calibração da IA (`src/services/ai_service.ts`)

O serviço injeta as métricas diárias no prompt de calibração:
- Dificuldade 4 ou 5: Reduz carga cognitiva.
- Dificuldade 1 ou 2 (concluída): Incremento suave.
- Dificuldade 3: Mantém o patamar.
- Não concluída: Redução drástica para nível irrisório.

*Caso nenhuma chave de API esteja configurada no momento, o app ativa automaticamente o motor de calibração heurística local (modo offline), garantindo funcionamento imediato.*

---

## 📁 Estrutura de Pastas

```text
goBeyond/
├── flake.nix              # Definição do ambiente Nix Flake
├── App.tsx                # Entrada principal e roteamento
├── app.json               # Configuração do Expo (Dark theme)
├── package.json           # Dependências React Native & Expo
├── tsconfig.json          # Configuração TypeScript estrita
└── src/
    ├── components/        # Componentes minimalistas reutilizáveis
    │   ├── Button.tsx
    │   ├── Card.tsx
    │   ├── Header.tsx
    │   └── RatingSelector.tsx
    ├── config/            # Chaves de armazenamento e defaults
    │   └── env.ts
    ├── context/           # Gerenciamento de estado (AppContext)
    │   └── AppContext.tsx
    ├── screens/           # Telas do fluxo
    │   ├── DashboardScreen.tsx
    │   ├── FeedbackScreen.tsx
    │   ├── OnboardingScreen.tsx
    │   └── SettingsModal.tsx
    ├── services/          # Serviços de persistência e IA
    │   ├── ai_service.ts
    │   └── storage_service.ts
    └── theme/             # Paleta de cores minimalista (OLED/Dark)
        └── colors.ts
```
