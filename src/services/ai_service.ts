import { AppSettings, CalibrationParams } from '../types';

export const CALIBRATION_PROMPT_TEMPLATE = `Você é o motor pedagógico e de calibração comportamental do goBeyond.
Sua função é guiar o usuário em sua jornada de autodidatismo e transformação de identidade, aplicando a Teoria do Fluxo e o Modelo Comportamental de Fogg (B=MAP).

IMPORTANTE: Você NÃO deve seguir uma lista pré-definida de passos e nem apenas repetir uma rotina engessada. Você deve AVALIAR e JULGAR ativamente o estado de aprendizado do estudante com base no feedback real e CRIAR do zero o próximo passo concreto, específico e pedagógico.

Contexto do Estudante:
- O que ele quer construir/aprender: {objetivo_do_usuario}
- Motivo profundo (identidade): {motivo_do_usuario}

Último Registro:
- Tarefa executada ontem: "{tarefa_anterior}"
- Resultado da execução: {status_de_conclusao}
- Dificuldade relatada: {dificuldade_1_a_5} (1 = Muito fácil, 5 = Muito difícil/Exaustivo).

Critérios para Julgar e Criar o Próximo Passo:
- Se a dificuldade foi 4 ou 5: A carga cognitiva está muito alta ou houve atrito severo. Crie uma nova tarefa reduzida ou um pré-requisito elementar. O objetivo primordial é NUNCA quebrar a consistência.
- Se a dificuldade foi 1 ou 2 e foi concluída: O estudante dominou o passo anterior. Proponha o próximo salto lógico e inédito na trajetória de domínio desse objetivo, aumentando o nível de profundidade de forma estimulante.
- Se a dificuldade foi 3: Zona de fluxo equilibrada. Crie uma tarefa de consolidação e prática no mesmo patamar.
- Se NÃO foi concluída: Reduza drasticamente para uma micro-ação irrisória (Mínimo Produto Viável do Hábito, durando cerca de 2 minutos) para eliminar inércia e recuperar o ritmo.
- Seja direto, prático e acionável. Não dê introduções, justificativas ou frases motivacionais.

Retorne APENAS a instrução clara e direta da nova tarefa para hoje.`;

export const INITIAL_TASK_PROMPT_TEMPLATE = `Você é o motor pedagógico e de calibração comportamental do goBeyond.
Sua função é desenhar o ponto de partida na jornada de autodidatismo do estudante, aplicando o Modelo Comportamental de Fogg (B=MAP) e mudança de identidade.

Contexto do Estudante:
- O que ele quer construir/aprender: {objetivo_do_usuario}
- Motivo profundo (identidade de quem quer se tornar): {motivo_do_usuario}

Sua Missão:
Julgue o objetivo e a identidade desejada e CRIE a primeiríssima tarefa diária (Dia 1).
A tarefa DEVE ser uma micro-ação minúscula e irrisória (Mínimo Produto Viável do Hábito, durando de 2 a 5 minutos no máximo), para eliminar qualquer inércia ou atrito inicial e garantir 100% de probabilidade de execução.
- Não dê explicações, introduções ou mensagens motivacionais.

Retorne APENAS a instrução clara e direta da tarefa para hoje.`;

/**
 * Fallback heurístico local (caso o usuário esteja offline ou sem chave).
 */
function localCalibrationFallback(params: CalibrationParams): string {
  const { tarefa_anterior, status_de_conclusao, dificuldade_1_a_5, objetivo_do_usuario } = params;

  if (status_de_conclusao === 'nao') {
    return `Micro-passo irrisório: Dedique exatamente 2 minutos organizando o material inicial de "${objetivo_do_usuario}" para quebrar a inércia.`;
  }

  if (dificuldade_1_a_5 >= 4) {
    return `Passo simplificado: Reduza a complexidade do que foi feito ontem em "${tarefa_anterior}" pela metade, focando apenas no conceito mais simples.`;
  }

  if (dificuldade_1_a_5 <= 2 && status_de_conclusao === 'sim') {
    return `Próximo avanço: Aprofunde o aprendizado de ontem criando um exemplo prático ou dedicando 5 minutos a mais em "${objetivo_do_usuario}".`;
  }

  return `Consolidação: Pratique uma variação diferente do exercício de ontem ("${tarefa_anterior}") para sedimentar o conhecimento.`;
}

function localInitialTaskFallback(goal: string): string {
  return `Passo mínimo de partida: Dedique 3 minutos hoje apenas preparando o primeiro recurso de "${goal}" (sem pressão, apenas comece).`;
}

