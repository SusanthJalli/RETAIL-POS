import { useState } from "react";
import { motion } from "framer-motion";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const user = await window.api.login(username, password);
      if (user) {
        onLogin(user);
      } else {
        setError("Invalid username or password");
      }
    } catch (err) {
      console.error(err);
      setError("Login failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 to-blue-950 flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-12 w-full max-w-md text-center"
      >
        <img
          src="/sb-logo.png"
          alt="SB POS"
          className="mx-auto h-24 w-24 mb-6 object-contain"
        />

        <h1 className="text-4xl font-bold text-sky-700 mb-1">SB POS</h1>
        <p className="text-gray-500 mb-10">Gaurishaa Silkks</p>

        <div className="space-y-6">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full px-6 py-4 border border-gray-300 rounded-2xl focus:outline-none focus:border-sky-500 text-lg"
            disabled={loading}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full px-6 py-4 border border-gray-300 rounded-2xl focus:outline-none focus:border-sky-500 text-lg"
            disabled={loading}
          />

          {error && <p className="text-red-600 text-sm font-medium">{error}</p>}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-400 text-white py-4 rounded-2xl text-xl font-semibold transition"
          >
            {loading ? "Logging in..." : "Login to SB POS"}
          </button>
        </div>

        <div className="mt-8 text-xs text-gray-400">
          Default: <strong>admin</strong> / <strong>1234</strong>
        </div>
      </motion.div>
    </div>
  );
}