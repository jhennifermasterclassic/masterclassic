interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class OpenAIService {
  private apiKey: string = '';
  private baseURL: string = 'https://api.openai.com/v1';
  private model: string = 'gpt-4o-mini';

  constructor() {
    // Carregar chave da API do localStorage ou usar a chave padrão
    this.loadApiKey();
    
    // Se não houver chave salva, usar a chave fornecida
    if (!this.apiKey) {
      this.apiKey = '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';
      localStorage.setItem('openai_api_key', this.apiKey);
    }
  }

  private loadApiKey(): void {
    const savedKey = localStorage.getItem('openai_api_key');
    if (savedKey) {
      this.apiKey = savedKey;
    }
  }

  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
    localStorage.setItem('openai_api_key', apiKey);
  }

  getApiKey(): string {
    return this.apiKey;
  }

  clearApiKey(): void {
    this.apiKey = '';
    localStorage.removeItem('openai_api_key');
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async sendMessage(
    messages: OpenAIMessage[],
    systemPrompt?: string
  ): Promise<{ success: boolean; content?: string; error?: string }> {
    if (!this.apiKey) {
      return {
        success: false,
        error: 'API key não configurada'
      };
    }

    try {
      const requestMessages: OpenAIMessage[] = [];
      
      // Adicionar prompt do sistema se fornecido
      if (systemPrompt) {
        requestMessages.push({
          role: 'system',
          content: systemPrompt
        });
      }

      // Adicionar mensagens da conversa
      requestMessages.push(...messages);

      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages: requestMessages,
          max_tokens: 1000,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `HTTP ${response.status}`);
      }

      const data: OpenAIResponse = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('Resposta vazia da API');
      }

      return {
        success: true,
        content
      };

    } catch (error) {
      console.error('Erro na API do OpenAI:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      };
    }
  }

  // Método para simular resposta em modo de desenvolvimento
  async sendMessageMock(
    messages: OpenAIMessage[],
    systemPrompt?: string
  ): Promise<{ success: boolean; content?: string; error?: string }> {
    // Simular delay da API
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    const lastMessage = messages[messages.length - 1];
    const userInput = lastMessage.content.toLowerCase();

    // Respostas simuladas baseadas no contexto
    let response = 'Entendi sua solicitação. Como posso ajudá-lo?';

    if (userInput.includes('repasses') || userInput.includes('pagamentos')) {
      response = 'Analisando repasses pendentes... Encontrei 3 repasses aguardando aprovação. Gostaria que eu detalhe cada um deles?';
    } else if (userInput.includes('tickets') || userInput.includes('chamados')) {
      response = 'Verificando tickets da semana... Temos 12 tickets abertos, 8 em andamento e 5 resolvidos. Precisa de um resumo detalhado?';
    } else if (userInput.includes('integrações') || userInput.includes('status')) {
      response = 'Status das integrações: ZapMaster ✅ Conectado, Sistema de Pagamentos ✅ Ativo, API Externa ⚠️ Latência elevada. Quer que eu investigue algum problema específico?';
    } else if (userInput.includes('ajuda') || userInput.includes('help')) {
      response = 'Posso ajudá-lo com: análise de dados, resumos de relatórios, status de integrações, sugestões de otimização e muito mais. O que você gostaria de saber?';
    }

    return {
      success: true,
      content: response
    };
  }

  // Método principal que decide se usa API real ou mock
  async chat(
    messages: OpenAIMessage[],
    systemPrompt?: string
  ): Promise<{ success: boolean; content?: string; error?: string }> {
    // Se temos uma API key válida, usar a API real
    if (this.apiKey && this.apiKey.startsWith('sk-')) {
      return this.sendMessage(messages, systemPrompt);
    }

    // Caso contrário, usar mock
    return this.sendMessageMock(messages, systemPrompt);
  }
}

export const openaiService = new OpenAIService();
export type { OpenAIMessage };
