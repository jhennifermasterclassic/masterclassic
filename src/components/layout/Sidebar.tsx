import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Globe,
  MessageSquare,
  Users,
  ShoppingCart,
  Bell,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  User,
  Building
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "../../hooks/use-theme";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: BarChart3,
    description: "Visão geral do sistema",
  },
  {
    title: "CRM",
    url: "/crm",
    icon: Building,
    description: "Gestão de leads e clientes",
  },
  {
    title: "Site",
    url: "/site",
    icon: Globe,
    description: "Visualização do site",
  },
  {
    title: "ZapMaster",
    url: "/zapmaster",
    icon: MessageSquare,
    description: "Gestão de WhatsApp",
  },
  {
    title: "Comercial",
    url: "/comercial",
    icon: ShoppingCart,
    description: "Gestão comercial",
  },
  {
    title: "Integrações",
    url: "/integracoes",
    icon: Bell,
    description: "Gestão de APIs, webhooks e serviços externos",
  },
  {
    title: "Perfil",
    url: "/perfil",
    icon: User,
    description: "Configurações pessoais e perfil",
  },
  {
    title: "Relatórios",
    url: "/relatorios",
    icon: BarChart3,
    description: "Relatórios e análises do sistema",
  },
  {
    title: "Configurações",
    url: "/configuracoes",
    icon: Settings,
    description: "Configurações do sistema e empresa",
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const isActive = (url: string) => {
    if (url === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(url);
  };

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen);
  };

  // Fechar sidebar mobile ao clicar em um item
  const handleMobileItemClick = () => {
    setMobileOpen(false);
  };

  // Fechar sidebar mobile ao redimensionar para desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleMobile}
          className="border-gray-200 bg-white shadow-md hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={toggleMobile}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] transition-all duration-300 ease-in-out",
        "border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        collapsed ? "w-20" : "w-64",
        "lg:translate-x-0"
      )}>
        <div className="flex h-full flex-col">
          {/* Header do Sidebar */}
          <div className="flex h-16 items-center justify-between border-b border-gray-200 dark:border-gray-800 px-4 bg-white dark:bg-gray-900">
            {!collapsed && (
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Menu
              </h2>
            )}
            
            {/* Botões de controle */}
            <div className="flex items-center space-x-2">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="h-8 w-8 p-0 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </Button>
              
              {/* Collapse Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSidebar}
                className="h-8 w-8 p-0 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 space-y-1 p-4 overflow-y-auto bg-white dark:bg-gray-900">
            {menuItems.map((item) => (
              <NavLink
                key={item.url}
                to={item.url}
                onClick={handleMobileItemClick}
                className={cn(
                  "flex items-center space-x-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  "hover:bg-red-50 hover:text-red-700 hover:border-l-4 hover:border-red-200",
                  "dark:hover:bg-red-900/20 dark:hover:text-red-400 dark:hover:border-red-800",
                  isActive(item.url)
                    ? "bg-red-50 text-red-700 border-l-4 border-red-600 shadow-sm dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
                    : "text-gray-600 dark:text-gray-300"
                )}
              >
                <item.icon className={cn("h-5 w-5 flex-shrink-0", 
                  isActive(item.url) ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"
                )} />
                {!collapsed && (
                  <div className="flex-1 truncate">
                    <div className="font-medium">{item.title}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {item.description}
                    </div>
                  </div>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Footer do Sidebar */}
          <div className="border-t border-gray-200 dark:border-gray-800 p-4 bg-white dark:bg-gray-900">
            <NavLink
              to="/configuracoes"
              onClick={handleMobileItemClick}
              className={cn(
                "flex items-center space-x-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                "hover:bg-gray-50 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300",
                isActive("/configuracoes")
                  ? "bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  : "text-gray-600 dark:text-gray-400"
              )}
            >
              <Settings className="h-5 w-5 flex-shrink-0" />
              {!collapsed && (
                <div className="flex-1 truncate">
                  <div className="font-medium">Configurações</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Sistema
                  </div>
                </div>
              )}
            </NavLink>
          </div>
        </div>
      </aside>
    </>
  );
}