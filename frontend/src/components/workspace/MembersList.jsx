import { useEffect, useState } from 'react'
import { UserPlus, Crown, Shield, User, MoreVertical, Trash2 } from 'lucide-react'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { Button } from '../ui/Button'
import { InviteModal } from './InviteModal'

const ROLE_ICONS = {
  owner: Crown,
  admin: Shield,
  member: User,
}

const ROLE_LABELS = {
  owner: 'Proprietário',
  admin: 'Administrador',
  member: 'Membro',
}

const ROLE_COLORS = {
  owner: 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30',
  admin: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30',
  member: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800',
}

export function MembersList({ workspaceId }) {
  const { members, fetchMembers, removeMember } = useWorkspaceStore()
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [menuOpenId, setMenuOpenId] = useState(null)

  useEffect(() => {
    if (workspaceId) {
      fetchMembers(workspaceId)
    }
  }, [workspaceId, fetchMembers])

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Tem certeza que deseja remover este membro?')) {
      try {
        await removeMember(workspaceId, userId)
      } catch (error) {
        alert('Erro ao remover membro')
      }
    }
    setMenuOpenId(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Membros do Workspace
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {members.length} {members.length === 1 ? 'membro' : 'membros'}
          </p>
        </div>
        <Button onClick={() => setShowInviteModal(true)}>
          <UserPlus className="h-5 w-5 mr-2" />
          Convidar Membro
        </Button>
      </div>

      {/* Members List */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
        {members.length === 0 ? (
          <div className="p-8 text-center">
            <UserPlus className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              Nenhum membro ainda
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Comece convidando membros para colaborar
            </p>
            <Button onClick={() => setShowInviteModal(true)}>
              <UserPlus className="h-5 w-5 mr-2" />
              Convidar Primeiro Membro
            </Button>
          </div>
        ) : (
          members.map((member) => {
            const RoleIcon = ROLE_ICONS[member.role] || User
            const isOwner = member.role === 'owner'

            return (
              <div
                key={member.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium">
                    {member.name?.charAt(0).toUpperCase() || 'U'}
                  </div>

                  {/* Info */}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {member.name}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          ROLE_COLORS[member.role]
                        }`}
                      >
                        <RoleIcon className="h-3 w-3" />
                        {ROLE_LABELS[member.role]}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {member.email}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {!isOwner && (
                  <div className="relative">
                    <button
                      onClick={() =>
                        setMenuOpenId(menuOpenId === member.id ? null : member.id)
                      }
                      className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600"
                    >
                      <MoreVertical className="h-5 w-5" />
                    </button>

                    {menuOpenId === member.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-10">
                        <button
                          onClick={() => handleRemoveMember(member.id)}
                          className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remover
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <InviteModal
          workspaceId={workspaceId}
          onClose={() => setShowInviteModal(false)}
        />
      )}
    </div>
  )
}
