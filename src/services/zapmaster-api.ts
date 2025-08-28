// ZapMaster API Service - Sistema Master Classic
// Integração completa com API oficial de mensagens WhatsApp

export interface MessageData {
  number: string;
  body: string;
  userId?: string;
  queueId?: string;
  sendSignature: boolean;
  closeTicket: boolean;
}

export interface MediaMessageData extends MessageData {
  medias: File[];
}

export interface ApiResponse {
  success: boolean;
  data?: any;
  error?: string;
  statusCode?: number;
  messageId?: string;
  timestamp?: string;
}

export interface MessageLog {
  id: string;
  timestamp: Date;
  type: 'text' | 'media';
  number: string;
  userId?: string;
  queueId?: string;
  body?: string;
  sendSignature: boolean;
  closeTicket: boolean;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  attempts: number;
  responseTime?: number;
  errorMessage?: string;
  response?: any;
  sentBy?: string;
  queueName?: string;
  userName?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  body: string;
  variables: string[];
  category: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface BulkMessage {
  id: string;
  number: string;
  body: string;
  userId?: string;
  queueId?: string;
  sendSignature: boolean;
  closeTicket: boolean;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  attempts: number;
  errorMessage?: string;
  sentAt?: Date;
  deliveredAt?: Date;
}

export interface BulkJob {
  id: string;
  name: string;
  totalMessages: number;
  sentMessages: number;
  deliveredMessages: number;
  failedMessages: number;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  startedAt: Date;
  completedAt?: Date;
  createdBy: string;
  template?: string;
  options: {
    sendSignature: boolean;
    closeTicket: boolean;
    retryAttempts: number;
    delayBetweenMessages: number;
  };
}

export interface DashboardStats {
  today: {
    sent: number;
    delivered: number;
    failed: number;
    successRate: number;
  };
  week: {
    sent: number;
    delivered: number;
    failed: number;
    successRate: number;
  };
  month: {
    sent: number;
    delivered: number;
    failed: number;
    successRate: number;
  };
  overall: {
    totalSent: number;
    totalDelivered: number;
    totalFailed: number;
    avgResponseTime: number;
    avgDeliveryTime: number;
  };
}

export interface QueueStats {
  queueId: string;
  queueName: string;
  sent: number;
  delivered: number;
  failed: number;
  successRate: number;
  avgResponseTime: number;
}

export interface UserStats {
  userId: string;
  userName: string;
  sent: number;
  delivered: number;
  failed: number;
  successRate: number;
  avgResponseTime: number;
}

export interface DailyStats {
  date: string;
  sent: number;
  delivered: number;
  failed: number;
  successRate: number;
}

class ZapMasterApiService {
  private baseUrl = 'https://api.atendimento.masterclassic.com.br';
  private token: string | null = null;
  private isMockMode = false;

  constructor() {
    this.loadToken();
    
    // Em desenvolvimento, usar mock para evitar CORS
    if (import.meta.env.DEV) {
      this.isMockMode = true;
    }
  }

  private loadToken() {
    this.token = localStorage.getItem('zapmaster_token');
  }

