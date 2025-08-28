import { useState, useEffect } from "react";
import { Bot, Send, Sparkles, X, Minimize2, Settings, Key, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { openaiService, OpenAIMessage } from "@/services/openai-api";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
  actions?: Array<{
    label: string;
    action: string;
  }>;
}

const systemPrompt = `Você é o MC Copilot, um assistente inteligente da Master Classic.
Você ajuda usuários com:
- Análise de dados e relatórios
- Status de integrações e sistemas
- Resumos de tickets e chamados
- Sugestões de otimização
- Suporte técnico básico

Seja sempre útil, profissional e específico. Use português brasileiro e responda de forma clara e concisa.`;

const welcomeMessage: Message = {
  id: "welcome",
  type: "assistant",
  content: "Olá! Sou o MC Copilot, seu assistente inteligente da Master Classic. Como posso ajudá-lo hoje?",
  timestamp: new Date(),
  actions: [
    { label: "Listar repasses pendentes", action: "list-pending-payments" },
    { label: "Resumir tickets da semana", action: "summarize-tickets" },
    { label: "Status das integrações", action: "integration-status" },
  ]
};

interface MCCopilotProps {
  isOpen?: boolean;
  onToggle?: () => void;
  floating?: boolean;
}

export function MCCopilot({ isOpen = false, onToggle, floating = false }: MCCopilotProps) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [apiKey, setApiKey] = useState("");

  // Verificar configuração ao carregar
  useEffect(() => {
    const savedKey = openaiService.getApiKey();
    if (savedKey) {
      setApiKey(savedKey);
      setIsConfigured(true);
    }
  }, []);

  // Configurar API key
  const configureApi = () => {
    if (apiKey.trim()) {
      openaiService.setApiKey(apiKey.trim());
      setIsConfigured(true);
      setShowConfig(false);
              toast({
          title: "API configurada!",
          description: "MC Copilot agora está conectado ao OpenAI",
        });
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user", 
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      // Preparar mensagens para a API
      const apiMessages: OpenAIMessage[] = messages
        .filter(msg => msg.type === 'user' || msg.type === 'assistant')
        .map(msg => ({
          role: msg.type === 'user' ? 'user' : 'assistant',
          content: msg.content
        }));

      // Adicionar mensagem atual do usuário
      apiMessages.push({
        role: 'user',
        content: input
      });

      // Enviar para OpenAI
      const response = await openaiService.chat(apiMessages, systemPrompt);

      if (response.success && response.content) {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: response.content,
          timestamp: new Date(),
          actions: [
            { label: "Mais detalhes", action: "details" },
            { label: "Executar ação", action: "execute" },
          ]
        };
        setMessages(prev => [...prev, aiResponse]);
      } else {
        // Fallback para resposta simulada
        const fallbackResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: `Entendi! Você disse: "${userMessage.content}". Estou processando sua solicitação...`,
          timestamp: new Date(),
          actions: [
            { label: "Executar ação", action: "execute" },
            { label: "Mais detalhes", action: "details" },
          ]
        };
        setMessages(prev => [...prev, fallbackResponse]);
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: "Desculpe, ocorreu um erro ao processar sua solicitação. Tente novamente.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleActionClick = (action: string) => {
    setInput(`Executar: ${action}`);
  };

  if (floating && !isOpen) {
    return (
      <Button
        onClick={onToggle}
        size="lg"
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-glow bg-gradient-primary hover:shadow-elegant z-50 animate-glow"
      >
        <Bot className="h-6 w-6" />
      </Button>
    );
  }

  const content = (
    <>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
            <Bot className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <span>MC Copilot</span>
            <div className="flex items-center space-x-1 mt-1">
              <Sparkles className="h-3 w-3 text-primary" />
              <span className="text-xs text-muted-foreground">
                {isConfigured ? 'GPT-4o-mini' : 'Configuração necessária'}
              </span>
            </div>
          </div>
        </CardTitle>
        <div className="flex items-center space-x-1">
          <Dialog open={showConfig} onOpenChange={setShowConfig}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Configurar OpenAI API</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="api-key">API Key</Label>
                  <Input
                    id="api-key"
                    type="password"
                    placeholder="sk-..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>
                <Button onClick={configureApi} className="w-full">
                  <Key className="h-4 w-4 mr-2" />
                  Configurar
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          {floating && (
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Minimize2 className="h-4 w-4" />
            </Button>
          )}
          {onToggle && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggle}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col h-96 p-0">
        {!isConfigured && (
          <Alert className="mx-4 mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Configure sua API key do OpenAI para usar o MC Copilot com IA real.
              <Button 
                variant="link" 
                className="p-0 h-auto text-sm"
                onClick={() => setShowConfig(true)}
              >
                Configurar agora
              </Button>
            </AlertDescription>
          </Alert>
        )}
        <ScrollArea className="flex-1 px-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.type === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                    message.type === "user"
                      ? "bg-primary text-primary-foreground ml-4"
                      : "bg-muted mr-4"
                  )}
                >
                  {message.content}
                  {message.actions && message.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {message.actions.map((action, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          className="text-xs h-6"
                          onClick={() => handleActionClick(action.action)}
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-3 py-2 mr-4">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="border-t p-4">
          <div className="flex space-x-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Digite sua pergunta ou comando..."
              className="flex-1"
            />
            <Button onClick={handleSend} size="icon" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex space-x-1">
              <Badge variant="outline" className="text-xs">⌘K</Badge>
              <span className="text-xs text-muted-foreground">para abrir rapidamente</span>
            </div>
            <Badge variant="secondary" className="text-xs">
              <Sparkles className="h-3 w-3 mr-1" />
              {isConfigured ? 'GPT-4o-mini' : 'Mock'}
            </Badge>
          </div>
        </div>
      </CardContent>
    </>
  );

  if (floating) {
    return (
      <Card className="fixed bottom-24 right-6 w-96 shadow-glow z-50 animate-slide-up">
        {content}
      </Card>
    );
  }

  return (
    <Card className="h-[500px] flex flex-col">
      {content}
    </Card>
  );
}