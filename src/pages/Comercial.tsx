import { useState } from "react";
import { ShoppingCart, Search, Filter, Plus, MoreHorizontal, DollarSign, TrendingUp, Users, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface Proposal {
  id: string;
  client: string;
  value: number;
  status: "pendente" | "aprovada" | "rejeitada" | "em_analise";
  type: string;
  createdAt: Date;
  agent: string;
}

const mockProposals: Proposal[] = [
  {
    id: "1",
    client: "Empresa ABC Ltda",
    value: 15000,
    status: "aprovada",
    type: "Seguro Empresarial",
    createdAt: new Date("2024-01-15"),
    agent: "João Silva",
  },
  {
    id: "2",
    client: "Santos & Associados",
    value: 8500,
    status: "pendente",
    type: "Seguro de Vida",
    createdAt: new Date("2024-01-14"),
    agent: "Maria Santos",
  },
  {
    id: "3",
    client: "Costa Consultoria",
    value: 22000,
    status: "em_analise",
    type: "Seguro Patrimonial",
    createdAt: new Date("2024-01-13"),
    agent: "Pedro Costa",
  },
];

const statusColors = {
  pendente: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  aprovada: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  rejeitada: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
  em_analise: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
};

const statusLabels = {
  pendente: "Pendente",
  aprovada: "Aprovada",
  rejeitada: "Rejeitada",
  em_analise: "Em Análise",
};

export function Comercial() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  const filteredProposals = mockProposals.filter((proposal) => {
    const matchesSearch = proposal.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || proposal.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const totalValue = mockProposals.reduce((sum, proposal) => sum + proposal.value, 0);
  const approvedValue = mockProposals
    .filter(proposal => proposal.status === "aprovada")
    .reduce((sum, proposal) => sum + proposal.value, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Header Section */}
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-600/25">
              <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                Comercial
              </h1>
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
                Gestão de propostas e vendas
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
                  <ShoppingCart className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{mockProposals.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total de Propostas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    R$ {(totalValue / 1000).toFixed(1)}k
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Valor Total</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    R$ {(approvedValue / 1000).toFixed(1)}k
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Aprovadas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                  <Users className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">12</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Agentes Ativos</p>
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
                    placeholder="Buscar propostas..."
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
                  Nova Proposta
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Proposals Table */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Propostas Recentes</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              Lista de propostas comerciais
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="text-gray-600 dark:text-gray-400">Cliente</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Tipo</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Valor</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Status</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Agente</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Data</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProposals.map((proposal) => (
                    <TableRow key={proposal.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell className="font-medium text-gray-900 dark:text-white">
                        {proposal.client}
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-400">{proposal.type}</TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-400">
                        R$ {proposal.value.toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[proposal.status]}>
                          {statusLabels[proposal.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-400">{proposal.agent}</TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-400">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4" />
                          <span>{proposal.createdAt.toLocaleDateString('pt-BR')}</span>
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
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-gray-900 dark:text-white">
                              Aprovar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-gray-900 dark:text-white">
                              Rejeitar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}