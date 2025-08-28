import { useState, useEffect, useMemo, useCallback } from "react";
import { Users, Search, Filter, Plus, MoreHorizontal, Mail, Phone, Building, Calendar, RefreshCw, Edit, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { crmService } from "@/services/crm-api";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source_name: string;
  status: string;
  createdAt?: Date;
  lead_value?: number;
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

const statusColors = {
  novo: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  contato: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  proposta: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  fechado: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  "em andamento": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  "qualificado": "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  "convertido": "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  "perdido": "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
};

const statusLabels = {
  novo: "Novo",
  contato: "Em Contato",
  proposta: "Proposta",
  fechado: "Fechado",
  "em andamento": "Em Andamento",
  "qualificado": "Qualificado",
  "convertido": "Convertido",
  "perdido": "Perdido",
};

export function CRM() {
  // Estados principais
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estados de filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: "todos",
    source: "todas",
    dateFrom: "",
    dateTo: "",
    leadValue: "",
  });
  
  // Estados de modais
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState(false);
  
  // Estados de formulários
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    source_name: "",
    status: "",
  });
  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    email: "",
    phone: "",
    source_name: "",
    status: "novo",
  });

  // Estatísticas calculadas
  const stats = useMemo(() => {
    if (!leads.length) {
      return {
        totalLeads: 0,
        leadsAtivos: 0,
        clientes: 0,
        taxaConversao: 0,
        metaMensal: 100,
        leadsNovos: 0,
        leadsEmAndamento: 0,
        leadsConvertidos: 0,
      };
    }

    const totalLeads = leads.length;
    const leadsNovos = leads.filter(l => l.status === 'novo').length;
    const leadsEmAndamento = leads.filter(l => 
      ['contato', 'em andamento', 'qualificado'].includes(l.status)
    ).length;
    const leadsConvertidos = leads.filter(l => 
      ['convertido', 'fechado'].includes(l.status)
    ).length;

    return {
      totalLeads,
      leadsAtivos: totalLeads - leadsConvertidos,
      clientes: leadsConvertidos,
      taxaConversao: totalLeads > 0 ? Math.round((leadsConvertidos / totalLeads) * 100) : 0,
      metaMensal: 100,
      leadsNovos,
      leadsEmAndamento,
      leadsConvertidos,
    };
  }, [leads]);

  // Debounce para busca
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Carregar leads
  const loadLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await crmService.getLeads();
      
      if (response.success && response.data) {
        const workflowLeads = response.data.map((lead: any) => ({
          id: lead.id || lead.client_id || `lead-${Date.now()}-${Math.random()}`,
          name: lead.name || lead.source_name || lead.email || 'Lead sem nome',
          email: lead.email || 'Email não informado',
          phone: lead.phone || lead.phone_number || 'Telefone não informado',
          source_name: lead.source_name || lead.product || 'Produto não informado',
          status: lead.status_name?.toLowerCase() || 'novo',
          createdAt: lead.created_at ? new Date(lead.created_at) : new Date(),
          lead_value: lead.lead_value,
          created_at: lead.created_at,
          updated_at: lead.updated_at,
        }));
        
        setLeads(workflowLeads);
        console.log('✅ Leads carregados:', workflowLeads.length);
      } else {
        throw new Error(response.error || 'Falha ao carregar leads');
      }
    } catch (err) {
      console.error('❌ Erro ao carregar leads:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      
      // Dados mock como fallback
      const mockLeads: Lead[] = [
        {
          id: "1",
          name: "João Silva",
          email: "joao@empresa.com",
          phone: "(11) 99999-9999",
          source_name: "Site",
          status: "novo",
          createdAt: new Date("2024-01-15"),
        },
        {
          id: "2",
          name: "Maria Santos",
          email: "maria@santos.com",
          phone: "(11) 88888-8888",
          source_name: "Indicação",
          status: "contato",
          createdAt: new Date("2024-01-14"),
        },
        {
          id: "3",
          name: "Pedro Costa",
          email: "pedro@costa.com",
          phone: "(11) 77777-7777",
          source_name: "LinkedIn",
          status: "proposta",
          createdAt: new Date("2024-01-13"),
        },
      ];
      
      setLeads(mockLeads);
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregar leads ao montar
  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  // Leads filtrados - SUPER OTIMIZADO
  const filteredLeads = useMemo(() => {
    if (!leads.length) return [];
    
    let result = leads;
    
    // Busca por texto
    if (debouncedSearchTerm.trim()) {
      const searchLower = debouncedSearchTerm.toLowerCase().trim();
      result = result.filter(lead => 
        lead.name?.toLowerCase().includes(searchLower) ||
        lead.email?.toLowerCase().includes(searchLower) ||
        lead.source_name?.toLowerCase().includes(searchLower)
      );
    }
    
    // Filtro por status
    if (filters.status !== "todos") {
      result = result.filter(lead => lead.status === filters.status);
    }
    
    // Filtro por fonte
    if (filters.source !== "todas") {
      result = result.filter(lead => lead.source_name === filters.source);
    }
    
    // Filtro por data
    if (filters.dateFrom || filters.dateTo) {
      result = result.filter(lead => {
        if (!lead.createdAt) return false;
        
        const leadDate = lead.createdAt;
        
        if (filters.dateFrom) {
          const fromDate = new Date(filters.dateFrom);
          if (leadDate < fromDate) return false;
        }
        
        if (filters.dateTo) {
          const toDate = new Date(filters.dateTo);
          toDate.setHours(23, 59, 59);
          if (leadDate > toDate) return false;
        }
        
        return true;
      });
    }
    
    // Filtro por valor
    if (filters.leadValue && filters.leadValue.trim()) {
      const minValue = parseFloat(filters.leadValue);
      if (!isNaN(minValue)) {
        result = result.filter(lead => lead.lead_value && lead.lead_value >= minValue);
      }
    }
    
    return result;
  }, [leads, debouncedSearchTerm, filters]);

  // Fontes únicas
  const uniqueSources = useMemo(() => {
    if (!leads.length) return [];
    const sources = new Set<string>();
    leads.forEach(lead => {
      if (lead.source_name) {
        sources.add(lead.source_name);
      }
    });
    return Array.from(sources).sort();
  }, [leads]);

  // Funções otimizadas
  const handleRefresh = useCallback(() => {
    loadLeads();
  }, [loadLeads]);

  const clearFilters = useCallback(() => {
    setFilters({
      status: "todos",
      source: "todas",
      dateFrom: "",
      dateTo: "",
      leadValue: "",
    });
    setSearchTerm("");
  }, []);

  const handleEdit = useCallback((lead: Lead) => {
    setEditingLead(lead);
    setEditForm({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      source_name: lead.source_name,
      status: lead.status,
    });
    setIsEditModalOpen(true);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (!editingLead) return;

    const updatedLeads = leads.map(lead => 
      lead.id === editingLead.id 
        ? { ...lead, ...editForm }
        : lead
    );
    
    setLeads(updatedLeads);
    setIsEditModalOpen(false);
    setEditingLead(null);
    console.log("Lead atualizado com sucesso!");
  }, [editingLead, editForm, leads]);

  const handleCancelEdit = useCallback(() => {
    setIsEditModalOpen(false);
    setEditingLead(null);
  }, []);

  const handleDelete = useCallback((leadId: string) => {
    const updatedLeads = leads.filter(lead => lead.id !== leadId);
    setLeads(updatedLeads);
    console.log("Lead removido com sucesso!");
  }, [leads]);

  const handleCreateLead = useCallback(() => {
    const newLead: Lead = {
      id: `lead-${Date.now()}-${Math.random()}`,
      name: newLeadForm.name,
      email: newLeadForm.email,
      phone: newLeadForm.phone,
      source_name: newLeadForm.source_name,
      status: newLeadForm.status,
      createdAt: new Date(),
    };
    
    setLeads(prev => [...prev, newLead]);
    
    setNewLeadForm({
      name: "",
      email: "",
      phone: "",
      source_name: "",
      status: "novo",
    });
    
    setIsNewLeadModalOpen(false);
    console.log("Lead criado com sucesso!");
  }, [newLeadForm]);

  const handleCancelCreate = useCallback(() => {
    setIsNewLeadModalOpen(false);
    setNewLeadForm({
      name: "",
      email: "",
      phone: "",
      source_name: "",
      status: "novo",
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Header Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-600/25">
                <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                  CRM
                </h1>
                <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
                  Gestão de leads e relacionamento com clientes
                </p>
              </div>
            </div>
            
            {/* Botão de atualizar */}
            <Button 
              onClick={handleRefresh} 
              disabled={loading}
              variant="outline" 
              className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Carregando...' : 'Atualizar'}
            </Button>
          </div>
          
          {/* Mensagem de erro */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <p className="text-red-800 dark:text-red-200 text-sm">
                ⚠️ {error} - Usando dados de exemplo
              </p>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalLeads}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total de Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.leadsNovos}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Novos este Mês</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                  <Phone className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.leadsEmAndamento}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Em Contato</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                  <Building className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.leadsConvertidos}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Convertidos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Controls */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-4">
              {/* Busca principal */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Buscar leads por nome, email ou produto..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      disabled={loading}
                    />
                    {searchTerm !== debouncedSearchTerm && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-gray-600 rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowFilters(!showFilters)}
                    className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
                    disabled={loading}
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    {showFilters ? 'Ocultar' : 'Filtros'}
                  </Button>
                  <Button 
                    onClick={() => setIsNewLeadModalOpen(true)}
                    className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
                    disabled={loading}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Lead
                  </Button>
                </div>
              </div>

              {/* Filtros avançados */}
              {showFilters && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Filtro por Status */}
                    <div>
                      <Label className="text-sm text-gray-600 dark:text-gray-400">Status</Label>
                      <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })} disabled={loading}>
                        <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                          <SelectItem value="todos" className="text-gray-900 dark:text-white">
                            Todos
                          </SelectItem>
                          {Object.entries(statusLabels).map(([key, label]) => (
                            <SelectItem key={key} value={key} className="text-gray-900 dark:text-white">
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Filtro por Fonte */}
                    <div>
                      <Label className="text-sm text-gray-600 dark:text-gray-400">Fonte/Produto</Label>
                      <Select value={filters.source} onValueChange={(value) => setFilters({ ...filters, source: value })} disabled={loading}>
                        <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                          <SelectValue placeholder="Todas" />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                          <SelectItem value="todas" className="text-gray-900 dark:text-white">
                            Todas
                          </SelectItem>
                          {uniqueSources.map((source) => (
                            <SelectItem key={source} value={source} className="text-gray-900 dark:text-white">
                              {source}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Filtro por Data Inicial */}
                    <div>
                      <Label className="text-sm text-gray-600 dark:text-gray-400">Data Inicial</Label>
                      <Input
                        type="date"
                        value={filters.dateFrom}
                        onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                        className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        disabled={loading}
                      />
                    </div>

                    {/* Filtro por Data Final */}
                    <div>
                      <Label className="text-sm text-gray-600 dark:text-gray-400">Data Final</Label>
                      <Input
                        type="date"
                        value={filters.dateTo}
                        onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                        className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        disabled={loading}
                      />
                    </div>

                    {/* Filtro por Valor */}
                    <div>
                      <Label className="text-sm text-gray-600 dark:text-gray-400">Valor Mínimo</Label>
                      <Input
                        type="number"
                        placeholder="R$ 0,00"
                        value={filters.leadValue}
                        onChange={(e) => setFilters({ ...filters, leadValue: e.target.value })}
                        className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Botões de filtro */}
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {loading ? 'Carregando...' : `${filteredLeads.length} de ${leads.length} leads encontrados`}
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={clearFilters}
                      size="sm"
                      className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
                      disabled={loading}
                    >
                      Limpar Filtros
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Leads Table */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">
              Leads do Workflow {loading && '(Carregando...)'}
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              {filteredLeads.length > 0 
                ? `${filteredLeads.length} leads encontrados` 
                : 'Nenhum lead encontrado'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="text-gray-600 dark:text-gray-400">Nome</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Contato</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Produto</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Status</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Data</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.length > 0 ? (
                    filteredLeads.map((lead) => (
                      <TableRow key={lead.id} className="border-gray-200 dark:border-gray-700">
                        <TableCell className="font-medium text-gray-900 dark:text-white">
                          <div>
                            <div className="font-semibold">{lead.name}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                              ID: {lead.id}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-400">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <Mail className="h-3 w-3 text-gray-400" />
                              <span className="text-sm">{lead.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Phone className="h-3 w-3 text-gray-400" />
                              <span className="text-sm">{lead.phone}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-400">
                          <div className="font-medium">{lead.source_name || 'Produto não informado'}</div>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[lead.status as keyof typeof statusColors] || statusColors.novo}>
                            {statusLabels[lead.status as keyof typeof statusLabels] || 'Novo'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-400">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4" />
                            <span>{lead.createdAt?.toLocaleDateString('pt-BR') || 'Data não informada'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                              <DropdownMenuItem 
                                className="text-gray-900 dark:text-white cursor-pointer"
                                onClick={() => handleEdit(lead)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-gray-900 dark:text-white">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                        {loading ? 'Carregando leads...' : 'Nenhum lead encontrado'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal de Edição */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              Editar Lead - {editingLead?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name" className="text-gray-700 dark:text-gray-300">Nome</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-email" className="text-gray-700 dark:text-gray-300">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-phone" className="text-gray-700 dark:text-gray-300">Telefone</Label>
              <Input
                id="edit-phone"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-source_name" className="text-gray-700 dark:text-gray-300">Produto</Label>
              <Input
                id="edit-source_name"
                value={editForm.source_name}
                onChange={(e) => setEditForm({ ...editForm, source_name: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-status" className="text-gray-700 dark:text-gray-300">Status</Label>
              <Select value={editForm.status} onValueChange={(value) => setEditForm({ ...editForm, status: value })}>
                <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                  {Object.entries(statusLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key} className="text-gray-900 dark:text-white">
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={handleCancelEdit} className="border-gray-200 dark:border-gray-700">
              Cancelar
            </Button>
            <Button onClick={handleSaveEdit} className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700">
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Novo Lead */}
      <Dialog open={isNewLeadModalOpen} onOpenChange={setIsNewLeadModalOpen}>
        <DialogContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              Criar Novo Lead
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="new-name" className="text-gray-700 dark:text-gray-300">Nome *</Label>
              <Input
                id="new-name"
                value={newLeadForm.name}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="Nome completo do lead"
              />
            </div>
            
            <div>
              <Label htmlFor="new-email" className="text-gray-700 dark:text-gray-300">Email *</Label>
              <Input
                id="new-email"
                type="email"
                value={newLeadForm.email}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="email@exemplo.com"
              />
            </div>
            
            <div>
              <Label htmlFor="new-phone" className="text-gray-700 dark:text-gray-300">Telefone</Label>
              <Input
                id="new-phone"
                value={newLeadForm.phone}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="(11) 99999-9999"
              />
            </div>
            
            <div>
              <Label htmlFor="new-source_name" className="text-gray-700 dark:text-gray-300">Produto/Serviço</Label>
              <Input
                id="new-source_name"
                value={newLeadForm.source_name}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, source_name: e.target.value })}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="Produto ou serviço de interesse"
              />
            </div>
            
            <div>
              <Label htmlFor="new-status" className="text-gray-700 dark:text-gray-300">Status Inicial</Label>
              <Select value={newLeadForm.status} onValueChange={(value) => setNewLeadForm({ ...newLeadForm, status: value })}>
                <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                  {Object.entries(statusLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key} className="text-gray-900 dark:text-white">
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={handleCancelCreate} className="border-gray-200 dark:border-gray-700">
              Cancelar
            </Button>
            <Button 
              onClick={handleCreateLead} 
              disabled={!newLeadForm.name || !newLeadForm.email}
              className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 disabled:opacity-50"
            >
              Criar Lead
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}