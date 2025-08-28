import { useState } from "react";
import { Bell, Search, Filter, Plus, MoreHorizontal, CheckCircle, AlertCircle, Clock, Settings, Zap, Database, Globe } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface Integration {
  id: string;
  name: string;
  type: "api" | "webhook" | "database" | "service";
  status: "ativo" | "inativo" | "erro" | "manutencao";
  lastSync: Date;
  endpoint: string;
  description: string;
}

const mockIntegrations: Integration[] = [
  {
    id: "1",
    name: "CRM Webhook",
    type: "webhook",
    status: "ativo",
    lastSync: new Date("2024-01-15T10:30:00"),
    endpoint: "https://flux.masterclassic.app/webhook-test/get-crm-gestao",
    description: "Integração com CRM para sincronização de leads",
  },
  {
    id: "2",
    name: "ZapMaster API",
    type: "api",
    status: "ativo",
    lastSync: new Date("2024-01-15T09:15:00"),
    endpoint: "https://api.zapmaster.com.br",
    description: "API para envio de mensagens WhatsApp",
  },
  {
    id: "3",
    name: "Database Backup",
    type: "database",
    status: "manutencao",
    lastSync: new Date("2024-01-14T23:00:00"),
    endpoint: "PostgreSQL Master Classic",
    description: "Backup automático do banco de dados",
  },
  {
    id: "4",
    name: "Reportei Integration",
    type: "service",
    status: "erro",
    lastSync: new Date("2024-01-14T18:00:00"),
    endpoint: "https://app.reportei.com",
    description: "Integração com plataforma de relatórios",
  },
];

const statusColors = {
  ativo: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  inativo: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
  erro: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
  manutencao: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
};

const statusLabels = {
  ativo: "Ativo",
  inativo: "Inativo",
  erro: "Erro",
  manutencao: "Manutenção",
};

const typeColors = {
  api: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  webhook: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  database: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
  service: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400",
};

const typeIcons = {
  api: Zap,
  webhook: Bell,
  database: Database,
  service: Globe,
};

export function Integracoes() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  const filteredIntegrations = mockIntegrations.filter((integration) => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || integration.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const activeIntegrations = mockIntegrations.filter(i => i.status === "ativo").length;
  const errorIntegrations = mockIntegrations.filter(i => i.status === "erro").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Header Section */}
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-600/25">
              <Bell className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                Integrações
              </h1>
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
                Gestão de APIs, webhooks e serviços externos
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{mockIntegrations.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total de Integrações</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeIntegrations}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Ativas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{errorIntegrations}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Com Erro</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                  <Zap className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">98.5%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Uptime Médio</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Controls */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar integrações..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </Button>
                <Button className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Integração
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Integrations Table */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Integrações do Sistema</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              Lista de todas as integrações configuradas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="text-gray-600 dark:text-gray-400">Nome</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Tipo</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Status</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Endpoint</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Última Sincronização</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIntegrations.map((integration) => {
                    const TypeIcon = typeIcons[integration.type];
                    return (
                      <TableRow key={integration.id} className="border-gray-200 dark:border-gray-700">
                        <TableCell className="font-medium text-gray-900 dark:text-white">
                          <div>
                            <div>{integration.name}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-500">{integration.description}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={typeColors[integration.type]}>
                            <TypeIcon className="h-3 w-3 mr-1" />
                            {integration.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[integration.status]}>
                            {statusLabels[integration.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-400">
                          <div className="max-w-xs truncate font-mono text-sm">
                            {integration.endpoint}
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-600 dark:text-gray-400">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4" />
                            <span>{integration.lastSync.toLocaleString('pt-BR')}</span>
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
                              <DropdownMenuItem className="text-gray-900 dark:text-white">
                                <Settings className="h-4 w-4 mr-2" />
                                Configurar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-gray-900 dark:text-white">
                                <Zap className="h-4 w-4 mr-2" />
                                Testar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-gray-900 dark:text-white">
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Ativar/Desativar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
