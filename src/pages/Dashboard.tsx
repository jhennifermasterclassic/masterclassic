import { BarChart3, Users, DollarSign, Activity, Package, TrendingUp, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NotificationsFeed } from "@/components/dashboard/NotificationsFeed";

interface DashboardCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: string;
  status?: string;
  badge?: string;
}

function DashboardCard({ title, value, description, icon: Icon, trend, status, badge }: DashboardCardProps) {
  return (
    <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
            <Icon className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
          {trend && (
            <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">{trend}</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">{description}</div>
          {status && (
            <div className="flex items-center space-x-2">
              {status === "Estável" ? (
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              ) : (
                <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              )}
              <span className="text-sm text-gray-600 dark:text-gray-400">{status}</span>
            </div>
          )}
          {badge && (
            <Badge variant="secondary" className="bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
              {badge}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Header Section */}
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-600/25">
              <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                Dashboard
              </h1>
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
                Visão geral do sistema Master Classic
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <DashboardCard
            title="Usuários Ativos"
            value="2,847"
            description="Usuários ativos no sistema"
            icon={Users}
            trend="+12.5%"
          />
          <DashboardCard
            title="Receita Mensal"
            value="R$ 1.2M"
            description="Receita total do mês"
            icon={DollarSign}
            trend="+8.2%"
          />
          <DashboardCard
            title="Uptime Sistema"
            value="98.5%"
            description="Tempo de atividade"
            icon={Activity}
            status="Estável"
          />
          <DashboardCard
            title="Projetos Ativos"
            value="156"
            description="Projetos em andamento"
            icon={Package}
            status="Em Andamento"
          />
        </div>

        {/* AI Assistants Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">MAIA</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Assistente de IA para gestão
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Online</span>
                </div>
                <Badge className="bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  Ativo
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">MC Copilot</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Copilot para operações
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Ativo</span>
                </div>
                <Badge variant="outline" className="border-red-200 text-red-700 dark:border-red-800 dark:text-red-400">
                  Ativo
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity and Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Atividade Recente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 dark:text-white">Novo lead criado</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">2 min atrás</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-400">
                    Ver todas
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notifications */}
          <div className="lg:col-span-1">
            <NotificationsFeed />
          </div>
        </div>
      </div>
    </div>
  );
}