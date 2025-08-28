interface Lead {
  id: string;
  // Campos principais do webhook
  source_name?: string;
  status_name?: string;
  lead_value?: number;
  is_public?: string;
  client_id?: string;
  from_ma_form_id?: string;
  ma_point?: string;
  ma_unsubscribed?: string;
  statusorder?: string | null;
  color?: string | null;
  isdefault?: string | null;
  customfields?: any[];
  // Campos opcionais que podem existir
  email?: string;
  phone?: string;
  company?: string;
  created_at?: string;
  updated_at?: string;
}

interface CRMStats {
  totalLeads: number;
  leadsAtivos: number;
  clientes: number;
  taxaConversao: number;
  metaMensal: number;
  leadsNovos: number;
  leadsEmAndamento: number;
  leadsConvertidos: number;
}

interface CRMResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

class CRMService {
  public baseURL: string = 'https://flux.masterclassic.app/webhook-test/get-crm-gestao';
  private isMockMode: boolean = false;
  private cachedLeads: any[] = []; // Cache dos leads
  private lastFetchTime: number = 0; // Timestamp da última busca
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos de cache
  
  // Singleton pattern
  private static instance: CRMService;
  
  private constructor() {
    console.log('🏗️ CRMService constructor executado');
    console.log('🔧 URL do webhook:', this.baseURL);
    
    // Tentar recuperar dados do localStorage
    this.loadFromLocalStorage();
    
    // Se não temos dados em cache, tentar conectar ao webhook
    if (this.cachedLeads.length === 0) {
      this.isMockMode = false;
      console.log('🔧 CRM acessado - FORÇANDO conexão ao webhook real para buscar leads');
      this.testConnection();
    } else {
      console.log('📦 Dados recuperados do localStorage:', this.cachedLeads.length, 'leads');
      this.isMockMode = false; // Manter em modo real se temos dados
    }
  }
  
  // Método Singleton
  public static getInstance(): CRMService {
    if (!CRMService.instance) {
      CRMService.instance = new CRMService();
    }
    return CRMService.instance;
  }
  
  // Carregar dados do localStorage
  private loadFromLocalStorage(): void {
    try {
      const storedLeads = localStorage.getItem('crm_leads');
      const storedTime = localStorage.getItem('crm_lastFetch');
      
      if (storedLeads && storedTime) {
        const leads = JSON.parse(storedLeads);
        const lastFetch = parseInt(storedTime);
        const now = Date.now();
        
        // Verificar se o cache ainda é válido
        if ((now - lastFetch) < this.CACHE_DURATION && Array.isArray(leads) && leads.length > 0) {
          this.cachedLeads = leads;
          this.lastFetchTime = lastFetch;
          console.log('📦 Dados carregados do localStorage:', leads.length, 'leads');
        } else {
          console.log('📦 Cache expirado ou inválido, limpando...');
          this.clearLocalStorage();
        }
      }
    } catch (error) {
      console.error('❌ Erro ao carregar do localStorage:', error);
      this.clearLocalStorage();
    }
  }
  
  // Salvar dados no localStorage
  private saveToLocalStorage(leads: any[]): void {
    try {
      localStorage.setItem('crm_leads', JSON.stringify(leads));
      localStorage.setItem('crm_lastFetch', Date.now().toString());
      console.log('📦 Dados salvos no localStorage:', leads.length, 'leads');
    } catch (error) {
      console.error('❌ Erro ao salvar no localStorage:', error);
    }
  }
  
  // Limpar localStorage
  private clearLocalStorage(): void {
    try {
      localStorage.removeItem('crm_leads');
      localStorage.removeItem('crm_lastFetch');
      this.cachedLeads = [];
      this.lastFetchTime = 0;
      console.log('🗑️ localStorage limpo');
    } catch (error) {
      console.error('❌ Erro ao limpar localStorage:', error);
    }
  }

  // Método de teste de conexão
  async testConnection(): Promise<void> {
    console.log('🧪 TESTE DE CONEXÃO iniciado...');
    try {
      const response = await this.getLeads();
      console.log('🧪 TESTE DE CONEXÃO resultado:', response);
    } catch (error) {
      console.error('🧪 TESTE DE CONEXÃO erro:', error);
    }
  }

