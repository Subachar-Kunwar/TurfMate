import { useEffect, useState } from 'react'
import { createUser, deleteUser, getUsers, updateUser } from '../../api/admin'
import UserForm from '../../components/admin/UserForm'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Avatar from '../../components/ui/Avatar'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Icon from '../../components/ui/Icon'
import Modal from '../../components/ui/Modal'
import RoleBadge from '../../components/ui/RoleBadge'
import useAuth from '../../hooks/useAuth'
import useDebounce from '../../hooks/useDebounce'
import { allRoles } from '../../utils/validators'
import '../../components/admin/admin.css'
import '../../components/ui/controls.css'

// Turns a date string into a short readable date ("Dec 22, 2026").
function formatJoined(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

// Admin page: list, search, add, edit and delete users.
function ManageUsers() {
  const { user: currentUser } = useAuth()

  // Filters and the data that matches them.
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: '', users: [], error: '' })

  // Which dialog is open: the add/edit form or the delete confirmation.
  const [formState, setFormState] = useState(null)
  const [userToDelete, setUserToDelete] = useState(null)

  // Wait until the admin stops typing before asking the server.
  const debouncedSearch = useDebounce(search.trim(), 400)
  const requestKey = `${debouncedSearch}|${role}|${reloadKey}`
  const isLoading = result.key !== requestKey

  // Load the users that match the filters.
  useEffect(() => {
    let active = true

    getUsers({ search: debouncedSearch, role })
      .then(({ users }) => active && setResult({ key: requestKey, users, error: '' }))
      .catch((error) => active && setResult({ key: requestKey, users: [], error: error.message }))

    return () => {
      active = false
    }
  }, [debouncedSearch, role, requestKey])

  // Forces the list to load again after a change.
  const reload = () => setReloadKey((key) => key + 1)

  // Saves the add/edit form: create when adding, update when editing.
  async function handleSave(values) {
    if (formState?.user) {
      await updateUser(formState.user.id, values)
    } else {
      await createUser(values)
    }
    setFormState(null)
    reload()
  }

  // Deletes the chosen user, then refreshes the list.
  async function handleDelete() {
    await deleteUser(userToDelete.id)
    setUserToDelete(null)
    reload()
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Manage users</h1>
          <p>Add accounts, change roles and remove users.</p>
        </div>
        <button className="button-primary" onClick={() => setFormState({ user: null })} type="button">
          <Icon name="plus" />
          Add user
        </button>
      </div>

      {/* Search and role filter. */}
      <div className="list-toolbar">
        <label className="list-search">
          <Icon name="search" />
          <input
            aria-label="Search users"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            type="search"
            value={search}
          />
        </label>
        <select
          aria-label="Filter by role"
          className="plain-select list-select"
          onChange={(event) => setRole(event.target.value)}
          value={role}
        >
          <option value="">All roles</option>
          {allRoles.map((option) => (
            <option key={option} value={option}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="dashboard-empty-state" role="status">Loading users...</p>}
      {!isLoading && result.error && <p className="dashboard-alert" role="alert">{result.error}</p>}
      {!isLoading && !result.error && result.users.length === 0 && (
        <p className="dashboard-empty-state">No users match your filters.</p>
      )}

      {/* The users table. */}
      {!isLoading && result.users.length > 0 && (
        <section aria-label="Users" className="dashboard-panel table-panel">
          <table className="simple-table">
            <thead>
              <tr><th>User</th><th>Role</th><th>Joined</th><th><span className="visually-hidden">Actions</span></th></tr>
            </thead>
            <tbody>
              {result.users.map((item) => {
                const isSelf = item.id === currentUser?.id
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="user-cell">
                        <Avatar size="sm" user={item} />
                        <div>
                          <strong>{item.name}{isSelf ? ' (you)' : ''}</strong>
                          <small>{item.email}</small>
                        </div>
                      </div>
                    </td>
                    <td><RoleBadge role={item.role} /></td>
                    <td>{formatJoined(item.created_at)}</td>
                    <td>
                      <div className="row-actions">
                        <button aria-label={`Edit ${item.name}`} onClick={() => setFormState({ user: item })} type="button">
                          <Icon name="edit" />
                        </button>
                        <button
                          aria-label={`Delete ${item.name}`}
                          className="is-danger"
                          disabled={isSelf}
                          onClick={() => setUserToDelete(item)}
                          title={isSelf ? 'You cannot delete your own account' : 'Delete user'}
                          type="button"
                        >
                          <Icon name="trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="table-footer">Showing {result.users.length} {result.users.length === 1 ? 'user' : 'users'}.</p>
        </section>
      )}

      {/* Add / edit dialog. */}
      {formState && (
        <Modal label="User form" onClose={() => setFormState(null)}>
          <UserForm
            isSelf={formState.user?.id === currentUser?.id}
            onCancel={() => setFormState(null)}
            onSubmit={handleSave}
            user={formState.user}
          />
        </Modal>
      )}

      {/* Delete confirmation. */}
      {userToDelete && (
        <ConfirmDialog
          message={`Delete ${userToDelete.name}? Their games will be deleted too. This cannot be undone.`}
          onCancel={() => setUserToDelete(null)}
          onConfirm={handleDelete}
          title="Delete user?"
        />
      )}
    </DashboardLayout>
  )
}

export default ManageUsers
