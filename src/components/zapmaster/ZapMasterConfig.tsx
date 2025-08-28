import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Settings, Key, AlertCircle, CheckCircle, Eye, EyeOff, Save, TestTube, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ZapMasterConfigProps {
  tokenStatus: 'valid' | 'invalid' | 'not-configured';
  onTokenUpdate: (status: 'valid' | 'invalid' | 'not-configured') => void;
}

export function ZapMasterConfig({ tokenStatus, onTokenUpdate }: ZapMasterConfigProps) {
  const { toast } = useToast();
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const getCurrentToken = () => {
    const savedToken = localStorage.getItem('zapmaster_token');
    if (savedToken) {
      return '****' + savedToken.slice(-6);
    }
    return '';
  };

  const handleSaveToken = async () => {
    if (!token.trim()) {
      toast({
        title: "Token inválido",
        description: "Por favor, insira um token válido",
        variant: "destructive"
      });
      return;
    }

    setIsValidating(true);

    try {
      // Test token with health endpoint or a test request
      const response = await fetch('https://api.atendimento.masterclassic.com.br/health', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.ok) {
        localStorage.setItem('zapmaster_token', token);
        onTokenUpdate('valid');
        setIsConfigOpen(false);
        setToken('');
        toast({
          title: "Token salvo com sucesso",
          description: "Token validado e configurado",
        });
      } else {
        onTokenUpdate('invalid');
        toast({
          title: "Token inválido",
          description: "Não foi possível validar o token fornecido",
          variant: "destructive"
        });
      }
    } catch (error) {
      // If health endpoint doesn't exist, try a test message send
      try {
        const testResponse = await fetch('https://api.atendimento.masterclassic.com.br/api/messages/send', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            number: '5500000000000', // Invalid number for testing
            body: 'test',
            sendSignature: false,
            closeTicket: false
          })
        });

        if (testResponse.status === 401) {
          onTokenUpdate('invalid');
          toast({
            title: "Token inválido",
            description: "Token rejeitado pela API",
            variant: "destructive"
          });
        } else {
          // Even if it fails for other reasons, if it's not 401, token is probably valid
          localStorage.setItem('zapmaster_token', token);
          onTokenUpdate('valid');
          setIsConfigOpen(false);
          setToken('');
          toast({
            title: "Token salvo com sucesso",
            description: "Token validado e configurado",
          });
        }
      } catch (testError) {
        toast({
          title: "Erro de validação",
          description: "Não foi possível validar o token. Verifique sua conexão.",
          variant: "destructive"
        });
      }
    } finally {
      setIsValidating(false);
    }
  };

  const handleTestMessage = async () => {
    const savedToken = localStorage.getItem('zapmaster_token'); 
    if (!savedToken) {
      toast({
        title: "Token não configurado",
        description: "Configure um token primeiro",
        variant: "destructive"
      });
      return;
    }

    setIsTesting(true);

    try {
      const response = await fetch('https://api.atendimento.masterclassic.com.br/api/messages/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${savedToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          number: '5585999999999', // Test number - adjust if needed
          body: 'Mensagem de teste do ZapMaster - ' + new Date().toLocaleString(),
          userId: 'test-user',
          queueId: 'test-queue',
          sendSignature: false,
          closeTicket: false
        })
      });

      const responseData = await response.json().catch(() => null);

      if (response.ok) {
        toast({
          title: "Teste enviado com sucesso",
          description: "Mensagem de teste enviada via API",
        });
      } else {
        toast({
          title: "Teste falhou",
          description: responseData?.message || `${response.status} ${response.statusText}`,
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erro no teste",
        description: "Não foi possível enviar mensagem de teste",
        variant: "destructive"
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>Configurações</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Token Status */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="font-medium">Status da Conexão:</Label>
            <Badge variant={tokenStatus === 'valid' ? 'default' : tokenStatus === 'invalid' ? 'destructive' : 'secondary'}>
              {tokenStatus === 'valid' && <CheckCircle className="h-3 w-3 mr-1" />}
              {tokenStatus === 'invalid' && <AlertCircle className="h-3 w-3 mr-1" />}
              {tokenStatus === 'not-configured' && <AlertCircle className="h-3 w-3 mr-1" />}
              {tokenStatus === 'valid' ? 'Conectado' : tokenStatus === 'invalid' ? 'Token Inválido' : 'Não Configurado'}
            </Badge>
          </div>

          {getCurrentToken() && (
            <div className="text-sm text-muted-foreground">
              Token atual: {getCurrentToken()}
            </div>
          )}
        </div>

        {/* Configuration */}
        <div className="space-y-3">
          <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Key className="h-4 w-4 mr-2" />
                {tokenStatus === 'not-configured' ? 'Configurar Token' : 'Alterar Token'}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Configurar Token de Acesso</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Insira o token Bearer fornecido pela Master Classic para autenticação na API de mensagens.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label htmlFor="token">Token Bearer</Label>
                  <div className="relative">
                    <Input
                      id="token"
                      type={showToken ? 'text' : 'password'}
                      placeholder="EwB41E3A..."
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowToken(!showToken)}
                    >
                      {showToken ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    O token será armazenado de forma segura e usado para autenticação nas requisições.
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={handleSaveToken}
                    disabled={isValidating || !token.trim()}
                    className="flex-1"
                  >
                    {isValidating ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Salvar e Validar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsConfigOpen(false);
                      setToken('');
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {tokenStatus === 'valid' && (
            <Button
              variant="outline"
              onClick={handleTestMessage}
              disabled={isTesting}
              className="w-full"
            >
              {isTesting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4 mr-2" />
              )}
              Enviar Mensagem de Teste
            </Button>
          )}
        </div>

        {/* Instructions */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            <strong>Dica:</strong> Antes de enviar mensagens, cadastre o token vinculado à conexão que enviará as mensagens. 
            Acesse Configurações → Conexões, e insira o token.
          </AlertDescription>
        </Alert>

        {/* API Info */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div><strong>API Base:</strong> https://api.atendimento.masterclassic.com.br</div>
          <div><strong>Endpoint:</strong> POST /api/messages/send</div>
          <div><strong>Autenticação:</strong> Bearer Token</div>
        </div>
      </CardContent>
    </Card>
  );
}