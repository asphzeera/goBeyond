# goBeyond

> **Launcher minimalista de produtividade e organização pessoal (100% local e offline).**  
> Estética de **Papel Pólen de Alta Gramatura** com fundo bege suave (`#F5EFEB`) e tipografia sans-serif em tom chumbo (`#242629`).

---

## 🛠️ Ambiente de Desenvolvimento (Nix / NixOS)

O projeto utiliza **Nix Flakes** com ambiente FHS configurado para compilação local de APK:

1. **Entrar no DevShell do Nix:**
   ```bash
   nix develop
   ```

2. **Compilar o APK Localmente (Autônomo / Release):**
   ```bash
   build-apk
   ```
   *O APK será gerado em `android/app/build/outputs/apk/release/app-release.apk`.*

3. **Iniciar o servidor Expo (desenvolvimento rápido):**
   ```bash
   npm start
   ```

---

## 📱 Estrutura do Launcher

### Página Inicial (Home)
Registrada no Android com `android.intent.category.HOME` e `DEFAULT` para funcionar como Launcher do dispositivo:
- **Parte Superior:** Calendário interativo mensal com destaque para hoje e indicadores de dias com atividade.
- **Lado Esquerdo (Superior):** Notas do dia — acesso rápido e criação de notas em editor completo.
- **Lado Esquerdo (Inferior):** Lembretes do dia com horário opcional e marcação.
- **Lado Direito:** To-Do List do dia de hoje com conclusão e adição rápida.
- **Rodapé:** Botão **Áreas** que leva ao hub de módulos.

### Página de Áreas (Expansível)
- **Planner:** Agenda semanal com blocos de Manhã, Tarde e Noite.
- **Rotina / Hábitos:** Rastreador de hábitos diários com histórico de 7 dias e cálculo de sequência.
- **Metas:** Objetivos com categoria, prazo, barra de progresso e etapas/marcos.
- **Cursos / Leitura:** Controle de livros (páginas) e cursos (aulas) com avanço rápido.
- **Finanças:** Controle de saldo, entradas e saídas por categoria.
- **Projetos:** Gestão de projetos com status (`Ideia`, `Ativo`, `Pausado`, `Concluído`) e checklist por projeto.
- **+ Nova Área (Expansão):** Crie áreas personalizadas com símbolo próprio, checklist e caderno de anotações.
