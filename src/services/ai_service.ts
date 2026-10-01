import { AppSettings, CalibrationParams } from '../types';

export const CALIBRATION_PROMPT_TEMPLATE = `Você é o motor de calibração do goBeyond. Sua função é aplicar a Teoria do Fluxo e o Modelo Comportamental de Fogg (B=MAP).
O usuário quer construir o hábito de: {objetivo_do_usuario}
O motivo profundo dele é: {motivo_do_usuario}

Ontem, a tarefa dele foi: "{tarefa_anterior}"
O resultado da execução foi: {status_de_conclusao}
A dificuldade relatada foi: {dificuldade_1_a_5} (1 = Muito fácil, 5 = Muito difícil/Exaustivo).

Regras de Calibração:
- Se a dificuldade foi 4 ou 5, a carga cognitiva está muito alta. REDUZA a tarefa para amanhã (ex: de ler 5 páginas, passe para 2). O objetivo é não quebrar o hábito.
- Se a dificuldade foi 1 ou 2 e foi concluída, a tarefa está fácil. AUMENTE LEVEMENTE para gerar progresso, mas sem exageros.
- Se a dificuldade foi 3, MANTENHA o mesmo nível.
- Se não foi concluída, REDUZA DRASTICAMENTE a tarefa para o nível irrisório (Mínimo Produto Viável do Hábito) para recuperar a inércia.
- Não dê explicações, conselhos ou mensagens motivacionais. 

Retorne APENAS a instrução clara e direta da tarefa para hoje.`;

export const INITIAL_TASK_PROMPT_TEMPLATE = `Você é o motor de calibração do goBeyond. Sua função é aplicar a Teoria do Fluxo e o Modelo Comportamental de Fogg (B=MAP).
O usuário quer construir o hábito de: {objetivo_do_usuario}
O motivo profundo dele é: {motivo_do_usuario}

Esta é a PRIMEIRA tarefa (Dia 1).
Crie a primeira micro-tarefa diária. Ela DEVE ser minúscula e irrisória (Mínimo Produto Viável do Hábito, durando de 2 a 5 minutos no máximo), para eliminar qualquer inércia ou atrito inicial e garantir 100% de probabilidade de execução.
- Não dê explicações, conselhos ou mensagens motivacionais.

Retorne APENAS a instrução clara e direta da tarefa para hoje.`;

/**
 * Fallback heurístico local (caso o usuário ainda não tenha configurado chave de API
 * ou esteja sem conexão de internet). Segue fielmente as regras do goBeyond.
 */
function localCalibrationFallback(params: CalibrationParams): string {
  const { tarefa_anterior, status_de_conclusao, dificuldade_1_a_5, objetivo_do_usuario } = params;

  if (status_de_conclusao === 'nao') {
    return `Passo irrisório: Dedique apenas 2 minutos para dar o primeiro passo em "${objetivo_do_usuario}" (preparar o ambiente ou ler apenas 1 frase).`;
  }

  if (dificuldade_1_a_5 >= 4) {
    return `Reduzir intensidade: Faça 50% do que foi feito ontem em "${tarefa_anterior}" com foco total e sem pressa.`;
  }

  if (dificuldade_1_a_5 <= 2 && status_de_conclusao === 'sim') {
    return `Progresso suave: Repita "${tarefa_anterior}" adicionando 5 minutos a mais ou 2 páginas/unidades extras.`;
  }

  return `Consolidação: Repita o mesmo nível de ontem ("${tarefa_anterior}") para sedimentar a rotina.`;
}

function localInitialTaskFallback(goal: string): string {
  return `Passo mínimo irrisório: Dedique exatamente 3 minutos hoje focado em "${goal}" (sem pressão, apenas inicie a ação).`;
}

export const aiService = {
  /**
   * Constrói o texto do prompt preenchendo as variáveis de calibração
   */
  buildCalibrationPrompt(params: CalibrationParams): string {
    return CALIBRATION_PROMPT_TEMPLATE
      .replace('{objetivo_do_usuario}', params.objetivo_do_usuario)
      .replace('{motivo_do_usuario}', params.motivo_do_usuario)
      .replace('{tarefa_anterior}', params.tarefa_anterior)
      .replace('{status_de_conclusao}', params.status_de_conclusao)
      .replace('{dificuldade_1_a_5}', String(params.dificuldade_1_a_5));
  },

  /**
   * Constrói o texto do prompt inicial para o Dia 1
   */
  buildInitialPrompt(goal: string, reason: string): string {
    return INITIAL_TASK_PROMPT_TEMPLATE
      .replace('{objetivo_do_usuario}', goal)
      .replace('{motivo_do_usuario}', reason);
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
          temperature: 0.3,
          maxOutputTokens: 150,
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
        temperature: 0.3,
        max_tokens: 150,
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
      if (settings.provider === 'gemini') {
        const model = settings.model || 'gemini-1.5-flash';
        return await this.callGemini(prompt, settings.apiKey, model);
      } else {
        const model = settings.model || 'gpt-4o-mini';
        return await this.callOpenAI(prompt, settings.apiKey, model);
      }
    } catch (error) {
      console.error('Falha na chamada da IA, utilizando fallback local:', error);
      return localInitialTaskFallback(goal);
    }
  },

  /**
   * Gera a próxima tarefa calibrada pelo feedback do usuário (Dia N)
   */
  async generateNextTask(params: CalibrationParams, settings: AppSettings): Promise<string> {
    if (!settings.apiKey || settings.apiKey.trim() === '') {
      console.warn('goBeyond: Nenhuma chave de API configurada. Usando motor de calibração local.');
      return localCalibrationFallback(params);
    }

    const prompt = this.buildCalibrationPrompt(params);

    try {
      if (settings.provider === 'gemini') {
        const model = settings.model || 'gemini-1.5-flash';
        return await this.callGemini(prompt, settings.apiKey, model);
      } else {
        const model = settings.model || 'gpt-4o-mini';
        return await this.callOpenAI(prompt, settings.apiKey, model);
      }
    } catch (error) {
      console.error('Falha na chamada da IA, utilizando fallback local:', error);
      return localCalibrationFallback(params);
    }
  },
};
