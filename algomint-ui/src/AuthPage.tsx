import { useState } from "react";

const AuthPage = ({ setIsLoggedIn }: any) => {
  const [isLogin, setIsLogin] = useState(true);

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const form = new FormData(e.target);
    const data = Object.fromEntries(form.entries());

    const url = isLogin
      ? "http://localhost:5000/login"
      : "http://localhost:5000/signup";

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (isLogin && result.token) {
      localStorage.setItem("token", result.token);
      setIsLoggedIn(true);
    } else {
      alert(result.message || result.error);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center bg-black text-white">
      <form onSubmit={handleSubmit} className="p-6 border rounded space-y-3">
        <h2 className="text-xl">{isLogin ? "Login" : "Signup"}</h2>

        {!isLogin && (
          <input
            name="name"
            placeholder="Name"
            className="p-2 bg-gray-800"
            required
          />
        )}

        <input
          name="email"
          placeholder="Email"
          className="p-2 bg-gray-800"
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          className="p-2 bg-gray-800"
          required
        />

        <button className="bg-blue-500 px-4 py-2">
          {isLogin ? "Login" : "Signup"}
        </button>

        <p
          className="cursor-pointer text-sm"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin ? "Create account" : "Already have account?"}
        </p>
      </form>
    </div>
  );
};

export default AuthPage;