  private getHeaders(contentType: 'json' | 'form' = 'json') {
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.token}`,
    };

    if (contentType === 'json') {
      headers['Content-Type'] = 'application/json';
    }

    return headers;
  }

  private async makeRequest<T>(
    endpoint: string, 
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any,
    contentType: 'json' | 'form' = 'json'
  ): Promise<ApiResponse> {
    if (this.isMockMode) {
      return this.mockRequest(endpoint, method, data, contentType);
    }

    try {
      const startTime = Date.now();
      
      let response: Response;
      const url = `${this.baseUrl}${endpoint}`;

      if (method === 'GET') {
        response = await fetch(url, {
          method,
          headers: this.getHeaders(),
        });
      } else {
        let body: string | FormData;
        
        if (contentType === 'json') {
          body = JSON.stringify(data);
        } else {
          const formData = new FormData();
          Object.keys(data).forEach(key => {
            if (key === 'medias' && data[key]) {
              Array.from(data[key]).forEach((file: File) => {
                formData.append('medias', file);
              });
            } else {
              formData.append(key, data[key]);
            }
          });
          body = formData;
        }

        response = await fetch(url, {
          method,
          headers: this.getHeaders(contentType),
          body,
        });
      }

      const responseTime = Date.now() - startTime;
      const responseData = await response.json().catch(() => null);

      if (response.ok) {
        return {
          success: true,
          data: responseData,
          statusCode: response.status,
          messageId: responseData?.messageId,
          timestamp: responseData?.timestamp,
        };
      } else {
        return {
          success: false,
          error: responseData?.message || `${response.status} ${response.statusText}`,
          statusCode: response.status,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro de conexão',
        statusCode: 0,
      };
    }
  }

  private async mockRequest<T>(
    endpoint: string,
    method: string,
    data?: any,
    contentType?: string
  ): Promise<ApiResponse> {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 800));

    // Validações básicas
    if (method === 'POST' && data) {
      if (!data.number || !data.body) {
        return {
          success: false,
          error: 'Número e mensagem são obrigatórios',
          statusCode: 400,
        };
      }

      // Validar formato do número brasileiro
      if (!/^55\d{10,11}$/.test(data.number)) {
        return {
          success: false,
          error: 'Número inválido. Use formato: 55 + DDD + número (ex: 558599999999)',
          statusCode: 400,
        };
      }
    }

    // Simular sucesso (95% das vezes)
    const isSuccess = Math.random() < 0.95;

    if (isSuccess) {
      return {
        success: true,
        data: {
          messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          status: 'sent',
          timestamp: new Date().toISOString(),
          number: data?.number,
          type: contentType === 'form' ? 'media' : 'text',
        },
        statusCode: 200,
        messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
      };
    } else {
      return {
        success: false,
        error: 'Erro simulado: Falha na entrega da mensagem',
        statusCode: 500,
      };
    }
  }

  // Métodos principais da API
  async sendTextMessage(data: MessageData): Promise<ApiResponse> {
    return this.makeRequest('/api/messages/send', 'POST', data, 'json');
  }

  async sendMediaMessage(data: MediaMessageData): Promise<ApiResponse> {
    return this.makeRequest('/api/messages/send', 'POST', data, 'form');
  }

  async validateToken(token: string): Promise<ApiResponse> {
    // Testar token com uma requisição de health check
    const testData = {
      number: '5500000000000',
      body: 'Teste de validação - ZapMaster',
      userId: '',
      queueId: '',
      sendSignature: false,
      closeTicket: false,
    };

    return this.makeRequest('/api/messages/send', 'POST', testData, 'json');
  }

  // Dashboard e Estatísticas
  async getDashboardStats(): Promise<DashboardStats> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        today: {
          sent: 45,
          delivered: 42,
          failed: 3,
          successRate: 93.3,
        },
        week: {
          sent: 312,
          delivered: 298,
          failed: 14,
          successRate: 95.5,
        },
        month: {
          sent: 1247,
          delivered: 1189,
          failed: 58,
          successRate: 95.3,
        },
        overall: {
          totalSent: 1247,
          totalDelivered: 1189,
          totalFailed: 58,
          avgResponseTime: 850,
          avgDeliveryTime: 1200,
        },
      };
    }

    const response = await this.makeRequest('/api/dashboard/stats');
    return response.data;
  }

  async getDailyStats(days: number = 30): Promise<DailyStats[]> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const stats: DailyStats[] = [];
      const today = new Date();
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        const sent = Math.floor(Math.random() * 50) + 10;
        const delivered = Math.floor(sent * 0.95);
        const failed = sent - delivered;
        
        stats.push({
          date: date.toISOString().split('T')[0],
          sent,
          delivered,
          failed,
          successRate: Math.round((delivered / sent) * 100),
        });
      }
      
      return stats;
    }

    const response = await this.makeRequest(`/api/dashboard/daily-stats?days=${days}`);
    return response.data;
  }

  async getQueueStats(): Promise<QueueStats[]> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return [
        {
          queueId: 'queue_1',
          queueName: 'Suporte Técnico',
          sent: 456,
          delivered: 432,
          failed: 24,
          successRate: 94.7,
          avgResponseTime: 780,
        },
        {
          queueId: 'queue_2',
          queueName: 'Vendas',
          sent: 234,
          delivered: 225,
          failed: 9,
          successRate: 96.2,
          avgResponseTime: 650,
        },
        {
          queueId: 'queue_3',
          queueName: 'Financeiro',
          sent: 189,
          delivered: 178,
          failed: 11,
          successRate: 94.2,
          avgResponseTime: 920,
        },
      ];
    }

    const response = await this.makeRequest('/api/dashboard/queue-stats');
    return response.data;
  }

  async getUserStats(): Promise<UserStats[]> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return [
        {
          userId: 'user_1',
          userName: 'João Silva',
          sent: 156,
          delivered: 148,
          failed: 8,
          successRate: 94.9,
          avgResponseTime: 720,
        },
        {
          userId: 'user_2',
          userName: 'Maria Santos',
          sent: 134,
          delivered: 129,
          failed: 5,
          successRate: 96.3,
          avgResponseTime: 680,
        },
        {
          userId: 'user_3',
          userName: 'Pedro Costa',
          sent: 98,
          delivered: 92,
          failed: 6,
          successRate: 93.9,
          avgResponseTime: 890,
        },
      ];
    }

    const response = await this.makeRequest('/api/dashboard/user-stats');
    return response.data;
  }

  // Gestão de Templates
  async getTemplates(): Promise<MessageTemplate[]> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return [
        {
          id: 'template_1',
          name: 'Boas-vindas',
          body: 'Olá {{nome}}! Bem-vindo à Master Classic. Como posso ajudá-lo hoje?',
          variables: ['nome'],
          category: 'Boas-vindas',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
          createdBy: 'admin',
        },
        {
          id: 'template_2',
          name: 'Acompanhamento',
          body: 'Olá {{nome}}! Seu protocolo {{protocolo}} está sendo analisado. Em breve entraremos em contato.',
          variables: ['nome', 'protocolo'],
          category: 'Acompanhamento',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
          createdBy: 'admin',
        },
        {
          id: 'template_3',
          name: 'Lembrete',
          body: 'Olá {{nome}}! Lembrete: sua consulta está marcada para {{data}} às {{hora}}. Confirma presença?',
          variables: ['nome', 'data', 'hora'],
          category: 'Lembrete',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
          createdBy: 'admin',
        },
      ];
    }

    const response = await this.makeRequest('/api/templates');
    return response.data;
  }

  async createTemplate(template: Omit<MessageTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse> {
    return this.makeRequest('/api/templates', 'POST', template);
  }

  async updateTemplate(id: string, template: Partial<MessageTemplate>): Promise<ApiResponse> {
    return this.makeRequest(`/api/templates/${id}`, 'PUT', template);
  }

  async deleteTemplate(id: string): Promise<ApiResponse> {
    return this.makeRequest(`/api/templates/${id}`, 'DELETE');
  }

  // Envio em Lote
  async createBulkJob(name: string, messages: MessageData[], options: any): Promise<ApiResponse> {
    const jobData = {
      name,
      messages,
      options,
    };

    return this.makeRequest('/api/bulk-jobs', 'POST', jobData);
  }

  async getBulkJobs(): Promise<BulkJob[]> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return [
        {
          id: 'job_1',
          name: 'Campanha Janeiro 2024',
          totalMessages: 150,
          sentMessages: 150,
          deliveredMessages: 142,
          failedMessages: 8,
          status: 'completed',
          progress: 100,
          startedAt: new Date('2024-01-15T10:00:00'),
          completedAt: new Date('2024-01-15T10:15:00'),
          createdBy: 'admin',
          template: 'Boas-vindas',
          options: {
            sendSignature: true,
            closeTicket: false,
            retryAttempts: 3,
            delayBetweenMessages: 1000,
          },
        },
        {
          id: 'job_2',
          name: 'Lembretes Semanais',
          totalMessages: 75,
          sentMessages: 45,
          deliveredMessages: 42,
          failedMessages: 3,
          status: 'running',
          progress: 60,
          startedAt: new Date('2024-01-20T14:00:00'),
          createdBy: 'gestor',
          template: 'Lembrete',
          options: {
            sendSignature: true,
            closeTicket: true,
            retryAttempts: 3,
            delayBetweenMessages: 2000,
          },
        },
      ];
    }

    const response = await this.makeRequest('/api/bulk-jobs');
    return response.data;
  }

  async getBulkJobDetails(jobId: string): Promise<BulkJob & { messages: BulkMessage[] }> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const messages: BulkMessage[] = [];
      for (let i = 0; i < 25; i++) {
        messages.push({
          id: `msg_${i}`,
          number: `55859${String(i).padStart(6, '0')}`,
          body: 'Mensagem de teste para campanha',
          userId: 'user_1',
          queueId: 'queue_1',
          sendSignature: true,
          closeTicket: false,
          status: Math.random() > 0.1 ? 'delivered' : 'failed',
          attempts: 1,
          sentAt: new Date(Date.now() - Math.random() * 86400000),
          deliveredAt: Math.random() > 0.1 ? new Date(Date.now() - Math.random() * 86400000) : undefined,
        });
      }
      
      return {
        id: jobId,
        name: 'Campanha Teste',
        totalMessages: 25,
        sentMessages: 25,
        deliveredMessages: 23,
        failedMessages: 2,
        status: 'completed',
        progress: 100,
        startedAt: new Date('2024-01-20T10:00:00'),
        completedAt: new Date('2024-01-20T10:05:00'),
        createdBy: 'admin',
        template: 'Boas-vindas',
        options: {
          sendSignature: true,
          closeTicket: false,
          retryAttempts: 3,
          delayBetweenMessages: 1000,
        },
        messages,
      };
    }

    const response = await this.makeRequest(`/api/bulk-jobs/${jobId}`);
    return response.data;
  }

  // Histórico de Mensagens
  async getMessageHistory(filters: {
    startDate?: string;
    endDate?: string;
    number?: string;
    queueId?: string;
    userId?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ messages: MessageLog[]; total: number; page: number; totalPages: number }> {
    if (this.isMockMode) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const messages: MessageLog[] = [];
      for (let i = 0; i < 50; i++) {
        messages.push({
          id: `log_${i}`,
          timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          type: Math.random() > 0.8 ? 'media' : 'text',
          number: `55859${String(i).padStart(6, '0')}`,
          userId: `user_${Math.floor(Math.random() * 3) + 1}`,
          queueId: `queue_${Math.floor(Math.random() * 3) + 1}`,
          body: 'Mensagem de teste para verificação do sistema',
          sendSignature: Math.random() > 0.5,
          closeTicket: Math.random() > 0.7,
          status: Math.random() > 0.1 ? 'delivered' : 'failed',
          attempts: Math.floor(Math.random() * 3) + 1,
          responseTime: Math.floor(Math.random() * 2000) + 200,
          errorMessage: Math.random() > 0.1 ? undefined : 'Erro simulado de entrega',
          response: { messageId: `msg_${Date.now()}_${i}` },
          sentBy: `user_${Math.floor(Math.random() * 3) + 1}`,
          queueName: `Queue ${Math.floor(Math.random() * 3) + 1}`,
          userName: `User ${Math.floor(Math.random() * 3) + 1}`,
        });
      }
      
      // Aplicar filtros básicos
      let filteredMessages = messages;
      if (filters.status) {
        filteredMessages = filteredMessages.filter(m => m.status === filters.status);
      }
      if (filters.number) {
        filteredMessages = filteredMessages.filter(m => m.number.includes(filters.number!));
      }
      
      const total = filteredMessages.length;
      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const totalPages = Math.ceil(total / limit);
      
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedMessages = filteredMessages.slice(startIndex, endIndex);
      
      return {
        messages: paginatedMessages,
        total,
        page,
        totalPages,
      };
    }

    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    const response = await this.makeRequest(`/api/messages/history?${queryParams.toString()}`);
    return response.data;
  }

  // Relatórios
  async generateReport(filters: {
    startDate: string;
    endDate: string;
    queueId?: string;
    userId?: string;
    format: 'csv' | 'xlsx';
  }): Promise<ApiResponse> {
    return this.makeRequest('/api/reports/generate', 'POST', filters);
  }

  // Utilitários
  setToken(token: string) {
    this.token = token;
    localStorage.setItem('zapmaster_token', token);
  }

  getToken(): string | null {
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('zapmaster_token');
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  setMockMode(enabled: boolean) {
    this.isMockMode = enabled;
  }

  getMockMode(): boolean {
    return this.isMockMode;
  }

  // Gerar cURL para teste
  generateCurl(data: MessageData, token: string): string {
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    return `curl -X POST "${this.baseUrl}/api/messages/send" \\
  -H "Authorization: Bearer ${token}" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(data, null, 2)}'`;
  }

  // Mascarar número para exibição
  maskPhoneNumber(number: string): string {
    if (number.length < 13) return number;
    
    const countryCode = number.substring(0, 2);
    const ddd = number.substring(2, 4);
    const prefix = number.substring(4, 9);
    const suffix = number.substring(9);
    
    return `${countryCode}${ddd}${prefix}****${suffix}`;
  }
}

export const zapMasterApi = new ZapMasterApiService();
