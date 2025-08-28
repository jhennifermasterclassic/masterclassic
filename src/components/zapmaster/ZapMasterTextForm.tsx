import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Copy, Send, CheckCircle, Eye, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface ZapMasterTextFormProps {
  onSend: (data: any) => void;
  isLoading: boolean;
  disabled: boolean;
}

export function ZapMasterTextForm({ onSend, isLoading, disabled }: ZapMasterTextFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    number: '',
    body: '',
    userId: '',
    queueId: '',
    sendSignature: false,
    closeTicket: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sanitizeNumber = (value: string) => {
    return value.replace(/[\s\(\)\-\+]/g, '');
  };

  const validateNumber = (number: string) => {
    const sanitized = sanitizeNumber(number);
    
    if (!sanitized) return 'Número é obrigatório';
    if (!/^\d+$/.test(sanitized)) return 'Número deve conter apenas dígitos';
    if (!sanitized.startsWith('55')) return 'Número deve começar com código do país (55)';
    if (sanitized.length < 10 || sanitized.length > 15) return 'Número deve ter entre 10 e 15 dígitos';
    
    return '';
  };

  const handleNumberChange = (value: string) => {
    const sanitized = sanitizeNumber(value);
    setFormData(prev => ({ ...prev, number: sanitized }));
    
    const error = validateNumber(sanitized);
    setErrors(prev => ({ ...prev, number: error }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    const numberError = validateNumber(formData.number);
    if (numberError) newErrors.number = numberError;
    
    if (!formData.body.trim()) newErrors.body = 'Mensagem é obrigatória';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSend = () => {
    if (!validateForm()) return;
    onSend({
      ...formData,
      number: sanitizeNumber(formData.number)
    });
  };

  const generateCurl = () => {
    const token = localStorage.getItem('zapmaster_token');
    const payload = {
      ...formData,
      number: sanitizeNumber(formData.number)
    };

    return `curl -X POST "https://api.atendimento.masterclassic.com.br/api/messages/send" \\
 -H "Authorization: Bearer ${token ? '****' + token.slice(-4) : 'SEU_TOKEN'}" \\
 -H "Content-Type: application/json" \\
 -d '${JSON.stringify(payload, null, 2)}'`;
  };

  const loadExample = (type: string) => {
    const examples = {
      default: {
        number: '5585999999999',
        body: 'Olá! Esta é uma mensagem de teste enviada via ZapMaster.',
        userId: '',
        queueId: '',
        sendSignature: true,
        closeTicket: false
      },
      noSignature: {
        number: '5585999999999',
        body: 'Mensagem sem assinatura para teste.',
        userId: 'user123',
        queueId: 'queue456',
        sendSignature: false,
        closeTicket: false
      },
      closeTicket: {
        number: '5585999999999',
        body: 'Sua solicitação foi atendida. Este ticket será encerrado automaticamente.',
        userId: 'user123',
        queueId: 'queue456',
        sendSignature: true,
        closeTicket: true
      }
    };

    setFormData(examples[type as keyof typeof examples] || examples.default);
    setErrors({});
  };

  return (
    <div className="space-y-4">
      {/* Number Input with Validation */}
      <div className="space-y-2">
        <Label htmlFor="number">Número do WhatsApp *</Label>
        <Input
          id="number"
          placeholder="558599999999"
          value={formData.number}
          onChange={(e) => handleNumberChange(e.target.value)}
          className={errors.number ? 'border-destructive' : ''}
        />
        {errors.number ? (
          <div className="flex items-center space-x-1 text-destructive text-sm">
            <AlertCircle className="h-3 w-3" />
            <span>{errors.number}</span>
          </div>
        ) : (
          <div className="text-xs text-muted-foreground">
            O número não deve ter máscara ou caracteres especiais. Formato: Código do País + DDD + Número (ex.: 558599999999)
          </div>
        )}
      </div>

      {/* Message Body */}
      <div className="space-y-2">
        <Label htmlFor="body">Mensagem *</Label>
        <Textarea
          id="body"
          placeholder="Digite sua mensagem aqui..."
          value={formData.body}
          onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
          className={errors.body ? 'border-destructive' : ''}
          rows={4}
        />
        {errors.body && (
          <div className="flex items-center space-x-1 text-destructive text-sm">
            <AlertCircle className="h-3 w-3" />
            <span>{errors.body}</span>
          </div>
        )}
      </div>

      {/* Optional Fields */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="userId">ID do Usuário</Label>
          <Input
            id="userId"
            placeholder="user123"
            value={formData.userId}
            onChange={(e) => setFormData(prev => ({ ...prev, userId: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="queueId">ID da Fila</Label>
          <Input
            id="queueId"
            placeholder="queue456"
            value={formData.queueId}
            onChange={(e) => setFormData(prev => ({ ...prev, queueId: e.target.value }))}
          />
        </div>
      </div>

      {/* Switches */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="sendSignature">Enviar Assinatura</Label>
            <div className="text-xs text-muted-foreground">
              Adiciona assinatura padrão à mensagem
            </div>
          </div>
          <Switch
            id="sendSignature"
            checked={formData.sendSignature}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, sendSignature: checked }))}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="closeTicket">Encerrar Ticket</Label>
            <div className="text-xs text-muted-foreground">
              Fecha o ticket automaticamente após envio
            </div>
          </div>
          <Switch
            id="closeTicket"
            checked={formData.closeTicket}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, closeTicket: checked }))}
          />
        </div>
      </div>

      {/* Examples */}
      <Card>
        <CardContent className="pt-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Exemplos rápidos:</Label>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => loadExample('default')}>
                Mensagem padrão
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadExample('noSignature')}>
                Sem assinatura
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadExample('closeTicket')}>
                Encerrar ticket
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex space-x-2">
        <Button
          onClick={handleSend}
          disabled={disabled || isLoading}
          className="flex-1"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Send className="h-4 w-4 mr-2" />
          )}
          Enviar Mensagem
        </Button>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="icon">
              <Eye className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Preview do JSON</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <pre className="text-xs bg-muted p-4 rounded-md overflow-auto max-h-60">
                {JSON.stringify({
                  ...formData,
                  number: sanitizeNumber(formData.number)
                }, null, 2)}
              </pre>
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify({
                    ...formData,
                    number: sanitizeNumber(formData.number)
                  }, null, 2));
                  toast({ title: "JSON copiado para área de transferência" });
                }}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copiar JSON
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="icon">
              <Copy className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Comando cURL</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <pre className="text-xs bg-muted p-4 rounded-md overflow-auto">
                {generateCurl()}
              </pre>
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(generateCurl());
                  toast({ title: "cURL copiado para área de transferência" });
                }}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copiar cURL
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}