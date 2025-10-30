import React, { useEffect, useState } from "react";
import axios from "axios";
import "./User.css";

function User() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [editId, setEditId] = useState(null);

  const API = "http://localhost:5000/users";

  // Fetch users
  const getUsers = () => {
    axios.get(API).then(res => setUsers(res.data)).catch(console.log);
  };

  useEffect(() => { getUsers(); }, []);

  // Add or Update
  const handleSubmit = () => {
    if (!form.name || !form.email || !form.phone) return alert("Fill all fields!");

    if (editId) {
      axios.put(`${API}/${editId}`, form).then(() => {
        getUsers();
        setEditId(null);
        setForm({ name: "", email: "", phone: "" });
      });
    } else {
      axios.post(API, form).then(() => {
        getUsers();
        setForm({ name: "", email: "", phone: "" });
      });
    }
  };

  // Delete
  const handleDelete = (id) => {
    axios.delete(`${API}/${id}`).then(() => getUsers());
  };

  // Edit
  const handleEdit = (u) => {
    setEditId(u.id);
    setForm({ name: u.name, email: u.email, phone: u.phone });
  };

  return (
    <div className="container">
      <h2>Simple CRUD (Axios + JSON Server)</h2>

      <div className="form">
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <button onClick={handleSubmit}>{editId ? "Update" : "Add"}</button>
      </div>

      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>
                <button onClick={() => handleEdit(u)}>Edit</button>
                <button onClick={() => handleDelete(u.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default User;
