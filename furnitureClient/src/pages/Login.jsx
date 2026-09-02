import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await login(email, password);

      if (data.user?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    }
    catch (error) {
      setError(error.message || "Unable to login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex">

      {/* ===============================
          IMAGE SIDE
      =============================== */}

      <section className="hidden lg:block lg:w-1/2 relative min-h-screen">

        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=90"
          alt="Warm furniture interior"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-[#411900]/35" />

        <div className="absolute left-10 xl:left-16 bottom-12 text-[#f0ddbc]">

          <p className="text-xs uppercase tracking-[0.3em] mb-5">
            Welcome home
          </p>

          <h2 className="text-5xl xl:text-7xl font-light leading-[0.88] tracking-tighter">
            Spaces
            <br />
            worth
            <br />
            <span className="italic">coming home to.</span>
          </h2>

        </div>

      </section>


      {/* ===============================
          LOGIN
      =============================== */}

      <section className="w-full lg:w-1/2 min-h-screen flex items-center">

        <div className="w-full max-w-xl mx-auto px-6 sm:px-10 xl:px-16 py-16">

          <Link
            to="/"
            className="inline-block text-xl font-light tracking-[-0.03em] mb-16"
          >
            furniture.
          </Link>


          <div className="mb-10">

            <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-5">
              Welcome back
            </p>

            <h1 className="text-5xl md:text-6xl font-light leading-[0.9] tracking-tighter">
              Sign
              <br />
              <span className="italic">in.</span>
            </h1>

            <p className="text-sm leading-relaxed opacity-55 mt-7 max-w-sm">
              Sign in to manage your account, orders and saved furniture.
            </p>

          </div>


          <form
            onSubmit={handleSubmit}
            className="space-y-7"
          >

            {/* EMAIL */}

            <div>

              <label
                htmlFor="email"
                className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="
                  w-full
                  bg-transparent
                  border-b
                  border-[#411900]/30
                  py-4
                  outline-none
                  text-sm
                  placeholder:text-[#411900]/30
                  focus:border-[#411900]
                  transition-colors
                "
              />

            </div>


            {/* PASSWORD */}

            <div>

              <label
                htmlFor="password"
                className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3"
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="
                    w-full
                    bg-transparent
                    border-b
                    border-[#411900]/30
                    py-4
                    pr-10
                    outline-none
                    text-sm
                    placeholder:text-[#411900]/30
                    focus:border-[#411900]
                    transition-colors
                  "
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="
                    absolute
                    right-0
                    top-1/2
                    -translate-y-1/2
                    opacity-50
                    hover:opacity-100
                    transition-opacity
                  "
                >
                  {showPassword ? (
                    <EyeOff size={17} strokeWidth={1.3} />
                  ) : (
                    <Eye size={17} strokeWidth={1.3} />
                  )}
                </button>

              </div>

            </div>


            {/* ERROR */}

            {error && (
              <div className="border border-red-900/20 bg-red-900/5 px-4 py-3 text-sm text-red-900">
                {error}
              </div>
            )}


            {/* FORGOT PASSWORD */}

            <div className="flex justify-end">

              <Link
                to="/forgot-password"
                className="text-xs opacity-55 hover:opacity-100 underline underline-offset-4 transition-opacity"
              >
                Forgot password?
              </Link>

            </div>


            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="
                group
                w-full
                bg-[#411900]
                text-[#f0ddbc]
                px-6
                py-5
                flex
                items-center
                justify-between
                text-sm
                uppercase
                tracking-[0.18em]
                disabled:opacity-60
                transition-colors
                hover:bg-[#5a2500]
              "
            >

              <span>
                {loading ? "Signing in..." : "Sign in"}
              </span>

              <ArrowUpRight
                size={20}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />

            </button>

          </form>


          {/* SIGNUP */}

          <div className="mt-12 pt-7 border-t border-[#411900]/15">

            <p className="text-sm opacity-55">
              Don't have an account?
            </p>

            <Link
              to="/signup"
              className="group inline-flex items-center gap-3 mt-3 text-sm uppercase tracking-[0.15em]"
            >
              Create an account

              <ArrowUpRight
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />

            </Link>

          </div>

        </div>

      </section>

    </main>
  );
};

export default Login;
