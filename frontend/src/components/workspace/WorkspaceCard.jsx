import { Users, Calendar, ChevronRight } from 'lucide-react'

export function WorkspaceCard({ workspace, onClick }) {
  const memberCount = workspace.memberCount || 0
  const createdAt = new Date(workspace.createdAt).toLocaleDateString('pt-BR')

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-500 cursor-pointer transition-all hover:shadow-lg group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {workspace.name}
          </h3>
          {workspace.description && (
            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
              {workspace.description}
            </p>
          )}
        </div>
        <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-primary-500 transition-colors" />
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
        <div className="flex items-center text-sm text-slate-600 dark:text-slate-400">
          <Users className="h-4 w-4 mr-1.5" />
          <span>{memberCount} {memberCount === 1 ? 'membro' : 'membros'}</span>
        </div>
        <div className="flex items-center text-sm text-slate-600 dark:text-slate-400">
          <Calendar className="h-4 w-4 mr-1.5" />
          <span>{createdAt}</span>
        </div>
      </div>

      {/* Owner Badge */}
      {workspace.role === 'owner' && (
        <div className="mt-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-200">
            Proprietário
          </span>
        </div>
      )}
    </div>
  )
}
