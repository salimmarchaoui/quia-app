import { useState } from "react";
import API from "../api/axios";
import MainLayout from "../layouts/MainLayout";
import { useNavigate } from "react-router-dom";

export default function AddCar() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    brand: "",
    price: "",
    available: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/cars", {
        ...form,
        price: Number(form.price), // 🔥 مهم
      });

      navigate("/cars");
    } catch (err) {
      console.log(err.response?.data); // 👈 شوف الخطأ الحقيقي
      alert(err.response?.data?.msg || "Error");
    }
  };

  return (
    <MainLayout>
      <h1>➕ Add Car</h1>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          placeholder="Brand"
          value={form.brand}
          onChange={(e) =>
            setForm({ ...form, brand: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: e.target.value })
          }
        />

        <button type="submit">Add</button>
      </form>
    </MainLayout>
  );
}