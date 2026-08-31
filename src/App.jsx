import { useEffect, useState } from "react";

const emptyForm = { place: "", city: "", bestSeason: "Winter", imageUrl: "", visited: false };
const seasons = ["Winter", "Summer", "Monsoon", "Spring", "Anytime"];

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  async function loadItems() {
    const res = await fetch("/api/items");
    setItems(await res.json());
  }

  useEffect(() => { loadItems(); }, []);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function saveItem(event) {
    event.preventDefault();
    await fetch(editingId ? `/api/items/${editingId}` : "/api/items", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    setForm(emptyForm);
    setEditingId(null);
    loadItems();
  }

  function editItem(item) {
    setForm({ place: item.place, city: item.city, bestSeason: item.bestSeason, imageUrl: item.imageUrl, visited: item.visited });
    setEditingId(item._id);
  }

  async function deleteItem(id) {
    await fetch(`/api/items/${id}`, { method: "DELETE" });
    loadItems();
  }

  return (
    <main>
      <section className="intro">
        <h1>Travel Spots</h1>
        <form onSubmit={saveItem}>
          <input name="place" value={form.place} onChange={updateField} placeholder="Place name" required />
          <input name="city" value={form.city} onChange={updateField} placeholder="City or country" required />
          <select name="bestSeason" value={form.bestSeason} onChange={updateField}>{seasons.map((season) => <option key={season}>{season}</option>)}</select>
          <input name="imageUrl" value={form.imageUrl} onChange={updateField} placeholder="Image link" type="url" required />
          <label><input name="visited" type="checkbox" checked={form.visited} onChange={updateField} /> Already visited</label>
          <button>{editingId ? "Update Spot" : "Add Spot"}</button>
        </form>
      </section>
      <section className="gallery">
        {items.map((item) => (
          <article key={item._id}>
            <img src={item.imageUrl} alt={item.place} />
            <div>
              <h2>{item.place}</h2>
              <p>{item.city}</p>
              <span>{item.bestSeason}</span>
              <strong>{item.visited ? "Visited" : "Plan trip"}</strong>
              <div>
                <button onClick={() => editItem(item)}>Edit</button>
                <button className="danger" onClick={() => deleteItem(item._id)}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
