import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function prettyError(err) {
    const data = err?.response?.data;
    if (!data) return err?.message || "Erreur inconnue";
    if (typeof data === "string") return data;
    return data.message || JSON.stringify(data);
}

export default function Login() {
    const { login } = useAuth();
    const nav = useNavigate();

    const [form, setForm] = useState({ username: "", password: "", rememberMe: true });
    const [toast, setToast] = useState({ type: "", text: "" });
    const [loading, setLoading] = useState(false);

    const onChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setToast({ type: "", text: "" });

        const username = form.username.trim();
        if (!username || !form.password) {
            setToast({ type: "err", text: "Username et password sont obligatoires." });
            return;
        }

        setLoading(true);
        try {
            const loginPromise = login({
                username,
                password: form.password,
                rememberMe: !!form.rememberMe,
            });

            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Timeout login (API non joignable)")), 12000)
            );

            await Promise.race([loginPromise, timeoutPromise]);

            setToast({ type: "ok", text: "Connecté ✅" });

            // ✅ navigation normale
            nav("/events", { replace: true });

            // ✅ fallback hard si jamais route guard re-bloque
            setTimeout(() => {
                if (window.location.pathname === "/login") {
                    window.location.href = "/events";
                }
            }, 150);
        } catch (err) {
            setToast({ type: "err", text: prettyError(err) });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: 520, paddingTop: 28 }}>
            <div className="card">
                <div className="rowBetween">
                    <h2 className="h2" style={{ margin: 0 }}>Connexion</h2>
                    <span className="badge badgeType">🔐 JWT</span>
                </div>

                <div className="muted" style={{ marginTop: 8 }}>
                    Connecte-toi pour accéder aux événements et réservations.
                </div>

                {toast.text && (
                    <div className={`toast ${toast.type === "ok" ? "toastOk" : "toastErr"}`}>
                        {toast.type === "ok" ? "✅ " : "❌ "} {toast.text}
                    </div>
                )}

                <form onSubmit={handleLogin} style={{ marginTop: 12 }}>
                    <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Username</div>
                    <input
                        className="field"
                        name="username"
                        placeholder="ex: admin"
                        value={form.username}
                        onChange={onChange}
                        autoComplete="username"
                    />

                    <div style={{ height: 10 }} />

                    <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Password</div>
                    <input
                        className="field"
                        name="password"
                        placeholder="••••••••"
                        type="password"
                        value={form.password}
                        onChange={onChange}
                        autoComplete="current-password"
                    />

                    <div className="row" style={{ marginTop: 12 }}>
                        <label className="muted" style={{ fontSize: 13, display: "flex", gap: 8, alignItems: "center" }}>
                            <input type="checkbox" name="rememberMe" checked={form.rememberMe} onChange={onChange} />
                            Remember me (7 jours)
                        </label>

                        <button className="btn btnPrimary" style={{ marginLeft: "auto" }} disabled={loading}>
                            {loading ? "Connexion..." : "Se connecter"}
                        </button>
                    </div>

                    <div className="muted" style={{ fontSize: 12, marginTop: 12 }}>
                        Pas de compte ? <Link className="pill" to="/register">Créer un compte</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
