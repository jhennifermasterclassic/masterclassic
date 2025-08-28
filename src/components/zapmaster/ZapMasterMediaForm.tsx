import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Copy, Send, Upload, X, Eye, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface ZapMasterMediaFormProps {
  onSend: (data: any) => void;
  isLoading: boolean;
  disabled: boolean;
}

export function ZapMasterMediaForm({ onSend, isLoading, disabled }: ZapMasterMediaFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    number: '',
    body: '',
    userId: '',
    queueId: '',
    sendSignature: false,
    closeTicket: false
  });
  const [files, setFiles] = useState<FileList | null>(null);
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

  const validateFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return 'Pelo menos um arquivo é obrigatório';
    
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'video/mp4', 'video/avi', 'video/mov', 'audio/mp3', 'audio/wav'
    ];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (!allowedTypes.includes(file.type)) {
        return `Tipo de arquivo não suportado: ${file.name}`;
      }
      if (file.size > 16 * 1024 * 1024) { // 16MB limit
        return `Arquivo muito grande: ${file.name} (máximo 16MB)`;
      }
    }

    return '';
  };

  const handleNumberChange = (value: string) => {
    const sanitized = sanitizeNumber(value);
    setFormData(prev => ({ ...prev, number: sanitized }));
    
    const error = validateNumber(sanitized);
    setErrors(prev => ({ ...prev, number: error }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    setFiles(fileList);
    
    const error = validateFiles(fileList);
    setErrors(prev => ({ ...prev, files: error }));
  };

  const removeFile = (index: number) => {
    if (!files) return;
    
    const dt = new DataTransfer();
    for (let i = 0; i < files.length; i++) {
      if (i !== index) {
        dt.items.add(files[i]);
      }
    }
    setFiles(dt.files);
    
    const error = validateFiles(dt.files);
    setErrors(prev => ({ ...prev, files: error }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    const numberError = validateNumber(formData.number);
    if (numberError) newErrors.number = numberError;
    
    const filesError = validateFiles(files);
    if (filesError) newErrors.files = filesError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSend = () => {
    if (!validateForm()) return;
    onSend({
      ...formData,
      number: sanitizeNumber(formData.number),
      medias: files
    });
  };

  const generateCurl = () => {
    const token = localStorage.getItem('zapmaster_token');
    const fileNames = files ? Array.from(files).map(f => f.name).join(', ') : 'arquivo.jpg';

    return `curl -X POST "https://api.atendimento.masterclassic.com.br/api/messages/send" \\
 -H "Authorization: Bearer ${token ? '****' + token.slice(-4) : 'SEU_TOKEN'}" \\
 -F "number=${sanitizeNumber(formData.number)}" \\
 -F "body=${formData.body}" \\
 -F "userId=${formData.userId}" \\
 -F "queueId=${formData.queueId}" \\
 -F "medias=@/caminho/${fileNames.split(', ')[0] || 'arquivo.jpg'}" \\
 -F "sendSignature=${formData.sendSignature}" \\
 -F "closeTicket=${formData.closeTicket}"`;
  };

  const loadExample = (type: string) => {
    const examples = {
      default: {
        number: '5585999999999',
        body: 'Segue o arquivo solicitado em anexo.',
        userId: '',
        queueId: '',
        sendSignature: true,
        closeTicket: false
      },
      noMessage: {
        number: '5585999999999',
        body: '',
        userId: 'user123',
        queueId: 'queue456',
        sendSignature: false,
        closeTicket: false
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

      {/* File Upload */}
      <div className="space-y-2">
        <Label htmlFor="medias">Arquivos de Mídia *</Label>
        <div className="space-y-2">
          <Input
            id="medias"
            type="file"
            multiple
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
            onChange={handleFileChange}
            className={errors.files ? 'border-destructive' : ''}
          />
          {errors.files ? (
            <div className="flex items-center space-x-1 text-destructive text-sm">
              <AlertCircle className="h-3 w-3" />
              <span>{errors.files}</span>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground">
              Suportados: Imagens, vídeos, áudios, PDF, DOC, DOCX (máx. 16MB por arquivo)
            </div>
          )}
        </div>

        {/* File Preview */}
        {files && files.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm">Arquivos selecionados:</Label>
            <div className="space-y-1">
              {Array.from(files).map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-muted p-2 rounded-md">
                  <div className="flex items-center space-x-2">
                    <Upload className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{file.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(file.size / 1024 / 1024).toFixed(1)} MB)
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Message Body (Optional) */}
      <div className="space-y-2">
        <Label htmlFor="body">Mensagem (Opcional)</Label>
        <Textarea
          id="body"
          placeholder="Mensagem opcional para acompanhar a mídia..."
          value={formData.body}
          onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
          rows={3}
        />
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
                Com mensagem
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadExample('noMessage')}>
                Apenas mídia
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
          Enviar Mídia
        </Button>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="icon">
              <Eye className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Preview dos Dados</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">FormData:</Label>
                <pre className="text-xs bg-muted p-4 rounded-md overflow-auto max-h-40 mt-2">
{`number=${sanitizeNumber(formData.number)}
body=${formData.body}
userId=${formData.userId}
queueId=${formData.queueId}
sendSignature=${formData.sendSignature}
closeTicket=${formData.closeTicket}
medias=${files ? Array.from(files).map(f => f.name).join(', ') : '(nenhum arquivo)'}`}
                </pre>
              </div>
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