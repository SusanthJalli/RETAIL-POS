import { useState, useEffect } from "react";

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [parent, setParent] = useState(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await window.api.getCategories();
    setCategories(data || []);
  };

  const add = async () => {
    if (!name) return alert("Enter name");

    await window.api.addCategory({
      name,
      parent_id: parent || null,
    });

    setName("");
    setParent(null);
    load();
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Category Manager</h1>

      <input
        placeholder="Category Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <select onChange={(e) => setParent(Number(e.target.value))}>
        <option value="">No Parent</option>
        {categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <button onClick={add} className="ml-2 bg-green-600 text-white px-4 py-1">
        Add
      </button>

      <div className="mt-4">
        {categories.map(c => (
          <div key={c.id}>
            {c.name} (Parent: {c.parent_id || "Root"})
          </div>
        ))}
      </div>
    </div>
  );
}