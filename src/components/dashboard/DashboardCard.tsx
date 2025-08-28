import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  badge?: {
    text: string;
    variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
  };
  className?: string;
  children?: ReactNode;
}

export function DashboardCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  badge,
  className,
  children,
}: DashboardCardProps) {
  return (
    <Card className={cn("relative overflow-hidden bg-gradient-card shadow-card hover:shadow-elegant transition-all duration-300", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex items-center space-x-2">
          {badge && (
            <Badge variant={badge.variant || "secondary"} className="text-xs">
              {badge.text}
            </Badge>
          )}
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-primary">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div className="flex items-center space-x-1 mt-2">
            <span
              className={cn(
                "text-xs font-medium",
                trend.positive
                  ? "text-success"
                  : trend.positive === false
                  ? "text-destructive"
                  : "text-muted-foreground"
              )}
            >
              {trend.positive !== undefined && (trend.positive ? "+" : "")}
              {trend.value}%
            </span>
            <span className="text-xs text-muted-foreground">{trend.label}</span>
          </div>
        )}
        {children}
      </CardContent>
    </Card>
  );
}