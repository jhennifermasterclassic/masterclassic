import { Globe } from "lucide-react";

export function Site() {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="flex-shrink-0 p-4 sm:p-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg shadow-red-600/25">
            <Globe className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              Site
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400">
              CMS e gestão de conteúdo do site
            </p>
          </div>
        </div>
      </div>

      {/* Dashboard do Reportei */}
      <div className="flex-1 w-full">
        <iframe 
          title="Dashboard Reportei" 
          src="https://app.reportei.com/embed/V7aInT5Xlgzfxe51V10HIS8ejEyg0WHa" 
          width="100%" 
          height="100%"
          className="border-0 w-full h-full"
        />
      </div>
    </div>
  );
}