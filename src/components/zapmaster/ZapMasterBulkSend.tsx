import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Send, Upload, Download, Trash2, AlertCircle, CheckCircle, Users, Clock, Loader2, FileText, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BulkMessage {
  id: string;
  number: string;
  body: string;
  contact?: string;
  userId?: string;
  queueId?: string;
  sendSignature: boolean;
  closeTicket: boolean;
  type: 'text' | 'media';
  status: 'pending' | 'sending' | 'sent' | 'failed';
  error?: string;
}

interface ZapMasterBulkSendProps {
  onSendBulk: (messages: BulkMessage[]) => void;
  isLoading: boolean;
  tokenStatus: 'valid' | 'invalid' | 'not-configured';
}

export function ZapMasterBulkSend({ onSendBulk, isLoading, tokenStatus }: ZapMasterBulkSendProps) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<BulkMessage[]>([]);
  const [template, setTemplate] = useState({
    body: '',
    sendSignature: false,
    closeTicket: false,
    userId: '',
    queueId: ''
  });
  const [progress, setProgress] = useState(0);
  const [isSending, setIsSending] = useState(false);

  const sanitizeNumber = (number: string) => {
    return number.replace(/[\s\(\)\-\+]/g, '');
  };

  const validateNumber = (number: string) => {
    const sanitized = sanitizeNumber(number);
    if (!sanitized) return false;
    if (!/^\d+$/.test(sanitized)) return false;
    if (!sanitized.startsWith('55')) return false;
    if (sanitized.length < 10 || sanitized.length > 15) return false;
    return true;
  };

  const addManualContact = () => {
    const newMessage: BulkMessage = {
      id: Date.now().toString(),
      number: '',
      body: template.body,
      userId: template.userId,
      queueId: template.queueId,
      sendSignature: template.sendSignature,
      closeTicket: template.closeTicket,
      type: 'text',
      status: 'pending'
    };
    setMessages([...messages, newMessage]);
  };

  const updateMessage = (id: string, field: keyof BulkMessage, value: any) => {
    setMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, [field]: value } : msg
    ));
  };

  const removeMessage = (id: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== id));
  };

  const importFromCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      const lines = csv.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      const numberIndex = headers.findIndex(h => h.includes('numero') || h.includes('telefone') || h.includes('whatsapp'));
      const nameIndex = headers.findIndex(h => h.includes('nome') || h.includes('contato'));
      const messageIndex = headers.findIndex(h => h.includes('mensagem') || h.includes('corpo') || h.includes('body'));

      if (numberIndex === -1) {
        toast({
          title: "Erro no CSV",
          description: "Coluna de número não encontrada. Use 'numero', 'telefone' ou 'whatsapp'",
          variant: "destructive"
        });
        return;
      }

      const newMessages: BulkMessage[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.trim());
        if (cols.length < headers.length || !cols[numberIndex]) continue;

        const number = sanitizeNumber(cols[numberIndex]);
        if (!validateNumber(number)) continue;

        newMessages.push({
          id: `${Date.now()}-${i}`,
          number,
          contact: nameIndex >= 0 ? cols[nameIndex] : undefined,
          body: messageIndex >= 0 ? cols[messageIndex] : template.body,
          userId: template.userId,
          queueId: template.queueId,
          sendSignature: template.sendSignature,
          closeTicket: template.closeTicket,
          type: 'text',
          status: 'pending'
        });
      }

      setMessages(prev => [...prev, ...newMessages]);
      toast({
        title: "CSV importado",
        description: `${newMessages.length} contatos adicionados`
      });
    };

    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const csvContent = "numero,nome,mensagem\n5585999999999,João Silva,Olá {{nome}}! Sua mensagem personalizada aqui.";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'template-envio-lote.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const validateMessages = () => {
    const invalid = messages.filter(msg => !validateNumber(msg.number) || !msg.body.trim());
    return invalid.length === 0;
  };

  const startBulkSend = async () => {
    if (!validateMessages()) {
      toast({
        title: "Mensagens inválidas",
        description: "Verifique se todos os números e mensagens estão corretos",
        variant: "destructive"
      });
      return;
    }

    setIsSending(true);
    setProgress(0);

    // Simulate bulk sending with progress
    const validMessages = messages.filter(msg => validateNumber(msg.number) && msg.body.trim());
    
    for (let i = 0; i < validMessages.length; i++) {
      const message = validMessages[i];
      
      // Update status to sending
      setMessages(prev => prev.map(msg => 
        msg.id === message.id ? { ...msg, status: 'sending' as const } : msg
      ));

      try {
        // Simulate sending delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Update progress
        setProgress(((i + 1) / validMessages.length) * 100);
        
        // Update status to sent
        setMessages(prev => prev.map(msg => 
          msg.id === message.id ? { ...msg, status: 'sent' as const } : msg
        ));
        
      } catch (error) {
        setMessages(prev => prev.map(msg => 
          msg.id === message.id ? { 
            ...msg, 
            status: 'failed' as const, 
            error: 'Erro no envio' 
          } : msg
        ));
      }
    }

    onSendBulk(validMessages);
    setIsSending(false);
    
    toast({
      title: "Envio em lote concluído",
      description: `${validMessages.length} mensagens processadas`
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pendente</Badge>;
      case 'sending':
        return <Badge variant="outline"><Loader2 className="h-3 w-3 mr-1 animate-spin" />Enviando</Badge>;
      case 'sent':
        return <Badge variant="default" className="bg-success text-success-foreground">Enviado</Badge>;
      case 'failed':
        return <Badge variant="destructive">Falhou</Badge>;
      default:
        return <Badge variant="secondary">Desconhecido</Badge>;
    }
  };

  const getStats = () => {
    const total = messages.length;
    const pending = messages.filter(m => m.status === 'pending').length;
    const sending = messages.filter(m => m.status === 'sending').length;
    const sent = messages.filter(m => m.status === 'sent').length;
    const failed = messages.filter(m => m.status === 'failed').length;

    return { total, pending, sending, sent, failed };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Total</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-warning" />
            <div className="text-2xl font-bold">{stats.pending}</div>
            <div className="text-sm text-muted-foreground">Pendentes</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Loader2 className="h-8 w-8 mx-auto mb-2 text-primary animate-spin" />
            <div className="text-2xl font-bold">{stats.sending}</div>
            <div className="text-sm text-muted-foreground">Enviando</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-success" />
            <div className="text-2xl font-bold">{stats.sent}</div>
            <div className="text-sm text-muted-foreground">Enviados</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 text-destructive" />
            <div className="text-2xl font-bold">{stats.failed}</div>
            <div className="text-sm text-muted-foreground">Falhas</div>
          </CardContent>
        </Card>
      </div>

      {/* Progress */}
      {isSending && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="font-medium">Progresso do envio:</Label>
                <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Configuração da Mensagem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="template-body">Mensagem Template</Label>
              <Textarea
                id="template-body"
                placeholder="Sua mensagem aqui... Use {{nome}} para personalizar"
                value={template.body}
                onChange={(e) => setTemplate(prev => ({ ...prev, body: e.target.value }))}
                rows={4}
              />
              <div className="text-xs text-muted-foreground">
                Use {`{{nome}}`} para personalizar com o nome do contato
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="template-userId">User ID</Label>
                <Input
                  id="template-userId"
                  placeholder="user123"
                  value={template.userId}
                  onChange={(e) => setTemplate(prev => ({ ...prev, userId: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="template-queueId">Queue ID</Label>
                <Input
                  id="template-queueId"
                  placeholder="queue456"
                  value={template.queueId}
                  onChange={(e) => setTemplate(prev => ({ ...prev, queueId: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="template-signature">Enviar Assinatura</Label>
                  <div className="text-xs text-muted-foreground">
                    Adiciona assinatura padrão
                  </div>
                </div>
                <Switch
                  id="template-signature"
                  checked={template.sendSignature}
                  onCheckedChange={(checked) => setTemplate(prev => ({ ...prev, sendSignature: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="template-close">Encerrar Ticket</Label>
                  <div className="text-xs text-muted-foreground">
                    Fecha ticket automaticamente
                  </div>
                </div>
                <Switch
                  id="template-close"
                  checked={template.closeTicket}
                  onCheckedChange={(checked) => setTemplate(prev => ({ ...prev, closeTicket: checked }))}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="font-medium">Adicionar Contatos:</Label>
              
              <div className="space-y-2">
                <Button onClick={addManualContact} variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Manualmente
                </Button>
                
                <div className="space-y-2">
                  <Input
                    type="file"
                    accept=".csv"
                    onChange={importFromCSV}
                    className="hidden"
                    id="csv-import"
                  />
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => document.getElementById('csv-import')?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Importar CSV
                  </Button>
                </div>
                
                <Button variant="ghost" onClick={downloadTemplate} className="w-full text-xs">
                  <Download className="h-3 w-3 mr-2" />
                  Baixar Template CSV
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Messages List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Lista de Mensagens ({messages.length})</CardTitle>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => setMessages([])}
                    variant="outline"
                    size="sm"
                    disabled={messages.length === 0}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Limpar
                  </Button>
                  <Button
                    onClick={startBulkSend}
                    disabled={tokenStatus !== 'valid' || messages.length === 0 || isSending}
                    size="sm"
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    Enviar Lote
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {tokenStatus !== 'valid' && (
                <Alert className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Configure o token de acesso antes de enviar mensagens em lote.
                  </AlertDescription>
                </Alert>
              )}

              <ScrollArea className="h-[600px]">
                {messages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhuma mensagem adicionada</p>
                    <p className="text-sm">Adicione contatos manualmente ou importe um CSV</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((message, index) => (
                      <div key={message.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">#{index + 1}</Badge>
                            {getStatusBadge(message.status)}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeMessage(message.id)}
                            disabled={message.status === 'sending'}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label className="text-xs">Número *</Label>
                            <Input
                              placeholder="558599999999"
                              value={message.number}
                              onChange={(e) => updateMessage(message.id, 'number', sanitizeNumber(e.target.value))}
                              className={!validateNumber(message.number) && message.number ? 'border-destructive' : ''}
                              disabled={message.status === 'sending' || message.status === 'sent'}
                            />
                            {!validateNumber(message.number) && message.number && (
                              <div className="text-xs text-destructive">Número inválido</div>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs">Contato</Label>
                            <Input
                              placeholder="Nome do contato"
                              value={message.contact || ''}
                              onChange={(e) => updateMessage(message.id, 'contact', e.target.value)}
                              disabled={message.status === 'sending' || message.status === 'sent'}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs">Mensagem *</Label>
                          <Textarea
                            placeholder="Sua mensagem aqui..."
                            value={message.body}
                            onChange={(e) => updateMessage(message.id, 'body', e.target.value)}
                            rows={2}
                            disabled={message.status === 'sending' || message.status === 'sent'}
                          />
                        </div>

                        {message.error && (
                          <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{message.error}</AlertDescription>
                          </Alert>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}