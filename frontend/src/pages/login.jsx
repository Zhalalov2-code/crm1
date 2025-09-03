import { useState } from "react";
import "../css/login.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
    const API_URL = "http://localhost/crm/api/users";
    const [form, setForm] = useState({email: "", password: ""});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try{
            const res = await axios.get(API_URL, {
                params: {
                    email: form.email,
                    password: form.password
                }
            });

            if (res.data?.user){
                localStorage.setItem("currentUser", JSON.stringify(res.data.user));
                console.log(res.data.user);
                navigate("/index");
            }else{
                setError("Неверный email или пароль");
            }
        }catch(err){
            setError("Ошибка при входе в систему: " + err.message);
        }finally{
            setLoading(false);
        }
    }
    
    return (
        <div className="login-container">
            <div className="login-card">
                <h1 className="login-title">
                    Вход в систему
                </h1>
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label 
                            htmlFor="email"
                            className="form-label"
                        >
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            className="form-input"
                            placeholder="Введите ваш email"
                            value={form.email}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label 
                            htmlFor="password"
                            className="form-label"
                        >
                            Пароль
                        </label>
                        <input
                            type="password"
                            name="password"
                            className="form-input"
                            placeholder="Введите ваш пароль"
                            value={form.password}
                            onChange={handleChange}
                        />
                    </div>

                    <button
                        type="submit"
                        className="submit-button"
                        disabled={loading}
                    >
                        {loading ? "Загрузка..." : "Войти"}
                    </button>
                </form>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <div className="register-link">
                    Нет аккаунта? <a href="/register">Зарегистрироваться</a>
                </div>
            </div>
        </div>
    );
}

export default Login;