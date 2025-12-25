import { useState } from "react";
import { api } from "../api/axios";

export default function Register() {
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        role: "USER", // ✅ default
    });

    const [msg, setMsg] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMsg("Inscription...");

        try {
            await api.post("/api/auth/register", {
                username: form.username,
                email: form.email,
                password: form.password,
                role: form.role, // ✅ "USER" ou "ORGANIZER"
            });

            setMsg("✅ Inscription réussie ! Tu peux te connecter.");
        } catch (err) {
            const data = err.response?.data;
            const message =
                data?.message ||
                (data?.errors ? JSON.stringify(data.errors) : null) ||
                err.message;

            setMsg("❌ " + message);
        }
    };

    return (
        <div style={{ maxWidth: 400, margin: "50px auto" }}>
            <h2>EventVision – Register</h2>

            <form onSubmit={handleRegister}>
                <input
                    name="username"
                    placeholder="Username"
                    value={form.username}
                    onChange={handleChange}
                    style={{ width: "100%", padding: 10, marginBottom: 10 }}
                />

                <input
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    style={{ width: "100%", padding: 10, marginBottom: 10 }}
                />

                <input
                    name="password"
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    style={{ width: "100%", padding: 10, marginBottom: 10 }}
                />

                {/* ✅ Select Role */}
                <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    style={{ width: "100%", padding: 10, marginBottom: 10 }}
                >
                    <option value="USER">Utilisateur</option>
                    <option value="ORGANIZER">Organisateur</option>
                </select>

                <button style={{ width: "100%", padding: 10 }}>S’inscrire</button>
            </form>

            <p style={{ marginTop: 15 }}>{msg}</p>
        </div>
    );
}
