import { useEffect, useState } from "react";
import API from "../api/axios";
import MainLayout from "../layouts/MainLayout";
import { useNavigate } from "react-router-dom";

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedCar, setSelectedCar] = useState(null);
  const [editCar, setEditCar] = useState(null);
  const [form, setForm] = useState({
    name: "",
    brand: "",
    price: "",
  });

  const navigate = useNavigate();

  const fetchCars = async () => {
    const res = await API.get("/cars");
    setCars(res.data);
  };

  useEffect(() => {
    fetchCars();
  }, []);

  // delete
  const handleDelete = async (id) => {
    await API.delete(`/cars/${id}`);
    fetchCars();
  };

  // update
  const handleUpdate = async () => {
    await API.put(`/cars/${editCar._id}`, form);
    setEditCar(null);
    fetchCars();
  };

  // filter
  const filteredCars = cars.filter((car) => {
    const matchSearch =
      car.name.toLowerCase().includes(search.toLowerCase()) ||
      car.brand.toLowerCase().includes(search.toLowerCase());

    if (filter === "available") return car.available && matchSearch;
    if (filter === "rented") return !car.available && matchSearch;

    return matchSearch;
  });

  return (
    <MainLayout>
      {/* TOP */}
      <div className="top-bar">
        <div>
          <h1>Fleet Management</h1>
          <p>Manage your premium vehicle collection</p>
        </div>

        <button className="add-btn" onClick={() => navigate("/add-car")}>
          + Add New Car
        </button>
      </div>

      {/* SEARCH */}
      <div className="controls">
        <input
          className="search"
          placeholder="Search..."
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="filters">
          <button onClick={() => setFilter("all")}>All</button>
          <button onClick={() => setFilter("available")}>Available</button>
          <button onClick={() => setFilter("rented")}>Rented</button>
        </div>
      </div>

      {/* DETAILS */}
      {selectedCar && (
        <div className="details-page">
          <h1>{selectedCar.name}</h1>
          <p>{selectedCar.brand}</p>
          <h2>${selectedCar.price}</h2>

          <button onClick={() => setSelectedCar(null)}>
            ⬅ Back
          </button>
        </div>
      )}

      {/* EDIT */}
      {editCar && (
        <div className="edit-page">
          <h1>Edit Car</h1>

          <input
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            value={form.brand}
            onChange={(e) =>
              setForm({ ...form, brand: e.target.value })
            }
          />

          <input
            type="number"
            value={form.price}
            onChange={(e) =>
              setForm({ ...form, price: e.target.value })
            }
          />

          <button onClick={handleUpdate}>Save</button>
          <button onClick={() => setEditCar(null)}>Cancel</button>
        </div>
      )}
    
    {editCar && (
  <div className="modal">
    <div className="modal-content">
      <h2>Edit Car</h2>

      <input
        value={form.name}
        onChange={(e) =>
          setForm({ ...form, name: e.target.value })
        }
      />

      <input
        value={form.brand}
        onChange={(e) =>
          setForm({ ...form, brand: e.target.value })
        }
      />

      <input
        type="number"
        value={form.price}
        onChange={(e) =>
          setForm({ ...form, price: e.target.value })
        }
      />

      <button onClick={handleUpdate}>Save</button>
      <button onClick={() => setEditCar(null)}>Cancel</button>
    </div>
  </div>
)}


      {/* CARDS */}
      {!selectedCar && !editCar && (
        <div className="cards">
          {filteredCars.map((car) => (
            <div className="car-card" key={car._id}>
              <div className="image">
                <img src="https://images.unsplash.com/photo-1555215695-3004980ad54c" />

                <span className="status">
                  {car.available ? "Available" : "Rented"}
                </span>

                <span className="rating">⭐ 4.8</span>
              </div>

              <div className="info">
                <p>{car.brand}</p>
                <h2>{car.name}</h2>

                <div className="bottom">
                  <h3>${car.price}</h3>

                  <div className="actions">
                    <button onClick={() => setSelectedCar(car)}>
                      View
                    </button>

                    <button
                      onClick={() => {
                        setEditCar(car);
                        setForm({
                          name: car.name,
                          brand: car.brand,
                          price: car.price,
                        });
                      }}
                    >
                      ✏️
                    </button>

                    <button
                      onClick={() => handleDelete(car._id)}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </MainLayout>
  );
}