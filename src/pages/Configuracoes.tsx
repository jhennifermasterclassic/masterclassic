import { useState } from "react";
import { Settings, Building, Globe, Bell, Shield, Palette, Database, Users, Key, Save, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function Configuracoes() {
  const [activeTab, setActiveTab] = useState("empresa");
  const [saving, setSaving] = useState(false);

  // Estados para configurações da empresa
  const [empresaConfig, setEmpresaConfig] = useState({
    nome: "Master Classic",
    cnpj: "12.345.678/0001-90",
    email: "contato@masterclassic.com",
    telefone: "(11) 99999-9999",
    endereco: "Rua das Flores, 123 - São Paulo/SP",
    website: "https://masterclassic.com",
    descricao: "Empresa líder em soluções de seguros e gestão empresarial",
  });

  // Estados para configurações do sistema
  const [sistemaConfig, setSistemaConfig] = useState({
    nomeSistema: "Sistema de Gestão Master Classic",
    versao: "2.1.0",
    timezone: "America/Sao_Paulo",
    idioma: "pt-BR",
    formatoData: "DD/MM/AAAA",
    formatoMoeda: "R$",
  });

  // Estados para notificações
  const [notificacoesConfig, setNotificacoesConfig] = useState({
    emailLeads: true,
    emailVendas: true,
    emailRelatorios: false,
    pushNotificacoes: true,
    smsAlertas: false,
    whatsappNotificacoes: true,
  });

  // Estados para segurança
  const [segurancaConfig, setSegurancaConfig] = useState({
    autenticacao2FA: true,
    sessaoExpiracao: "8h",
    tentativasLogin: 3,
    complexidadeSenha: "alta",
    backupAutomatico: true,
    criptografiaDados: true,
  });

  // Estados para integrações
  const [integracoesConfig, setIntegracoesConfig] = useState({
    apiWhatsapp: "https://api.whatsapp.com",
    apiCRM: "https://api.crm.com",
    webhookURL: "https://webhook.masterclassic.com",
    apiKey: "••••••••••••••••",
    modoTeste: false,
  });

  const handleSave = async (configType: string) => {
    setSaving(true);
    
    try {
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`Configurações ${configType} salvas com sucesso!`);
      
      // Aqui você implementaria a lógica real de salvamento
      // await api.saveConfig(configType, configData);
      
    } catch (error) {
      console.error(`Erro ao salvar configurações ${configType}:`, error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = (configType: string) => {
    if (confirm(`Tem certeza que deseja redefinir as configurações de ${configType}?`)) {
      console.log(`Configurações ${configType} redefinidas`);
      // Aqui você implementaria a lógica de reset
    }
  };

  const tabs = [
    { id: "empresa", name: "Empresa", icon: Building },
    { id: "sistema", name: "Sistema", icon: Settings },
    { id: "notificacoes", name: "Notificações", icon: Bell },
    { id: "seguranca", name: "Segurança", icon: Shield },
    { id: "integracoes", name: "Integrações", icon: Globe },
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Configurações do Sistema</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Gerencie as configurações da empresa e do sistema
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400">
            <RefreshCw className="h-4 w-4 mr-2" />
            Restaurar Padrões
          </Button>
          <Button 
            onClick={() => handleSave(activeTab)} 
            disabled={saving}
            className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </div>
      </div>

      {/* Tabs de Navegação */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-red-600 text-red-600 dark:text-red-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Conteúdo das Tabs */}
      <div className="space-y-6">
        {/* Tab Empresa */}
        {activeTab === "empresa" && (
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Informações da Empresa
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Dados básicos da empresa para uso no sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="nome-empresa" className="text-gray-700 dark:text-gray-300">Nome da Empresa</Label>
                    <Input
                      id="nome-empresa"
                      value={empresaConfig.nome}
                      onChange={(e) => setEmpresaConfig({ ...empresaConfig, nome: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cnpj" className="text-gray-700 dark:text-gray-300">CNPJ</Label>
                    <Input
                      id="cnpj"
                      value={empresaConfig.cnpj}
                      onChange={(e) => setEmpresaConfig({ ...empresaConfig, cnpj: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email-empresa" className="text-gray-700 dark:text-gray-300">Email</Label>
                    <Input
                      id="email-empresa"
                      type="email"
                      value={empresaConfig.email}
                      onChange={(e) => setEmpresaConfig({ ...empresaConfig, email: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="telefone-empresa" className="text-gray-700 dark:text-gray-300">Telefone</Label>
                    <Input
                      id="telefone-empresa"
                      value={empresaConfig.telefone}
                      onChange={(e) => setEmpresaConfig({ ...empresaConfig, telefone: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="endereco" className="text-gray-700 dark:text-gray-300">Endereço</Label>
                  <Input
                    id="endereco"
                    value={empresaConfig.endereco}
                    onChange={(e) => setEmpresaConfig({ ...empresaConfig, endereco: e.target.value })}
                    className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="website" className="text-gray-700 dark:text-gray-300">Website</Label>
                    <Input
                      id="website"
                      value={empresaConfig.website}
                      onChange={(e) => setEmpresaConfig({ ...empresaConfig, website: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="descricao" className="text-gray-700 dark:text-gray-300">Descrição</Label>
                    <Textarea
                      id="descricao"
                      value={empresaConfig.descricao}
                      onChange={(e) => setEmpresaConfig({ ...empresaConfig, descricao: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab Sistema */}
        {activeTab === "sistema" && (
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Configurações do Sistema
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Configurações gerais do sistema e comportamento
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="nome-sistema" className="text-gray-700 dark:text-gray-300">Nome do Sistema</Label>
                    <Input
                      id="nome-sistema"
                      value={sistemaConfig.nomeSistema}
                      onChange={(e) => setSistemaConfig({ ...sistemaConfig, nomeSistema: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="versao" className="text-gray-700 dark:text-gray-300">Versão</Label>
                    <Input
                      id="versao"
                      value={sistemaConfig.versao}
                      disabled
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                    />
                  </div>
                  <div>
                    <Label htmlFor="timezone" className="text-gray-700 dark:text-gray-300">Fuso Horário</Label>
                    <Select value={sistemaConfig.timezone} onValueChange={(value) => setSistemaConfig({ ...sistemaConfig, timezone: value })}>
                      <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                        <SelectItem value="America/Sao_Paulo" className="text-gray-900 dark:text-white">São Paulo (GMT-3)</SelectItem>
                        <SelectItem value="America/Manaus" className="text-gray-900 dark:text-white">Manaus (GMT-4)</SelectItem>
                        <SelectItem value="America/Belem" className="text-gray-900 dark:text-white">Belém (GMT-3)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="idioma" className="text-gray-700 dark:text-gray-300">Idioma</Label>
                    <Select value={sistemaConfig.idioma} onValueChange={(value) => setSistemaConfig({ ...sistemaConfig, idioma: value })}>
                      <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                        <SelectItem value="pt-BR" className="text-gray-900 dark:text-white">Português (Brasil)</SelectItem>
                        <SelectItem value="en-US" className="text-gray-900 dark:text-white">English (US)</SelectItem>
                        <SelectItem value="es-ES" className="text-gray-900 dark:text-white">Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab Notificações */}
        {activeTab === "notificacoes" && (
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Configurações de Notificações
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Gerencie como e quando receber notificações
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-700 dark:text-gray-300">Notificações por Email - Novos Leads</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Receber email quando novos leads forem criados</p>
                    </div>
                    <Switch
                      checked={notificacoesConfig.emailLeads}
                      onCheckedChange={(checked) => setNotificacoesConfig({ ...notificacoesConfig, emailLeads: checked })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-700 dark:text-gray-300">Notificações por Email - Vendas</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Receber email quando vendas forem realizadas</p>
                    </div>
                    <Switch
                      checked={notificacoesConfig.emailVendas}
                      onCheckedChange={(checked) => setNotificacoesConfig({ ...notificacoesConfig, emailVendas: checked })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-700 dark:text-gray-300">Notificações Push</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Receber notificações push no navegador</p>
                    </div>
                    <Switch
                      checked={notificacoesConfig.pushNotificacoes}
                      onCheckedChange={(checked) => setNotificacoesConfig({ ...notificacoesConfig, pushNotificacoes: checked })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-700 dark:text-gray-300">Notificações WhatsApp</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Receber notificações via WhatsApp</p>
                    </div>
                    <Switch
                      checked={notificacoesConfig.whatsappNotificacoes}
                      onCheckedChange={(checked) => setNotificacoesConfig({ ...notificacoesConfig, whatsappNotificacoes: checked })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab Segurança */}
        {activeTab === "seguranca" && (
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Configurações de Segurança
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Configurações de segurança e autenticação
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-700 dark:text-gray-300">Autenticação 2FA</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Requer código de verificação em dois fatores</p>
                    </div>
                    <Switch
                      checked={segurancaConfig.autenticacao2FA}
                      onCheckedChange={(checked) => setSegurancaConfig({ ...segurancaConfig, autenticacao2FA: checked })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-700 dark:text-gray-300">Backup Automático</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Realizar backup automático dos dados</p>
                    </div>
                    <Switch
                      checked={segurancaConfig.backupAutomatico}
                      onCheckedChange={(checked) => setSegurancaConfig({ ...segurancaConfig, backupAutomatico: checked })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-700 dark:text-gray-300">Criptografia de Dados</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Criptografar dados sensíveis</p>
                    </div>
                    <Switch
                      checked={segurancaConfig.criptografiaDados}
                      onCheckedChange={(checked) => setSegurancaConfig({ ...segurancaConfig, criptografiaDados: checked })}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sessao-expiracao" className="text-gray-700 dark:text-gray-300">Expiração da Sessão</Label>
                    <Select value={segurancaConfig.sessaoExpiracao} onValueChange={(value) => setSegurancaConfig({ ...segurancaConfig, sessaoExpiracao: value })}>
                      <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                        <SelectItem value="1h" className="text-gray-900 dark:text-white">1 hora</SelectItem>
                        <SelectItem value="4h" className="text-gray-900 dark:text-white">4 horas</SelectItem>
                        <SelectItem value="8h" className="text-gray-900 dark:text-white">8 horas</SelectItem>
                        <SelectItem value="24h" className="text-gray-900 dark:text-white">24 horas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="tentativas-login" className="text-gray-700 dark:text-gray-300">Tentativas de Login</Label>
                    <Select value={segurancaConfig.tentativasLogin.toString()} onValueChange={(value) => setSegurancaConfig({ ...segurancaConfig, tentativasLogin: parseInt(value) })}>
                      <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                        <SelectItem value="3" className="text-gray-900 dark:text-white">3 tentativas</SelectItem>
                        <SelectItem value="5" className="text-gray-900 dark:text-white">5 tentativas</SelectItem>
                        <SelectItem value="10" className="text-gray-900 dark:text-white">10 tentativas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab Integrações */}
        {activeTab === "integracoes" && (
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Configurações de Integrações
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Configurações de APIs e serviços externos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="api-whatsapp" className="text-gray-700 dark:text-gray-300">API WhatsApp</Label>
                    <Input
                      id="api-whatsapp"
                      value={integracoesConfig.apiWhatsapp}
                      onChange={(e) => setIntegracoesConfig({ ...integracoesConfig, apiWhatsapp: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="api-crm" className="text-gray-700 dark:text-gray-300">API CRM</Label>
                    <Input
                      id="api-crm"
                      value={integracoesConfig.apiCRM}
                      onChange={(e) => setIntegracoesConfig({ ...integracoesConfig, apiCRM: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="webhook-url" className="text-gray-700 dark:text-gray-300">URL do Webhook</Label>
                    <Input
                      id="webhook-url"
                      value={integracoesConfig.webhookURL}
                      onChange={(e) => setIntegracoesConfig({ ...integracoesConfig, webhookURL: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="api-key" className="text-gray-700 dark:text-gray-300">API Key</Label>
                    <Input
                      id="api-key"
                      type="password"
                      value={integracoesConfig.apiKey}
                      onChange={(e) => setIntegracoesConfig({ ...integracoesConfig, apiKey: e.target.value })}
                      className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-gray-700 dark:text-gray-300">Modo Teste</Label>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Ativar modo de teste para integrações</p>
                  </div>
                  <Switch
                    checked={integracoesConfig.modoTeste}
                    onCheckedChange={(checked) => setIntegracoesConfig({ ...integracoesConfig, modoTeste: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}