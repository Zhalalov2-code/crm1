import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/register.css";
import axios from "axios";

function Register() {
    const API_URL = "http://localhost/crm/api/users";
    const [formData, setFormData] = useState({
        name: "",
        lastname: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    }
    
    const validateForm = () => {
        console.log('Register: Начало валидации формы');
        const newErrors = {};
        
        if (!formData.name.trim()) {
            newErrors.name = 'Имя обязательно для заполнения';
            console.warn('Register: Имя не заполнено');
        }
        
        if (!formData.lastname.trim()) {
            newErrors.lastname = 'Фамилия обязательна для заполнения';
            console.warn('Register: Фамилия не заполнена');
        }
        
        if (!formData.email.trim()) {
            newErrors.email = 'Email обязателен для заполнения';
            console.warn('Register: Email не заполнен');
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Введите корректный email';
            console.warn('Register: Неверный формат email');
        }
        
        if (!formData.password) {
            newErrors.password = 'Пароль обязателен для заполнения';
            console.warn('Register: Пароль не заполнен');
        } else if (formData.password.length < 6) {
            newErrors.password = 'Пароль должен содержать минимум 6 символов';
            console.warn('Register: Пароль слишком короткий');
        }
        
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Подтвердите пароль';
            console.warn('Register: Подтверждение пароля не заполнено');
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Пароли не совпадают';
            console.warn('Register: Пароли не совпадают');
        }
        
        setErrors(newErrors);
        const isValid = Object.keys(newErrors).length === 0;
        console.log('Register: Результат валидации:', isValid ? 'успешно' : 'ошибки', newErrors);
        return isValid;
    }
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('Register: Попытка регистрации', { email: formData.email });
        
        if (!validateForm()) {
            console.error('Register: Форма не прошла валидацию');
            return;
        }
        
        setLoading(true);
        setError('');
        setSuccess('');
        
        try {
            console.log('Register: Отправка данных на сервер:', API_URL);
            const body = new URLSearchParams(formData);
            const response = await axios.post(API_URL, body, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            
            console.log('Register: Ответ сервера:', response.data);
            
            if (response.data?.user) {
                localStorage.setItem('currentUser', JSON.stringify(response.data.user));
                console.log('Register: Пользователь сохранен в localStorage');
                setSuccess('Регистрация успешна');
                setFormData({
                    name: "",
                    lastname: "",
                    email: "",
                    password: "",
                    confirmPassword: ""
                });
                navigate('/index');
            } else {
                console.error('Register: Неожиданный ответ сервера:', response.data);
                setError('Что-то пошло не так');
            }
        } catch (err) {
            console.error('Register: Ошибка при регистрации:', err);
            console.error('Register: Детали ошибки:', {
                message: err.message,
                status: err.response?.status,
                data: err.response?.data
            });
            setError('Ошибка при регистрации');
        } finally {
            setLoading(false);
        }
    }

   
    return (
        <div className="register-container">
            <div className="register-card">
                <h1 className="register-title">
                    Регистрация
                </h1>
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label 
                            htmlFor="name"
                            className="form-label"
                        >
                            Имя
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`form-input ${errors.name ? 'error' : ''}`}
                            placeholder="Введите ваше имя"
                        />
                        {errors.firstName && (
                            <div className="error-message">
                                {errors.name}
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label 
                            htmlFor="lastname"
                            className="form-label"
                        >
                            Фамилия
                        </label>
                        <input
                            type="text"
                            id="lastname"
                            name="lastname"
                            value={formData.lastname}
                            onChange={handleChange}
                            className={`form-input ${errors.lastname ? 'error' : ''}`}
                            placeholder="Введите вашу фамилию"
                        />
                        {errors.lastname && (
                            <div className="error-message">
                                {errors.lastname}
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label 
                            htmlFor="email"
                            className="form-label"
                        >
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={`form-input ${errors.email ? 'error' : ''}`}
                            placeholder="Введите ваш email"
                        />
                        {errors.email && (
                            <div className="error-message">
                                {errors.email}
                            </div>
                        )}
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
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className={`form-input ${errors.password ? 'error' : ''}`}
                            placeholder="Введите пароль"
                        />
                        {errors.password && (
                            <div className="error-message">
                                {errors.password}
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label 
                            htmlFor="confirmPassword"
                            className="form-label"
                        >
                            Подтвердите пароль
                        </label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                            placeholder="Повторите пароль"
                        />
                        {errors.confirmPassword && (
                            <div className="error-message">
                                {errors.confirmPassword}
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="error-message general-error">
                            {error}
                        </div>
                    )}
                    
                    {success && (
                        <div className="success-message">
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="submit-button"
                        disabled={loading}
                    >
                        {loading ? 'Регистрация...' : 'Зарегистрироваться'}
                    </button>
                </form>

                <div className="login-link">
                    Уже есть аккаунт? <a href="/login">Войти</a>
                </div>
            </div>
        </div>
    );
}

export default Register;

