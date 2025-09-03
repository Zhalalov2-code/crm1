import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Index from "./pages/index";
import Login from "./pages/login";
import Register from "./pages/register";
import Order from "./pages/order";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [boot, setBoot] = useState(false);

  useEffect(() => {
    if (boot) return;
    
    try {
      console.log('App: Инициализация приложения', new Date().toISOString());
      const savedUser = localStorage.getItem("currentUser");
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        console.log('App: Пользователь найден в localStorage', userData);
        setCurrentUser(userData);
      } else {
        console.log('App: Пользователь не найден в localStorage');
      }
    } catch (error) {
      console.error('App: Ошибка при инициализации:', error);
    } finally {
      setBoot(true);
    }
  }, [boot]);

  if (!boot) {
    return (
      <div className="wrap">
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={currentUser ? <Navigate to={'/index'} /> : <Navigate to={'/login'} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/index" element={currentUser ? <Index /> : <Navigate to={'/login'} />} />
          <Route path="/order" element={currentUser ? <Order /> : <Navigate to={'/login'} />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
