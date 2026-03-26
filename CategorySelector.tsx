import { useEffect, useState } from "react";

export default function CategorySelector({ onSelect }) {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await window.api.getCategories();
    setCategories(data || []);
  };

  const getPath = (cat, all) => {
    let path = cat.name;
    let parent = all.find(c => c.id === cat.parent_id);

    while (parent) {
      path = parent.name + " > " + path;
      parent = all.find(c => c.id === parent.parent_id);
    }

    return path;
  };

  const filtered = categories.filter(c =>
    getPath(c, categories).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <input
        placeholder="Search category"
        className="border p-2 w-full"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="max-h-40 overflow-y-auto border mt-2">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="p-2 hover:bg-blue-100 cursor-pointer"
            onClick={() => onSelect(getPath(c, categories))}
          >
            {getPath(c, categories)}
          </div>
        ))}
      </div>
    </div>
  );
}