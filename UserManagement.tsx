import { useState, useEffect } from "react";

export default function UserManagement({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [message, setMessage] = useState("");

  // Form state
  const [form, setForm] = useState({
    username: "",
    password: "",
    name: "",
    role_id: 3, // default to POS User
  });

  const isSuperAdmin = currentUser?.role === "Super Admin";

  useEffect(() => {
    if (!isSuperAdmin) return;

    loadUsers();
    loadRoles();
  }, [isSuperAdmin]);

  const loadUsers = async () => {
    try {
      const data = await window.api.getUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadRoles = async () => {
    try {
      const data = await window.api.getRoles(); // We'll add this handler later if needed
      setRoles(data || [
        { id: 1, role_name: "Super Admin" },
        { id: 2, role_name: "Server Admin" },
        { id: 3, role_name: "POS User" }
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username || !form.password || !form.name) {
      setMessage("Please fill all fields");
      return;
    }

    try {
      if (editingUser) {
        // Update existing user
        await window.api.updateUser({
          id: editingUser.id,
          name: form.name,
          password: form.password,
          role_id: form.role_id,
        });
        setMessage("User updated successfully");
      } else {
        // Create new user
        await window.api.createUser(form);
        setMessage("New user created successfully");
      }

      setForm({ username: "", password: "", name: "", role_id: 3 });
      setEditingUser(null);
      setShowAddForm(false);
      loadUsers(); // Refresh list
    } catch (err) {
      console.error(err);
      setMessage("Failed to save user. Username may already exist.");
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setForm({
      username: user.username,
      password: "", // Don't show existing password
      name: user.name,
      role_id: user.role_id || 3,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await window.api.deleteUser(userId);
      setMessage("User deleted successfully");
      loadUsers();
    } catch (err) {
      console.error(err);
      setMessage("Failed to delete user");
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-3xl font-bold text-red-600">Access Denied</h1>
        <p className="mt-4 text-gray-600">Only Super Admin can manage users.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800">User Management</h1>
          <button
            onClick={() => {
              setEditingUser(null);
              setForm({ username: "", password: "", name: "", role_id: 3 });
              setShowAddForm(true);
            }}
            className="px-6 py-3 bg-green-600 text-white rounded-2xl font-medium hover:bg-green-700 transition"
          >
            + Add New User
          </button>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-2xl text-center font-medium">
            {message}
          </div>
        )}

        {/* Users Table */}
        <div className="bg-white rounded-3xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-5 text-left font-semibold">Username</th>
                <th className="p-5 text-left font-semibold">Name</th>
                <th className="p-5 text-left font-semibold">Role</th>
                <th className="p-5 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t hover:bg-gray-50">
                  <td className="p-5 font-medium">{user.username}</td>
                  <td className="p-5">{user.name}</td>
                  <td className="p-5">
                    <span className="px-4 py-1 bg-sky-100 text-sky-700 rounded-full text-sm">
                      {user.role}
                    </span>
                  </td>
                  <td className="p-5 text-center">
                    <button
                      onClick={() => handleEdit(user)}
                      className="px-5 py-2 bg-blue-600 text-white rounded-xl text-sm mr-3 hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="px-5 py-2 bg-red-600 text-white rounded-xl text-sm hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add/Edit User Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100]">
            <div className="bg-white rounded-3xl p-8 w-full max-w-md">
              <h3 className="text-2xl font-bold mb-6">
                {editingUser ? "Edit User" : "Add New User"}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Username</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    disabled={!!editingUser} // can't change username after creation
                    className="w-full p-4 border rounded-2xl"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Password {editingUser && "(Leave blank to keep current)"}
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingUser ? "New password (optional)" : "Password"}
                    className="w-full p-4 border rounded-2xl"
                    required={!editingUser}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full p-4 border rounded-2xl"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Role</label>
                  <select
                    value={form.role_id}
                    onChange={(e) => setForm({ ...form, role_id: Number(e.target.value) })}
                    className="w-full p-4 border rounded-2xl"
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.role_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingUser(null);
                    }}
                    className="flex-1 py-4 bg-gray-200 rounded-2xl font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-medium hover:bg-green-700"
                  >
                    {editingUser ? "Update User" : "Create User"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}