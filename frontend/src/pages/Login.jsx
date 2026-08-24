import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <ShieldCheck className="w-6 h-6 text-signal" strokeWidth={1.75} />
          <span className="font-display font-bold text-xl">Control Deck</span>
        </div>

        <div className="bg-panel border border-line rounded-lg p-8">
          <h1 className="font-display font-bold text-lg mb-1">Sign in</h1>
          <p className="text-mute text-sm mb-6">Access is role-gated. Ask an admin if you need a different clearance level.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-mute mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-panel2 border border-line rounded-md px-3 py-2.5 text-sm text-paper focus-ring outline-none"
                placeholder="admin@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-mute mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-panel2 border border-line rounded-md px-3 py-2.5 text-sm text-paper focus-ring outline-none"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-alert text-sm font-mono">{error}</p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 bg-signal text-ink font-medium py-2.5 rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 focus-ring"
            >
              {busy ? "Signing in…" : "Sign in"}
              {!busy && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>

        <p className="text-center text-mute text-xs mt-6 font-mono">
          demo: admin@example.com / Admin@12345
        </p>
      </div>
    </div>
  );
}
