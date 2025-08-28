import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Clock, AlertTriangle } from "lucide-react";

interface ZapMasterStatsProps {
  stats: {
    totalSent: number;
    successRate: number;
    failures: number;
    avgLatency: number;
  };
}

export function ZapMasterStats({ stats }: ZapMasterStatsProps) {
  const formatLatency = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Enviados Hoje</CardTitle>
          <TrendingUp className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">{stats.totalSent}</div>
          <p className="text-xs text-muted-foreground">
            {stats.totalSent > 0 ? 'mensagens processadas' : 'nenhuma mensagem enviada'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Taxa de Sucesso</CardTitle>
          <TrendingUp className={`h-4 w-4 ${stats.successRate >= 90 ? 'text-success' : stats.successRate >= 70 ? 'text-warning' : 'text-destructive'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${stats.successRate >= 90 ? 'text-success' : stats.successRate >= 70 ? 'text-warning' : 'text-destructive'}`}>
            {stats.totalSent > 0 ? `${Math.round(stats.successRate)}%` : '0%'}
          </div>
          <p className="text-xs text-muted-foregroup">
            {stats.totalSent > 0 ? `${stats.totalSent - stats.failures} sucessos de ${stats.totalSent}` : 'aguardando envios'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Falhas</CardTitle>
          <AlertTriangle className={`h-4 w-4 ${stats.failures > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${stats.failures > 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {stats.failures}
          </div>
          <p className="text-xs text-muted-foreground">
            {stats.failures > 0 ? 'mensagens com erro' : 'nenhuma falha registrada'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Latência Média</CardTitle>
          <Clock className={`h-4 w-4 ${stats.avgLatency < 1000 ? 'text-success' : stats.avgLatency < 3000 ? 'text-warning' : 'text-destructive'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${stats.avgLatency < 1000 ? 'text-success' : stats.avgLatency < 3000 ? 'text-warning' : 'text-destructive'}`}>
            {stats.totalSent > 0 ? formatLatency(stats.avgLatency) : '0ms'}
          </div>
          <p className="text-xs text-muted-foreground">
            {stats.avgLatency < 1000 ? 'resposta rápida' : stats.avgLatency < 3000 ? 'resposta normal' : 'resposta lenta'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}