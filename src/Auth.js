import React, { useState } from "react";
import "./Auth.css";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  // handle input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  // XHR API
  const sendData = (url, data, callback) => {
    const xhr = new XMLHttpRequest();

    xhr.open("POST", url, true);
    xhr.setRequestHeader("Content-Type", "application/json");

    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4) {
        setLoading(false);

        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const res = JSON.parse(xhr.responseText);
            callback(null, res);
          } catch {
            callback("Invalid JSON response", null);
          }
        } else {
          callback(xhr.responseText || "Server Error", null);
        }
      }
    };

    xhr.send(JSON.stringify(data));
  };

  // validation
  const validate = () => {
    if (!form.email.includes("@")) return "Invalid email";

    if (form.password.length < 6)
      return "Password must be at least 6 characters";

    if (!isLogin && form.password !== form.confirmPassword)
      return "Passwords do not match";

    if (!isLogin && form.name.trim() === "")
      return "Name is required";

    return "";
  };

  // submit
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);

    const url = isLogin
      ? "http://localhost:5000/api/auth/login"
      : "http://localhost:5000/api/auth/signup";

    const payload = isLogin
      ? { email: form.email, password: form.password }
      : form;

    sendData(url, payload, (err, data) => {
      if (err) {
        setError(err);
      } else {
        if (data.token) {
          localStorage.setItem("token", data.token);
        }

        alert(isLogin ? "Login Successful" : "Signup Successful");

        setForm({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
      }
    });
  };

  return (
    <div className="main-div">
      <div className={`auth-div ${isLogin ? "login" : ""}`}>
        <h1>{isLogin ? "Welcome Back" : "Create Account"}</h1>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Full Name"
            />
          )}

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email Address"
          />

          <div className="password-box">
            <input
              type={showPass ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
            />
            <span onClick={() => setShowPass(!showPass)}>
              {showPass ? "Hide" : "Show"}
            </span>
          </div>

          {!isLogin && (
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
            />
          )}

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Signup"}
          </button>
        </form>

        <p
          className="toggle-text"
          onClick={() => {
            setIsLogin(!isLogin);
            setError("");
          }}
        >
          {isLogin
            ? "Don't have an account? Signup"
            : "Already have an account? Login"}
        </p>
      </div>
    </div>
  );
}