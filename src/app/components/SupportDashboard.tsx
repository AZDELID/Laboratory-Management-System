import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, Trash2, LogOut, Home, Edit2, Save, X, AlertCircle } from 'lucide-react';
import { users, labs, User, UserRole, addUser, deleteUser, updateUser } from '../data/mockData';
import { DigitalClock } from './DigitalClock';

export function SupportDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  // Form states for new user
  const [newUserCode, setNewUserCode] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('teacher');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserLabId, setNewUserLabId] = useState('');

  // Edit user state
  const [editUserLabId, setEditUserLabId] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem('currentUser');
    if (!raw) { navigate('/'); return; }
    let user: User;
    try { user = JSON.parse(raw); } catch { navigate('/'); return; }
    if (user.role !== 'support') { navigate('/'); return; }
    setCurrentUser(user);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Validations
    if (!newUserCode.trim() || !newUserPassword || !newUserName.trim() || !newUserEmail.trim()) {
      setErrorMessage('Todos los campos son obligatorios');
      return;
    }

    // Check if user code already exists
    if (users.find(u => u.code === newUserCode)) {
      setErrorMessage('Este código de usuario ya existe');
      return;
    }

    // If admin role, lab is required
    if (newUserRole === 'admin' && !newUserLabId) {
      setErrorMessage('Los administradores deben tener un laboratorio asignado');
      return;
    }

    const newUser = {
      code: newUserCode,
      password: newUserPassword,
      name: newUserName,
      role: newUserRole,
      email: newUserEmail,
      labId: newUserRole === 'admin' ? newUserLabId : undefined,
    };

    addUser(newUser);
    setSuccessMessage(`Usuario ${newUserCode} creado exitosamente`);

    // Reset form
    setNewUserCode('');
    setNewUserPassword('');
    setNewUserName('');
    setNewUserRole('teacher');
    setNewUserEmail('');
    setNewUserLabId('');
    setShowAddUserModal(false);

    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleDeleteUser = (userId: string, userCode: string) => {
    if (confirm(`¿Estás seguro de eliminar al usuario ${userCode}?`)) {
      deleteUser(userId);
      setSuccessMessage(`Usuario ${userCode} eliminado exitosamente`);
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  const handleStartEdit = (user: User) => {
    setEditingUserId(user.id);
    setEditUserLabId(user.labId || '');
  };

  const handleSaveEdit = (user: User) => {
    if (user.role === 'admin' && !editUserLabId) {
      setErrorMessage('Los administradores deben tener un laboratorio asignado');
      return;
    }

    updateUser(user.id, {
      labId: user.role === 'admin' ? editUserLabId : undefined,
    });

    setEditingUserId(null);
    setEditUserLabId('');
    setSuccessMessage('Usuario actualizado exitosamente');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setEditUserLabId('');
  };

  const getRoleName = (role: UserRole) => {
    const roleNames: Record<UserRole, string> = {
      admin: 'Administrador',
      teacher: 'Docente',
      student: 'Estudiante',
      director: 'Director',
      support: 'Soporte Técnico',
    };
    return roleNames[role];
  };

  const getRoleColor = (role: UserRole) => {
    const roleColors: Record<UserRole, string> = {
      admin: 'bg-purple-100 text-purple-800',
      teacher: 'bg-blue-100 text-blue-800',
      student: 'bg-green-100 text-green-800',
      director: 'bg-red-100 text-red-800',
      support: 'bg-orange-100 text-orange-800',
    };
    return roleColors[role];
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Panel Soporte</h2>
              <p className="text-xs text-gray-600">Gestión de Usuarios</p>
            </div>
          </div>
          {currentUser && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
              <p className="text-xs text-gray-600">Soporte Técnico</p>
            </div>
          )}
        </div>

        <nav className="flex-1 p-4">
          <button
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-orange-50 text-orange-700 font-medium"
          >
            <Users className="w-5 h-5" />
            <span>Usuarios</span>
          </button>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h1>
              <p className="text-sm text-gray-600 mt-1">
                Administra usuarios y asigna laboratorios
              </p>
            </div>
            <DigitalClock compact />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          {/* Success/Error Messages */}
          {successMessage && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              {errorMessage}
            </div>
          )}

          {/* Add User Button */}
          <div className="mb-6">
            <button
              onClick={() => setShowAddUserModal(true)}
              className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition flex items-center gap-2 shadow-lg"
            >
              <UserPlus className="w-5 h-5" />
              Agregar Usuario
            </button>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Código</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Nombre</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Rol</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Laboratorio</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.code}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{user.name}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                          {getRoleName(user.role)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{user.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {editingUserId === user.id ? (
                          <select
                            value={editUserLabId}
                            onChange={(e) => setEditUserLabId(e.target.value)}
                            className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                            disabled={user.role !== 'admin'}
                          >
                            <option value="">Seleccionar laboratorio</option>
                            {labs.map(lab => (
                              <option key={lab.id} value={lab.id}>{lab.name}</option>
                            ))}
                          </select>
                        ) : (
                          <>
                            {user.role === 'admin' && user.labId
                              ? labs.find(l => l.id === user.labId)?.name || 'No asignado'
                              : user.role === 'admin'
                              ? <span className="text-red-600 font-medium">No asignado</span>
                              : '-'}
                          </>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {editingUserId === user.id ? (
                            <>
                              <button
                                onClick={() => handleSaveEdit(user)}
                                className="p-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg transition"
                                title="Guardar"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className="p-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition"
                                title="Cancelar"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              {user.role === 'admin' && (
                                <button
                                  onClick={() => handleStartEdit(user)}
                                  className="p-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition"
                                  title="Editar laboratorio"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteUser(user.id, user.code)}
                                className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition"
                                title="Eliminar usuario"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="bg-orange-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UserPlus className="w-6 h-6" />
                <h2 className="text-xl font-bold">Agregar Nuevo Usuario</h2>
              </div>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="hover:bg-orange-700 p-2 rounded-lg transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código de Usuario *
                </label>
                <input
                  type="text"
                  value={newUserCode}
                  onChange={(e) => setNewUserCode(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Ej: DOC004, EST007, ADMIN5"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contraseña *
                </label>
                <input
                  type="password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Contraseña del usuario"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Nombre del usuario"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="correo@universidad.edu"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rol *
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="teacher">Docente</option>
                  <option value="admin">Administrador</option>
                  <option value="student">Estudiante</option>
                  <option value="director">Director</option>
                  <option value="support">Soporte Técnico</option>
                </select>
              </div>

              {newUserRole === 'admin' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Laboratorio Asignado *
                  </label>
                  <select
                    value={newUserLabId}
                    onChange={(e) => setNewUserLabId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  >
                    <option value="">Seleccionar laboratorio</option>
                    {labs.map(lab => (
                      <option key={lab.id} value={lab.id}>{lab.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
                >
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
