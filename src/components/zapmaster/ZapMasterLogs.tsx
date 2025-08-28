import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertTriangle, CheckCircle, Clock, Download, Filter, MessageSquare, Image, Copy, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

interface MessageLog {
  id: string;
  timestamp: Date;
  type: 'text' | 'media';
  number: string;
  userId?: string;
  queueId?: string;
  body?: string;
  sendSignature: boolean;
  closeTicket: boolean;
  status: 'success' | 'error' | 'pending';
  responseTime?: number;
  errorMessage?: string;
  response?: any;
}

interface ZapMasterLogsProps {
  logs: MessageLog[];
  onClearLogs: () => void;
}

export function ZapMasterLogs({ logs, onClearLogs }: ZapMasterLogsProps) {
  const { toast } = useToast();
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
    number: '',
    userId: '',
    queueId: ''
  });

  const filteredLogs = logs.filter(log => {
    if (filters.type !== 'all' && log.type !== filters.type) return false;
    if (filters.status !== 'all' && log.status !== filters.status) return false;
    if (filters.number && !log.number.includes(filters.number)) return false;
    if (filters.userId && !log.userId?.includes(filters.userId)) return false;
    if (filters.queueId && !log.queueId?.includes(filters.queueId)) return false;
    return true;
  });

  const exportLogs = () => {
    const csvContent = [
      ['Data/Hora', 'Tipo', 'Número', 'UserId', 'QueueId', 'Assinatura', 'Encerrar', 'Status', 'Duração (ms)', 'Erro'].join(','),
      ...filteredLogs.map(log => [
        format(log.timestamp, 'dd/MM/yyyy HH:mm:ss', { locale: ptBR }),
        log.type,
        log.number.replace(/(\d{2})(\d{2})(\d{5})(\d{4})/, '$1$2*****$4'), // Mask number
        log.userId || '',
        log.queueId || '',
        log.sendSignature ? 'Sim' : 'Não',
        log.closeTicket ? 'Sim' : 'Não',
        log.status,
        log.responseTime?.toString() || '',
        log.errorMessage || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `zapmaster-logs-${format(new Date(), 'yyyy-MM-dd-HH-mm-ss')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: "Logs exportados com sucesso" });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-warning animate-pulse" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-success text-success-foreground">Sucesso</Badge>;
      case 'error':
        return <Badge variant="destructive">Erro</Badge>;
      case 'pending':
        return <Badge variant="secondary">Enviando</Badge>;
      default:
        return <Badge variant="secondary">Desconhecido</Badge>;
    }
  };

  const maskNumber = (number: string) => {
    return number.replace(/(\d{2})(\d{2})(\d{5})(\d{4})/, '$1$2*****$4');
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Logs & Histórico</span>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredLogs.length} de {logs.length} registros
            </p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={exportLogs} disabled={filteredLogs.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
            <Button variant="outline" size="sm" onClick={onClearLogs} disabled={logs.length === 0}>
              <Trash2 className="h-4 w-4 mr-2" />
              Limpar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm font-medium">Filtros:</Label>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label htmlFor="filter-type" className="text-xs">Tipo</Label>
              <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                <SelectTrigger id="filter-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="text">Texto</SelectItem>
                  <SelectItem value="media">Mídia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-status" className="text-xs">Status</Label>
              <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                <SelectTrigger id="filter-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="success">Sucesso</SelectItem>
                  <SelectItem value="error">Erro</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-number" className="text-xs">Número</Label>
              <Input
                id="filter-number"
                placeholder="55859..."
                value={filters.number}
                onChange={(e) => setFilters(prev => ({ ...prev, number: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-userId" className="text-xs">User ID</Label>
              <Input
                id="filter-userId"
                placeholder="user123"
                value={filters.userId}
                onChange={(e) => setFilters(prev => ({ ...prev, userId: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-queueId" className="text-xs">Queue ID</Label>
              <Input
                id="filter-queueId"
                placeholder="queue456"
                value={filters.queueId}
                onChange={(e) => setFilters(prev => ({ ...prev, queueId: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <ScrollArea className="h-[400px]">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {logs.length === 0 ? 'Nenhum log disponível' : 'Nenhum log corresponde aos filtros'}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredLogs.map((log) => (
                <div key={log.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(log.status)}
                        {log.type === 'text' ? (
                          <MessageSquare className="h-4 w-4 text-primary" />
                        ) : (
                          <Image className="h-4 w-4 text-accent-foreground" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-sm">
                            {maskNumber(log.number)}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {log.type}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {format(log.timestamp, 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })}
                          {log.responseTime && ` • ${log.responseTime}ms`}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(log.status)}
                      {log.response && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              Detalhes
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Detalhes do Envio</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <Label className="font-medium">Número:</Label>
                                  <p>{log.number}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Tipo:</Label>
                                  <p className="capitalize">{log.type}</p>
                                </div>
                                {log.userId && (
                                  <div>
                                    <Label className="font-medium">User ID:</Label>
                                    <p>{log.userId}</p>
                                  </div>
                                )}
                                {log.queueId && (
                                  <div>
                                    <Label className="font-medium">Queue ID:</Label>
                                    <p>{log.queueId}</p>
                                  </div>
                                )}
                              </div>
                              
                              {log.body && (
                                <div>
                                  <Label className="font-medium">Mensagem:</Label>
                                  <p className="text-sm bg-muted p-2 rounded-md mt-1">{log.body}</p>
                                </div>
                              )}
                              
                              <div className="flex space-x-4 text-sm">
                                <div className="flex items-center space-x-2">
                                  <Label className="font-medium">Assinatura:</Label>
                                  <Badge variant={log.sendSignature ? 'default' : 'secondary'}>
                                    {log.sendSignature ? 'Sim' : 'Não'}
                                  </Badge>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Label className="font-medium">Encerrar Ticket:</Label>
                                  <Badge variant={log.closeTicket ? 'default' : 'secondary'}>
                                    {log.closeTicket ? 'Sim' : 'Não'}
                                  </Badge>
                                </div>
                              </div>

                              {log.errorMessage && (
                                <div>
                                  <Label className="font-medium text-destructive">Erro:</Label>
                                  <p className="text-sm text-destructive bg-destructive/10 p-2 rounded-md mt-1">
                                    {log.errorMessage}
                                  </p>
                                </div>
                              )}

                              {log.response && (
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <Label className="font-medium">Resposta da API:</Label>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        navigator.clipboard.writeText(JSON.stringify(log.response, null, 2));
                                        toast({ title: "Resposta copiada para área de transferência" });
                                      }}
                                    >
                                      <Copy className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  <pre className="text-xs bg-muted p-3 rounded-md overflow-auto max-h-40">
                                    {JSON.stringify(log.response, null, 2)}
                                  </pre>
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  </div>

                  {log.body && (
                    <div className="text-sm text-muted-foreground bg-muted/50 p-2 rounded-md">
                      {log.body.length > 100 ? `${log.body.substring(0, 100)}...` : log.body}
                    </div>
                  )}

                  {(log.userId || log.queueId) && (
                    <div className="flex space-x-4 text-xs text-muted-foreground">
                      {log.userId && <span>User: {log.userId}</span>}
                      {log.queueId && <span>Queue: {log.queueId}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}