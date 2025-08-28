import { useState } from "react";
import { BarChart3, Download, Filter, Calendar, TrendingUp, Users, DollarSign, FileText, PieChart, LineChart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Relatorios() {
  const [selectedPeriod, setSelectedPeriod] = useState("30d");
  const [selectedReport, setSelectedReport] = useState("crm");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const reportTypes = [
    { id: "crm", name: "CRM e Leads", icon: Users, description: "Análise de leads e conversões" },
    { id: "comercial", name: "Comercial", icon: DollarSign, description: "Vendas e receita" },
    { id: "site", name: "Site e Tráfego", icon: BarChart3, description: "Métricas de visitantes" },
    { id: "zapmaster", name: "WhatsApp", icon: FileText, description: "Atividade de mensagens" },
  ];

  const periods = [
    { value: "7d", label: "Últimos 7 dias" },
    { value: "30d", label: "Últimos 30 dias" },
    { value: "90d", label: "Últimos 90 dias" },
    { value: "1y", label: "Último ano" },
    { value: "custom", label: "Período personalizado" },
  ];

  const mockData = {
    crm: {
      totalLeads: 156,
      conversionRate: 23.5,
      avgResponseTime: "2.3h",
      topSources: ["Site", "LinkedIn", "Indicação"],
      leadsByStatus: [
        { status: "Novo", count: 45, percentage: 28.8 },
        { status: "Em Contato", count: 38, percentage: 24.4 },
        { status: "Qualificado", count: 32, percentage: 20.5 },
        { status: "Convertido", count: 25, percentage: 16.0 },
        { status: "Perdido", count: 16, percentage: 10.3 },
      ],
    },
    comercial: {
      totalSales: 89,
      totalRevenue: 125000,
      avgTicket: 1404,
      topProducts: ["Seguro Auto", "Seguro Residencial", "Seguro Vida"],
      salesByMonth: [
        { month: "Jan", sales: 12, revenue: 18000 },
        { month: "Fev", sales: 15, revenue: 22500 },
        { month: "Mar", sales: 18, revenue: 27000 },
        { month: "Abr", sales: 22, revenue: 33000 },
        { month: "Mai", sales: 25, revenue: 37500 },
      ],
    },
  };

  const handleExport = (format: string) => {
    console.log(`Exportando relatório ${selectedReport} em ${format}`);
    // Aqui você implementaria a lógica de exportação real
  };

  const handleGenerateReport = () => {
    console.log(`Gerando relatório ${selectedReport} para o período ${selectedPeriod}`);
    // Aqui você implementaria a geração real do relatório
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Relatórios e Análises</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Visualize métricas importantes e gere relatórios detalhados
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button onClick={handleGenerateReport} className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700">
            <BarChart3 className="h-4 w-4 mr-2" />
            Gerar Relatório
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros do Relatório
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-gray-700 dark:text-gray-300">Tipo de Relatório</Label>
              <Select value={selectedReport} onValueChange={setSelectedReport}>
                <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                  {reportTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id} className="text-gray-900 dark:text-white">
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-gray-700 dark:text-gray-300">Período</Label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                  {periods.map((period) => (
                    <SelectItem key={period.value} value={period.value} className="text-gray-900 dark:text-white">
                      {period.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-700 dark:text-gray-300">Data Inicial</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <Label className="text-gray-700 dark:text-gray-300">Data Final</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="mt-1 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total de Leads</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{mockData.crm.totalLeads}</p>
              </div>
              <Users className="h-8 w-8 text-red-600" />
            </div>
            <div className="mt-2">
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                +12% vs mês anterior
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Taxa de Conversão</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{mockData.crm.conversionRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2">
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                +5.2% vs mês anterior
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total de Vendas</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{mockData.comercial.totalSales}</p>
              </div>
              <DollarSign className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="mt-2">
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                +18% vs mês anterior
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Receita Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  R$ {(mockData.comercial.totalRevenue / 1000).toFixed(0)}k
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2">
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                +22% vs mês anterior
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos e Análises */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads por Status */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Leads por Status</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              Distribuição dos leads por status atual
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockData.crm.leadsByStatus.map((item) => (
                <div key={item.status} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-gray-700 dark:text-gray-300">{item.status}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-900 dark:text-white font-medium">{item.count}</span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Vendas por Mês */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Vendas por Mês</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">
              Evolução das vendas nos últimos meses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockData.comercial.salesByMonth.map((item) => (
                <div key={item.month} className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">{item.month}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-900 dark:text-white">{item.sales} vendas</span>
                    <span className="text-gray-500 dark:text-gray-400">
                      R$ {(item.revenue / 1000).toFixed(0)}k
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ações de Exportação */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-gray-900 dark:text-white">Exportar Relatório</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Escolha o formato para exportar os dados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              onClick={() => handleExport('pdf')}
              className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
            >
              <FileText className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleExport('excel')}
              className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
            >
              <Download className="h-4 w-4 mr-2" />
              Excel
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleExport('csv')}
              className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
            >
              <FileText className="h-4 w-4 mr-2" />
              CSV
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleExport('json')}
              className="border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400"
            >
              <FileText className="h-4 w-4 mr-2" />
              JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
