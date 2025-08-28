import { useState } from "react";
import { MessageSquare, Search, Filter, Plus, MoreHorizontal, Phone, Mail, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface Message {
  id: string;
  contact: string;
  message: string;
  status: "enviada" | "entregue" | "lida" | "erro";
  type: "texto" | "mídia" | "documento";
  timestamp: Date;
  phone: string;
}

const mockMessages: Message[] = [
  {
    id: "1",
    contact: "João Silva",
    message: "Olá! Gostaria de saber mais sobre os seguros...",
    status: "lida",
    type: "texto",
    timestamp: new Date("2024-01-15T10:30:00"),
    phone: "(11) 99999-9999",
  },
  {
    id: "2",
    contact: "Maria Santos",
    message: "Preciso renovar minha apólice...",
    status: "entregue",
    type: "texto",
    timestamp: new Date("2024-01-15T09:15:00"),
    phone: "(11) 88888-8888",
  },
  {
    id: "3",
    contact: "Pedro Costa",
    message: "Enviando comprovante de pagamento...",
    status: "enviada",
    type: "documento",
    timestamp: new Date("2024-01-15T08:45:00"),
    phone: "(11) 77777-7777",
  },
];

const statusColors = {
  enviada: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  entregue: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  lida: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  erro: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
};

const statusLabels = {
  enviada: "Enviada",
  entregue: "Entregue",
  lida: "Lida",
  erro: "Erro",
};

const typeColors = {
  texto: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
  mídia: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  documento: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
};

export function ZapMaster() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  const filteredMessages = mockMessages.filter((message) => {
    const matchesSearch = message.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || message.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Header Section */}
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-600/25">
              <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                ZapMaster
              </h1>
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
                Gestão de mensagens WhatsApp
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">1,247</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Mensagens Hoje</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">98.5%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Taxa de Entrega</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">2.3s</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Tempo Médio</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                  <Phone className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">156</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Contatos Ativos</p>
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
                    placeholder="Buscar mensagens..."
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
                <Button className="bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Mensagem
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Messages Table */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Mensagens Recentes</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              Histórico de mensagens enviadas e recebidas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="text-gray-600 dark:text-gray-400">Contato</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Mensagem</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Tipo</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Status</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Horário</TableHead>
                    <TableHead className="text-gray-600 dark:text-gray-400">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMessages.map((message) => (
                    <TableRow key={message.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell className="font-medium text-gray-900 dark:text-white">
                        <div>
                          <div>{message.contact}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-500">{message.phone}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-400">
                        <div className="max-w-xs truncate">{message.message}</div>
                      </TableCell>
                      <TableCell>
                        <Badge className={typeColors[message.type]}>
                          {message.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[message.status]}>
                          {statusLabels[message.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-600 dark:text-gray-400">
                        {message.timestamp.toLocaleTimeString('pt-BR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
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
                              Responder
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-gray-900 dark:text-white">
                              Reenviar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-gray-900 dark:text-white">
                              Excluir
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