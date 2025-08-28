import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Send, Phone, Clock, CheckCircle, AlertCircle, Paperclip, Image, FileText, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Message {
  id: string;
  number: string;
  contact?: string;
  body: string;
  timestamp: Date;
  direction: 'in' | 'out';
  status: 'delivered' | 'read' | 'pending' | 'failed';
  type: 'text' | 'media';
  mediaUrl?: string;
  queueId?: string;
  userId?: string;
}

interface Conversation {
  number: string;
  contact?: string;
  lastMessage: Message;
  unreadCount: number;
  messages: Message[];
}

interface ZapMasterConversationProps {
  conversation: Conversation;
  onSendMessage: (data: any, type: 'text' | 'media') => void;
  isLoading: boolean;
  disabled: boolean;
}

export function ZapMasterConversation({ conversation, onSendMessage, isLoading, disabled }: ZapMasterConversationProps) {
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [sendSignature, setSendSignature] = useState(false);
  const [closeTicket, setCloseTicket] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation.messages]);

  const handleSend = () => {
    if (!message.trim() && !files) return;

    const messageData = {
      body: message,
      sendSignature,
      closeTicket,
      userId: 'current-user', // This would come from auth context
      queueId: conversation.lastMessage.queueId || ''
    };

    if (files && files.length > 0) {
      onSendMessage({ ...messageData, medias: files }, 'media');
    } else {
      onSendMessage(messageData, 'text');
    }

    setMessage('');
    setFiles(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-3 w-3 text-success" />;
      case 'read':
        return <CheckCircle className="h-3 w-3 text-primary" />;
      case 'pending':
        return <Clock className="h-3 w-3 text-warning animate-pulse" />;
      case 'failed':
        return <AlertCircle className="h-3 w-3 text-destructive" />;
      default:
        return null;
    }
  };

  const maskNumber = (number: string) => {
    return number.replace(/(\d{2})(\d{2})(\d{5})(\d{4})/, '$1$2*****$4');
  };

  const formatMessageTime = (timestamp: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - timestamp.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return format(timestamp, 'HH:mm', { locale: ptBR });
    } else if (diffInHours < 24 * 7) {
      return format(timestamp, 'EEE HH:mm', { locale: ptBR });
    } else {
      return format(timestamp, 'dd/MM/yyyy HH:mm', { locale: ptBR });
    }
  };

  const quickReplies = [
    "Olá! Como posso ajudá-lo?",
    "Obrigado pelo contato!",
    "Vou verificar isso para você.",
    "Em breve retorno com as informações.",
    "Seu pedido foi recebido com sucesso."
  ];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {conversation.contact?.split(' ').map(n => n[0]).join('') || 
                 conversation.number.slice(-4)}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">
                {conversation.contact || 'Contato WhatsApp'}
              </CardTitle>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Phone className="h-3 w-3" />
                <span>{maskNumber(conversation.number)}</span>
                {conversation.unreadCount > 0 && (
                  <Badge variant="default" className="h-5 w-5 p-0 text-xs">
                    {conversation.unreadCount}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {conversation.messages.length} mensagem(s)
            </Badge>
          </div>
        </div>
      </CardHeader>

      <Separator />

      {/* Messages */}
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-[400px] p-4">
          <div className="space-y-4">
            {conversation.messages
              .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
              .map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.direction === 'out' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 space-y-2 ${
                    msg.direction === 'out'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  {msg.type === 'media' && msg.mediaUrl && (
                    <div className="flex items-center space-x-2 text-sm">
                      {msg.mediaUrl.endsWith('.pdf') ? (
                        <FileText className="h-4 w-4" />
                      ) : (
                        <Image className="h-4 w-4" />
                      )}
                      <span>Arquivo anexado</span>
                    </div>
                  )}
                  
                  {msg.body && (
                    <p className="text-sm whitespace-pre-wrap">{msg.body}</p>
                  )}
                  
                  <div className={`flex items-center justify-between text-xs ${
                    msg.direction === 'out' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                  }`}>
                    <span>{formatMessageTime(msg.timestamp)}</span>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(msg.status)}
                      <span className="capitalize">{msg.status}</span>
                    </div>
                  </div>

                  {(msg.queueId || msg.userId) && (
                    <div className="flex space-x-1">
                      {msg.queueId && (
                        <Badge variant="outline" className="text-xs">
                          Q: {msg.queueId}
                        </Badge>
                      )}
                      {msg.userId && (
                        <Badge variant="outline" className="text-xs">
                          U: {msg.userId}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </CardContent>

      <Separator />

      {/* Reply Form */}
      <CardContent className="p-4 space-y-4">
        {/* Quick Replies */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Respostas rápidas:</Label>
          <div className="flex flex-wrap gap-2">
            {quickReplies.map((reply, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => setMessage(reply)}
                className="text-xs"
              >
                {reply}
              </Button>
            ))}
          </div>
        </div>

        {/* File Preview */}
        {files && files.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Arquivos selecionados:</Label>
            <div className="space-y-1">
              {Array.from(files).map((file, index) => (
                <div key={index} className="flex items-center space-x-2 bg-muted p-2 rounded-md">
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm flex-1">{file.name}</span>
                  <span className="text-xs text-muted-foreground">
                    ({(file.size / 1024 / 1024).toFixed(1)} MB)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="space-y-3">
          <Textarea
            placeholder="Digite sua mensagem..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="resize-none"
            rows={3}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />

          {/* File Input */}
          <Input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
            onChange={(e) => setFiles(e.target.files)}
            className="hidden"
          />
        </div>

        {/* Options */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <Switch
                id="sendSignature"
                checked={sendSignature}
                onCheckedChange={setSendSignature}
              />
              <Label htmlFor="sendSignature">Assinatura</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="closeTicket"
                checked={closeTicket}
                onCheckedChange={setCloseTicket}
              />
              <Label htmlFor="closeTicket">Encerrar</Label>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip className="h-4 w-4" />
            </Button>

            <Button
              onClick={handleSend}
              disabled={disabled || isLoading || (!message.trim() && !files)}
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Enviar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}