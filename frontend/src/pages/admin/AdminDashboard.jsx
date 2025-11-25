import { useEffect } from 'react';
import { Users, Building2, FileText, Activity, TrendingUp, AlertCircle } from 'lucide-react';
import useAdminStore from '../../stores/adminStore';

const AdminDashboard = () => {
  const { statistics, activities, loading, fetchStatistics, fetchActivities } = useAdminStore();

  useEffect(() => {
    fetchStatistics();
    fetchActivities({ limit: 10 });
  }, [fetchStatistics, fetchActivities]);

  const statCards = [
    {
      title: 'Total de Usuários',
      value: statistics?.totalUsers || 0,
      icon: Users,
      color: 'bg-blue-500',
      trend: statistics?.usersTrend || 0,
    },
    {
      title: 'Total de Tenants',
      value: statistics?.totalTenants || 0,
      icon: Building2,
      color: 'bg-purple-500',
      trend: statistics?.tenantsTrend || 0,
    },
    {
      title: 'Documentos',
      value: statistics?.totalDocuments || 0,
      icon: FileText,
      color: 'bg-green-500',
      trend: statistics?.documentsTrend || 0,
    },
    {
      title: 'Atividades Hoje',
      value: statistics?.todayActivities || 0,
      icon: Activity,
      color: 'bg-orange-500',
      trend: statistics?.activitiesTrend || 0,
    },
  ];

  const getActivityIcon = (action) => {
    switch (action) {
      case 'login':
        return '🔐';
      case 'upload':
        return '📤';
      case 'delete':
        return '🗑️';
      case 'update':
        return '✏️';
      default:
        return '📝';
    }
  };

  if (loading && !statistics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Admin</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Visão geral do sistema DocMind
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {card.value.toLocaleString('pt-BR')}
                  </p>
                  {card.trend !== 0 && (
                    <div className="flex items-center mt-2">
                      <TrendingUp
                        className={`w-4 h-4 ${
                          card.trend > 0 ? 'text-green-500' : 'text-red-500'
                        } ${card.trend < 0 ? 'rotate-180' : ''}`}
                      />
                      <span
                        className={`text-sm ml-1 ${
                          card.trend > 0 ? 'text-green-500' : 'text-red-500'
                        }`}
                      >
                        {Math.abs(card.trend)}%
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                        vs. mês anterior
                      </span>
                    </div>
                  )}
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Atividades Recentes
          </h2>
          <div className="space-y-4">
            {activities && activities.length > 0 ? (
              activities.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0"
                >
                  <span className="text-2xl">{getActivityIcon(activity.action)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.userName || 'Usuário Desconhecido'}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {new Date(activity.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                Nenhuma atividade recente
              </p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Status do Sistema
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  API Backend
                </span>
              </div>
              <span className="text-sm text-green-600 dark:text-green-400">Online</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  Banco de Dados
                </span>
              </div>
              <span className="text-sm text-green-600 dark:text-green-400">Online</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  Armazenamento
                </span>
              </div>
              <span className="text-sm text-green-600 dark:text-green-400">
                {statistics?.storageUsed || '0'} GB / {statistics?.storageTotal || '100'} GB
              </span>
            </div>

            {statistics?.systemAlerts && statistics.systemAlerts.length > 0 && (
              <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                      Alertas do Sistema
                    </h3>
                    <ul className="mt-2 space-y-1">
                      {statistics.systemAlerts.map((alert, index) => (
                        <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                          {alert}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