export const aiService = {
  buildCalibrationPrompt(params: CalibrationParams): string {
    return CALIBRATION_PROMPT_TEMPLATE
      .replace('{objetivo_do_usuario}', params.objetivo_do_usuario)
      .replace('{motivo_do_usuario}', params.motivo_do_usuario)
      .replace('{tarefa_anterior}', params.tarefa_anterior)
      .replace('{status_de_conclusao}', params.status_de_conclusao)
      .replace('{dificuldade_1_a_5}', String(params.dificuldade_1_a_5));
  },

  buildInitialPrompt(goal: string, reason: string): string {
    return INITIAL_TASK_PROMPT_TEMPLATE
      .replace('{objetivo_do_usuario}', goal)
      .replace('{motivo_do_usuario}', reason);
  },

  /**
   * Executa a chamada REST para a API do DeepSeek
   */
  async callDeepSeek(promptText: string, apiKey: string, model: string = 'deepseek-chat'): Promise<string> {
    const url = 'https://api.deepseek.com/chat/completions';

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'Você é o motor pedagógico do goBeyond. Retorne APENAS a instrução clara e direta da tarefa para hoje, sem introduções.',
          },
          {
            role: 'user',
            content: promptText,
          },
        ],
        temperature: 0.4,
        max_tokens: 220,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Erro na API do DeepSeek (${response.status}): ${err}`);
    }

    const data = await response.json();
    const message = data?.choices?.[0]?.message?.content;
    if (!message) {
      throw new Error('Resposta vazia da API do DeepSeek.');
    }

    return message.trim().replace(/^["']|["']$/g, '');
  },

  /**
   * Executa a chamada REST para o Google Gemini
   */
  async callGemini(promptText: string, apiKey: string, model: string = 'gemini-1.5-flash'): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: promptText }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 220,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Erro na API do Gemini (${response.status}): ${err}`);
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) {
      throw new Error('Resposta vazia da API do Gemini.');
    }

    return candidateText.trim().replace(/^["']|["']$/g, '');
  },

  /**
   * Executa a chamada REST para a OpenAI
   */
  async callOpenAI(promptText: string, apiKey: string, model: string = 'gpt-4o-mini'): Promise<string> {
    const url = 'https://api.openai.com/v1/chat/completions';

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'system',
            content: 'Você é o motor de calibração do goBeyond. Retorne APENAS a instrução clara e direta da tarefa para hoje.',
          },
          {
            role: 'user',
            content: promptText,
          },
        ],
        temperature: 0.4,
        max_tokens: 220,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Erro na API da OpenAI (${response.status}): ${err}`);
    }

    const data = await response.json();
    const message = data?.choices?.[0]?.message?.content;
    if (!message) {
      throw new Error('Resposta vazia da API da OpenAI.');
    }

    return message.trim().replace(/^["']|["']$/g, '');
  },

  /**
   * Gera a primeira tarefa (Dia 1)
   */
  async generateInitialTask(goal: string, reason: string, settings: AppSettings): Promise<string> {
    if (!settings.apiKey || settings.apiKey.trim() === '') {
      console.warn('goBeyond: Nenhuma chave de API configurada. Usando motor de calibração local.');
      return localInitialTaskFallback(goal);
    }

    const prompt = this.buildInitialPrompt(goal, reason);

    try {
      if (settings.provider === 'deepseek') {
        return await this.callDeepSeek(prompt, settings.apiKey, settings.model || 'deepseek-chat');
      } else if (settings.provider === 'gemini') {
        return await this.callGemini(prompt, settings.apiKey, settings.model || 'gemini-1.5-flash');
      } else {
        return await this.callOpenAI(prompt, settings.apiKey, settings.model || 'gpt-4o-mini');
      }
    } catch (error) {
      console.error('Falha na chamada da IA, utilizando fallback local:', error);
      return localInitialTaskFallback(goal);
    }
  },

  /**
   * Julga a evolução e cria o próximo passo autêntico (Dia N)
   */
  async generateNextTask(params: CalibrationParams, settings: AppSettings): Promise<string> {
    if (!settings.apiKey || settings.apiKey.trim() === '') {
      console.warn('goBeyond: Nenhuma chave de API configurada. Usando motor de calibração local.');
      return localCalibrationFallback(params);
    }

    const prompt = this.buildCalibrationPrompt(params);

    try {
      if (settings.provider === 'deepseek') {
        return await this.callDeepSeek(prompt, settings.apiKey, settings.model || 'deepseek-chat');
      } else if (settings.provider === 'gemini') {
        return await this.callGemini(prompt, settings.apiKey, settings.model || 'gemini-1.5-flash');
      } else {
        return await this.callOpenAI(prompt, settings.apiKey, settings.model || 'gpt-4o-mini');
      }
    } catch (error) {
      console.error('Falha na chamada da IA, utilizando fallback local:', error);
      return localCalibrationFallback(params);
    }
  },
};
