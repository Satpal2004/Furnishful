import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/useAuth";

const Signup = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register(
        name,
        email,
        password
      );

      navigate("/");
    } catch (error) {
      setError(error.message || "Unable to create your account.");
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
          src="https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=1800&q=90"
          alt="Crafted furniture"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-[#411900]/35" />

        <div className="absolute left-10 xl:left-16 bottom-12 text-[#f0ddbc]">

          <p className="text-xs uppercase tracking-[0.3em] mb-5">
            Become part of the story
          </p>

          <h2 className="text-5xl xl:text-7xl font-light leading-[0.88] tracking-tighter">
            Good spaces
            <br />
            begin with
            <br />
            <span className="italic">good pieces.</span>
          </h2>

        </div>

      </section>


      {/* ===============================
          SIGNUP
      =============================== */}

      <section className="w-full lg:w-1/2 min-h-screen flex items-center">

        <div className="w-full max-w-xl mx-auto px-6 sm:px-10 xl:px-16 py-12 md:py-16">

          <Link
            to="/"
            className="inline-block text-xl font-light tracking-[-0.03em] mb-12"
          >
            furniture.
          </Link>


          <div className="mb-9">

            <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-5">
              Create your account
            </p>

            <h1 className="text-5xl md:text-6xl font-light leading-[0.9] tracking-tighter">
              Join
              <br />
              <span className="italic">us.</span>
            </h1>

            <p className="text-sm leading-relaxed opacity-55 mt-7 max-w-sm">
              Save your favourite pieces, manage your orders and keep
              your furniture journey in one place.
            </p>

          </div>


          <form
            onSubmit={handleSubmit}
            className="space-y-7"
          >

            {/* NAME */}

            <div>

              <label
                htmlFor="name"
                className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3"
              >
                Full name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                autoComplete="name"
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


            {/* EMAIL */}

            <div>

              <label
                htmlFor="signup-email"
                className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3"
              >
                Email address
              </label>

              <input
                id="signup-email"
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
                htmlFor="signup-password"
                className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3"
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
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
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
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


            {/* CONFIRM PASSWORD */}

            <div>

              <label
                htmlFor="confirm-password"
                className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3"
              >
                Confirm password
              </label>

              <div className="relative">

                <input
                  id="confirm-password"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  placeholder="Repeat your password"
                  autoComplete="new-password"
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
                  onClick={() =>
                    setShowConfirmPassword(
                      (prev) => !prev
                    )
                  }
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
                  {showConfirmPassword ? (
                    <EyeOff
                      size={17}
                      strokeWidth={1.3}
                    />
                  ) : (
                    <Eye
                      size={17}
                      strokeWidth={1.3}
                    />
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


            {/* TERMS */}

            <p className="text-[11px] leading-relaxed opacity-45">
              By creating an account, you agree to our{" "}
              <Link
                to="/terms"
                className="underline underline-offset-3"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                to="/privacy"
                className="underline underline-offset-3"
              >
                Privacy Policy
              </Link>
              .
            </p>


            {/* SUBMIT */}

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
                {loading
                  ? "Creating account..."
                  : "Create account"}
              </span>

              <ArrowUpRight
                size={20}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />

            </button>

          </form>


          {/* LOGIN */}

          <div className="mt-10 pt-7 border-t border-[#411900]/15">

            <p className="text-sm opacity-55">
              Already have an account?
            </p>

            <Link
              to="/login"
              className="group inline-flex items-center gap-3 mt-3 text-sm uppercase tracking-[0.15em]"
            >
              Sign in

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

export default Signup;

