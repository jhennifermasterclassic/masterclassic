import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HelpCircle, ChevronDown, Copy, Code, MessageSquare, Image, Key, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function ZapMasterHelp() {
  const { toast } = useToast();
  const [openSections, setOpenSections] = useState<string[]>([]);

  const toggleSection = (section: string) => {
    setOpenSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copiado para área de transferência` });
  };

  const textExample = `curl -X POST "https://api.atendimento.masterclassic.com.br/api/messages/send" \\
 -H "Authorization: Bearer SEU_TOKEN" \\
 -H "Content-Type: application/json" \\
 -d '{
   "number": "558599999999",
   "body": "Mensagem de teste",
   "userId": "",
   "queueId": "",
   "sendSignature": false,
   "closeTicket": false
 }'`;

  const mediaExample = `curl -X POST "https://api.atendimento.masterclassic.com.br/api/messages/send" \\
 -H "Authorization: Bearer SEU_TOKEN" \\
 -F "number=558599999999" \\
 -F "body=Mensagem com mídia" \\
 -F "userId=" \\
 -F "queueId=" \\
 -F "medias=@/caminho/arquivo.jpg" \\
 -F "sendSignature=true" \\
 -F "closeTicket=false"`;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <HelpCircle className="h-5 w-5" />
          <span>Ajuda & Documentação</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Start */}
        <Collapsible 
          open={openSections.includes('quickstart')} 
          onOpenChange={() => toggleSection('quickstart')}
        >
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0">
              <div className="flex items-center space-x-2">
                <Key className="h-4 w-4" />
                <span className="font-medium">Início Rápido</span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('quickstart') ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 mt-3">
            <div className="text-sm space-y-2">
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">1</Badge>
                <span>Configure o token Bearer em <strong>Configurações → Conexões</strong></span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">2</Badge>
                <span>Insira o número sem máscara (ex.: 558599999999)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">3</Badge>
                <span>Escolha entre aba <strong>Texto</strong> ou <strong>Mídia</strong></span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">4</Badge>
                <span>Clique em <strong>Enviar</strong> e acompanhe nos logs</span>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Number Format */}
        <Collapsible 
          open={openSections.includes('number')} 
          onOpenChange={() => toggleSection('number')}
        >
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4" />
                <span className="font-medium">Formato de Números</span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('number') ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 mt-3">
            <div className="text-sm space-y-3">
              <div>
                <Badge variant="default" className="mb-2">Formato Correto</Badge>
                <p>Código do País + DDD + Número (sem máscara)</p>
                <div className="bg-muted p-2 rounded-md font-mono text-xs mt-1">
                  558599999999
                </div>
              </div>
              <div>
                <Badge variant="destructive" className="mb-2">Formatos Incorretos</Badge>
                <div className="space-y-1 text-xs">
                  <div className="line-through text-muted-foreground">+55 (85) 99999-9999</div>
                  <div className="line-through text-muted-foreground">(85) 99999-9999</div>
                  <div className="line-through text-muted-foreground">85 99999-9999</div>
                </div>
              </div>
              <div className="bg-muted/50 p-3 rounded-md">
                <div className="text-xs font-medium mb-1">Validação automática:</div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• Remove automaticamente (), -, + e espaços</li>
                  <li>• Deve começar com 55 (código do Brasil)</li>
                  <li>• Entre 10 e 15 dígitos totais</li>
                  <li>• Apenas números são aceitos</li>
                </ul>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Text Messages */}
        <Collapsible 
          open={openSections.includes('text')} 
          onOpenChange={() => toggleSection('text')}
        >
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4" />
                <span className="font-medium">Mensagens de Texto</span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('text') ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 mt-3">
            <div className="text-sm space-y-3">
              <div>
                <Badge variant="outline" className="mb-2">Headers</Badge>
                <div className="bg-muted p-2 rounded-md font-mono text-xs">
                  Authorization: Bearer {'<token>'}<br/>
                  Content-Type: application/json
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline">Exemplo cURL</Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => copyToClipboard(textExample, "Exemplo cURL")}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <pre className="bg-muted p-3 rounded-md text-xs overflow-auto">
                  {textExample}
                </pre>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Media Messages */}
        <Collapsible 
          open={openSections.includes('media')} 
          onOpenChange={() => toggleSection('media')}
        >
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0">
              <div className="flex items-center space-x-2">
                <Image className="h-4 w-4" />
                <span className="font-medium">Mensagens com Mídia</span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('media') ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 mt-3">
            <div className="text-sm space-y-3">
              <div>
                <Badge variant="outline" className="mb-2">Tipos Suportados</Badge>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="font-medium">Imagens:</div>
                    <div className="text-muted-foreground">JPG, PNG, GIF, WebP</div>
                  </div>
                  <div>
                    <div className="font-medium">Documentos:</div>
                    <div className="text-muted-foreground">PDF, DOC, DOCX</div>
                  </div>
                  <div>
                    <div className="font-medium">Vídeos:</div>
                    <div className="text-muted-foreground">MP4, AVI, MOV</div>
                  </div>
                  <div>
                    <div className="font-medium">Áudios:</div>
                    <div className="text-muted-foreground">MP3, WAV</div>
                  </div>
                </div>
              </div>
              <div>
                <Badge variant="outline" className="mb-2">Headers</Badge>
                <div className="bg-muted p-2 rounded-md font-mono text-xs">
                  Authorization: Bearer {'<token>'}<br/>
                  Content-Type: multipart/form-data
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline">Exemplo cURL</Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => copyToClipboard(mediaExample, "Exemplo cURL")}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <pre className="bg-muted p-3 rounded-md text-xs overflow-auto">
                  {mediaExample}
                </pre>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Error Handling */}
        <Collapsible 
          open={openSections.includes('errors')} 
          onOpenChange={() => toggleSection('errors')}
        >
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">Tratamento de Erros</span>
              </div>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('errors') ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 mt-3">
            <div className="text-sm space-y-3">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant="destructive" className="text-xs">401</Badge>
                  <span>Token inválido ou ausente</span>
                </div>
                <div className="text-xs text-muted-foreground ml-12">
                  Revise o cadastro do token em Configurações → Conexões
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant="destructive" className="text-xs">400</Badge>
                  <span>Campos obrigatórios faltando</span>
                </div>
                <div className="text-xs text-muted-foreground ml-12">
                  Verifique se número e mensagem/mídia estão preenchidos
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant="destructive" className="text-xs">415</Badge>
                  <span>Content-Type incorreto</span>
                </div>
                <div className="text-xs text-muted-foreground ml-12">
                  Use JSON para texto e multipart/form-data para mídia
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant="destructive" className="text-xs">429</Badge>
                  <span>Muitas requisições</span>
                </div>
                <div className="text-xs text-muted-foreground ml-12">
                  Aguarde alguns segundos antes de tentar novamente
                </div>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* API Reference */}
        <div className="bg-muted/50 p-3 rounded-md text-xs">
          <div className="font-medium mb-2">Informações da API:</div>
          <div className="space-y-1 text-muted-foreground">
            <div><strong>Base URL:</strong> https://api.atendimento.masterclassic.com.br</div>
            <div><strong>Endpoint:</strong> POST /api/messages/send</div>
            <div><strong>Autenticação:</strong> Bearer Token</div>
            <div><strong>Rate Limit:</strong> Conforme configuração da conta</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}