  // Obter todos os leads do workflow
  async getLeads(): Promise<CRMResponse> {
    console.log('🔍 CRMService.getLeads() chamado');
    console.log('🔧 Mock mode atual:', this.isMockMode);
    console.log('🌐 URL do webhook:', this.baseURL);
    
    // Verificar se temos cache válido
    const now = Date.now();
    if (this.cachedLeads.length > 0 && (now - this.lastFetchTime) < this.CACHE_DURATION) {
      console.log('📦 Usando leads do cache:', this.cachedLeads.length, 'leads');
      return {
        success: true,
        data: this.cachedLeads,
        message: `Leads carregados do cache - ${this.cachedLeads.length} leads disponíveis`
      };
    }
    
    // Se temos dados antigos mas expirados, retornar eles primeiro
    if (this.cachedLeads.length > 0) {
      console.log('📦 Cache expirado, retornando dados antigos enquanto atualiza...');
      const oldLeads = [...this.cachedLeads];
      
      // Atualizar em background
      this.updateLeadsInBackground();
      
      return {
        success: true,
        data: oldLeads,
        message: `Leads do cache (atualizando em background) - ${oldLeads.length} leads disponíveis`
      };
    }
    
    // FORÇAR conexão ao webhook real
    console.log('🌐 FORÇANDO conexão ao webhook real para buscar leads...');
    
    try {
      console.log('📡 INICIANDO requisição fetch para:', this.baseURL);
      
      // Adicionar timestamp para debug
      const startTime = Date.now();
      console.log('⏰ Início da requisição:', new Date(startTime).toISOString());
      
      const response = await fetch(this.baseURL, {
        method: 'POST', // CORRIGIDO: Usar POST em vez de GET
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'MasterClassic-CRM/1.0',
        },
        mode: 'cors',
        cache: 'no-cache',
        body: JSON.stringify({}) // Enviar body vazio para POST
      });

      const endTime = Date.now();
      console.log('⏰ Fim da requisição:', new Date(endTime).toISOString());
      console.log('⏰ Tempo total:', endTime - startTime, 'ms');
      
      console.log('📡 Resposta HTTP:', response.status, response.statusText);
      console.log('📡 Headers da resposta:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        if (response.status === 404) {
          const errorText = await response.text();
          try {
            const errorData = JSON.parse(errorText);
            if (errorData.message && errorData.message.includes('not registered')) {
              throw new Error('Webhook em modo de teste - Clique em "Execute workflow" no canvas do Flux antes de tentar novamente');
            }
          } catch (e) {
            // Se não conseguir fazer parse do erro, usar mensagem padrão
          }
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // Verificar se a resposta tem conteúdo
      const responseText = await response.text();
      console.log('📡 Resposta bruta:', responseText);
      console.log('📡 Tamanho da resposta:', responseText.length, 'caracteres');
      
      if (!responseText || responseText.trim() === '') {
        throw new Error('Resposta vazia do webhook');
      }

      let data;
      try {
        data = JSON.parse(responseText);
        console.log('✅ JSON parseado com sucesso');
      } catch (jsonError) {
        console.error('❌ Erro ao fazer parse do JSON:', jsonError);
        console.error('📡 Conteúdo da resposta:', responseText);
        console.error('📡 Primeiros 200 caracteres:', responseText.substring(0, 200));
        throw new Error(`Resposta JSON inválida: ${jsonError.message}`);
      }

      console.log('✅ Webhook real funcionou!');
      console.log('📊 Dados recebidos:', data);
      console.log('📊 Tipo dos dados:', typeof data);
      console.log('📊 É array?', Array.isArray(data));
      
      // Processar dados do webhook - o webhook retorna um array direto
      let leads = [];
      if (Array.isArray(data)) {
        leads = data;
        console.log('✅ Dados são um array direto');
      } else if (data.leads && Array.isArray(data.leads)) {
        leads = data.leads;
        console.log('✅ Dados encontrados na chave "leads"');
      } else if (data.data && Array.isArray(data.data)) {
        leads = data.data;
        console.log('✅ Dados encontrados na chave "data"');
      } else {
        console.log('⚠️ Estrutura de dados inesperada, tentando encontrar leads...');
        console.log('📊 Chaves disponíveis:', Object.keys(data));
        // Tentar encontrar qualquer array que possa conter leads
        for (const key in data) {
          if (Array.isArray(data[key]) && data[key].length > 0) {
            const firstItem = data[key][0];
            if (firstItem && typeof firstItem === 'object' && 
                (firstItem.id || firstItem.source_name)) {
              leads = data[key];
              console.log(`✅ Encontrados leads na chave '${key}'`);
              break;
            }
          }
        }
      }
      
      const totalLeads = leads.length;
      console.log(`🎯 Total de leads encontrados: ${totalLeads}`);
      
      if (totalLeads > 0) {
        console.log('📋 Primeiro lead:', leads[0]);
        console.log('📋 Estrutura do primeiro lead:', Object.keys(leads[0]));
      }

      // SUCCESS: Atualizar cache e manter em modo real
      this.cachedLeads = leads;
      this.lastFetchTime = now;
      this.isMockMode = false;
      console.log('✅ Modo real ativado - webhook funcionando');
      console.log('📦 Cache atualizado com', leads.length, 'leads');
      this.saveToLocalStorage(leads); // Salvar no localStorage
      
      return {
        success: true,
        data: leads,
        message: `Leads carregados com sucesso do webhook - ${totalLeads} leads encontrados`
      };

    } catch (error) {
      console.error('❌ Erro ao conectar ao webhook:', error);
      console.error('❌ Stack trace:', error instanceof Error ? error.stack : 'N/A');
      
      // Se falhar, voltar para mock
      this.isMockMode = true;
      console.log('🔄 Voltando para modo mock devido ao erro');
      
      if (error instanceof Error) {
        if (error.message.includes('JSON inválida')) {
          console.log('💡 Problema: O webhook está retornando JSON inválido');
        } else if (error.message.includes('Resposta vazia')) {
          console.log('💡 Problema: O webhook está retornando resposta vazia');
        } else if (error.message.includes('Failed to fetch')) {
          console.log('💡 Problema: Erro de CORS ou conexão');
        } else {
          console.log('💡 Problema genérico de conexão');
        }
      }
      
      return this.getMockLeads();
    }
  }
  
