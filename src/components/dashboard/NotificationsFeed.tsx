import { useState } from "react";
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  X,
  Bell,
  Zap,
  Globe,
  DollarSign
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: "error" | "warning" | "success" | "info";
  title: string;
  message: string;
  timestamp: Date;
  module: "site" | "zapmaster" | "typebot" | "carteira" | "integracoes" | "crm";
  read: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "success",
    title: "CRM Atualizado",
    message: "15 novos leads foram importados do webhook",
    timestamp: new Date(Date.now() - 5 * 60000),
    module: "crm",
    read: false,
  },
  {
    id: "2", 
    type: "warning",
    title: "ZapMaster Instável",
    message: "Conexão com WhatsApp apresentando instabilidade",
    timestamp: new Date(Date.now() - 15 * 60000),
    module: "zapmaster",
    read: false,
  },
  {
    id: "3",
    type: "error",
    title: "Falha na Integração",
    message: "Erro na sincronização com sistema externo",
    timestamp: new Date(Date.now() - 30 * 60000),
    module: "integracoes",
    read: true,
  },
];

const moduleIcons = {
  site: Globe,
  zapmaster: Zap,
  typebot: Bell,
  carteira: DollarSign,
  integracoes: Bell,
  crm: CheckCircle, // Add missing CRM icon
};

const typeColors = {
  error: "text-destructive",
  warning: "text-warning", 
  success: "text-success",
  info: "text-primary",
};

const typeBadges = {
  error: "destructive" as const,
  warning: "warning" as const,
  success: "success" as const, 
  info: "secondary" as const,
};

export function NotificationsFeed() {
  const [notifications, setNotifications] = useState(mockNotifications);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return "Agora";
    if (minutes < 60) return `${minutes}m atrás`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h atrás`;
    
    const days = Math.floor(hours / 24);
    return `${days}d atrás`;
  };

  return (
    <Card className="h-[400px] flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium flex items-center space-x-2">
          <Bell className="h-4 w-4" />
          <span>Notificações</span>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="text-xs h-5 min-w-5 px-1">
              {unreadCount}
            </Badge>
          )}
        </CardTitle>
        <Button variant="ghost" size="sm" className="text-xs">
          Ver todas
        </Button>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full px-4">
          <div className="space-y-3">
            {notifications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhuma notificação</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const ModuleIcon = moduleIcons[notification.module];
                
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "relative flex items-start space-x-3 p-3 rounded-lg border transition-colors",
                      notification.read 
                        ? "bg-muted/30 border-border/50" 
                        : "bg-card border-primary/20"
                    )}
                  >
                    <div className="flex-shrink-0">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center",
                        notification.read ? "bg-muted" : "bg-primary/10"
                      )}>
                        <ModuleIcon className={cn(
                          "h-4 w-4",
                          typeColors[notification.type]
                        )} />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium truncate">
                          {notification.title}
                        </p>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            variant={typeBadges[notification.type]} 
                            className="text-xs"
                          >
                            {notification.type}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => removeNotification(notification.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(notification.timestamp)}
                        </span>
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-6"
                            onClick={() => markAsRead(notification.id)}
                          >
                            Marcar como lida
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}