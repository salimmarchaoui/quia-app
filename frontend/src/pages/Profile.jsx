import { useEffect, useState } from "react";
import API from "../api/axios";

export default function Profile() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      const res = await API.get("/auth/profile", {
        headers: {
          Authorization: token,
        },
      });

      setData(res.data);
    };

    fetchProfile();
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h2>Profile</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}