  // Atualizar leads em background
  private async updateLeadsInBackground(): Promise<void> {
    console.log('🔄 Atualizando leads em background...');
    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'MasterClassic-CRM/1.0',
        },
        mode: 'cors',
        cache: 'no-cache',
        body: JSON.stringify({})
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          this.cachedLeads = data;
          this.lastFetchTime = Date.now();
          this.saveToLocalStorage(data);
          console.log('✅ Leads atualizados em background:', data.length, 'leads');
        }
      }
    } catch (error) {
      console.log('⚠️ Falha na atualização em background:', error);
    }
  }

  // Obter estatísticas do CRM
  async getStats(): Promise<CRMResponse> {
    console.log('🔍 CRMService.getStats() chamado');
    
    // Se estamos em modo real, gerar estatísticas a partir dos leads
    if (!this.isMockMode) {
      try {
        // Gerar estatísticas a partir dos leads já carregados
        const leadsResponse = await this.getLeads();
        if (leadsResponse.success && leadsResponse.data && Array.isArray(leadsResponse.data)) {
          const leads = leadsResponse.data;
          console.log('📊 Gerando estatísticas a partir dos leads carregados...');
          
          const stats = this.generateStatsFromLeads(leads);
          
          return {
            success: true,
            data: stats,
            message: 'Estatísticas geradas a partir dos leads do webhook'
          };
        }
      } catch (error) {
        console.log('⚠️ Erro ao gerar stats dos leads, voltando para mock...');
      }
    }
    
    // Se falhar ou estiver em mock, voltar para mock
    this.isMockMode = true;
    console.log('🔄 Voltando para modo mock para stats');
    return this.getMockStats();
  }

  // Gerar estatísticas a partir dos leads
  private generateStatsFromLeads(leads: Lead[]): CRMStats {
    const totalLeads = leads.length;
    
    // Contar por status
    const statusCounts = leads.reduce((acc, lead) => {
      const status = lead.status_name || 'sem_status';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Contar por origem
    const sourceCounts = leads.reduce((acc, lead) => {
      const source = lead.source_name || 'sem_origem';
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calcular valor total
    const totalValue = leads.reduce((sum, lead) => {
      return sum + (lead.lead_value || 0);
    }, 0);

    // Estatísticas calculadas
    const stats: CRMStats = {
      totalLeads,
      leadsAtivos: totalLeads - (statusCounts['perdido'] || 0),
      clientes: statusCounts['convertido'] || 0,
      taxaConversao: totalLeads > 0 ? ((statusCounts['convertido'] || 0) / totalLeads) * 100 : 0,
      metaMensal: totalLeads * 0.6, // 60% da meta
      leadsNovos: statusCounts['novo'] || 0,
      leadsEmAndamento: (statusCounts['contatado'] || 0) + (statusCounts['proposta'] || 0),
      leadsConvertidos: statusCounts['convertido'] || 0
    };

    console.log('📈 Estatísticas geradas:', stats);
    console.log('📊 Contagem por status:', statusCounts);
    console.log('📊 Contagem por origem:', sourceCounts);
    console.log('💰 Valor total:', totalValue);

    return stats;
  }

  // Buscar leads por filtros
  async searchLeads(query: string, filters?: any): Promise<CRMResponse> {
    // Sempre usar mock por enquanto devido ao CORS
    return this.searchMockLeads(query, filters);
  }

  // Atualizar status de um lead
  async updateLeadStatus(leadId: string, status: string, observacoes?: string): Promise<CRMResponse> {
    // Sempre usar mock por enquanto devido ao CORS
    return this.updateMockLeadStatus(leadId, status, observacoes);
  }

  // Mock data para desenvolvimento
  private async getMockLeads(): Promise<CRMResponse> {
    // Retornar array vazio quando não há dados reais
    return {
      success: true,
      data: [],
      message: 'Nenhum lead disponível - conecte ao webhook para dados reais'
    };
  }

  private async getMockStats(): Promise<CRMResponse> {
    // Retornar estatísticas vazias quando não há dados reais
    return {
      success: true,
      data: {
        totalLeads: 0,
        leadsAtivos: 0,
        clientes: 0,
        taxaConversao: 0,
        metaMensal: 0,
        leadsNovos: 0,
        leadsEmAndamento: 0,
        leadsConvertidos: 0
      },
      message: 'Nenhuma estatística disponível - conecte ao webhook para dados reais'
    };
  }

  private async searchMockLeads(query: string, filters?: any): Promise<CRMResponse> {
    await new Promise(resolve => setTimeout(resolve, 600));

    // Simular busca nos leads mock
    const allLeads = await this.getMockLeads();
    if (!allLeads.success || !allLeads.data) {
      return allLeads;
    }

    const leads = allLeads.data as Lead[];
    const filteredLeads = leads.filter(lead => 
      (lead.email?.toLowerCase().includes(query.toLowerCase()) || false) ||
      (lead.phone?.toLowerCase().includes(query.toLowerCase()) || false) ||
      (lead.company?.toLowerCase().includes(query.toLowerCase()) || false) ||
      (lead.source_name?.toLowerCase().includes(query.toLowerCase()) || false)
    );

    return {
      success: true,
      data: filteredLeads,
      message: `Busca realizada com ${filteredLeads.length} resultados`
    };
  }

  private async updateMockLeadStatus(leadId: string, status: string, observacoes?: string): Promise<CRMResponse> {
    await new Promise(resolve => setTimeout(resolve, 400));

    return {
      success: true,
      data: {
        id: leadId,
        status,
        observacoes,
        dataAtualizacao: new Date().toISOString()
      },
      message: 'Status atualizado com sucesso (modo mock)'
    };
  }

  // Alternar entre modo mock e real
  setMockMode(enabled: boolean): void {
    console.log('🔄 setMockMode chamado com:', enabled);
    this.isMockMode = enabled;
  }

  getMockMode(): boolean {
    console.log('🔍 getMockMode chamado, retornando:', this.isMockMode);
    return this.isMockMode;
  }
}

console.log('📤 Criando instância do CRMService...');
export const crmService = CRMService.getInstance();
console.log('✅ Instância criada:', crmService);

export type { Lead, CRMStats, CRMResponse };
