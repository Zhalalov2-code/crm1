import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../css/index.css";
import AddClientModal from "../components/AddClientModal";

function Index() {
  const navigate = useNavigate();
  const API_URL = "http://localhost/crm/api/clients";
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editClientId, setEditClientId] = useState(null);
  const [editClientName, setEditClientName] = useState("");
  const [editClientEmail, setEditClientEmail] = useState("");
  const [editClientPhone, setEditClientPhone] = useState("");

  const getClients = async () => {
    try {
      console.log('Index: Начало загрузки клиентов');
      setLoading(true);
      const res = await axios.get(API_URL);
      console.log('Index: Ответ сервера:', res.status, res.data);

      if (res.status === 200) {
        console.log('Index: Тип данных от сервера:', typeof res.data, res.data);

        let clientsData = [];

        if (Array.isArray(res.data)) {
          clientsData = res.data;
        } else if (res.data && typeof res.data === 'object') {
          if (res.data.clients && Array.isArray(res.data.clients)) {
            clientsData = res.data.clients;
          } else if (res.data.data && Array.isArray(res.data.data)) {
            clientsData = res.data.data;
          } else {
            clientsData = Object.values(res.data).filter(item =>
              item && typeof item === 'object'
            );
          }
        }

        setClients(clientsData);
        console.log('Index: Клиенты успешно загружены:', clientsData.length, 'клиентов');
      } else {
        console.error('Index: Неожиданный статус ответа:', res.status);
        setError("Ошибка при получении клиентов");
      }
    } catch (err) {
      console.error('Index: Ошибка при получении клиентов:', err);
      console.error('Index: Детали ошибки:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
        url: API_URL
      });
      setError("Ошибка при получении клиентов: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    console.log('Index: Выход пользователя');
    try {
      localStorage.removeItem("currentUser");
      console.log('Index: Пользователь удален из localStorage');
      navigate("/login");
    } catch (error) {
      console.error('Index: Ошибка при выходе:', error);
    }
  };

  const handleAddClient = async (clientData) => {
    try {
      console.log('Index: Добавление нового клиента:', clientData);

      const body = new URLSearchParams({
        name: clientData.name,
        email: clientData.email,
        phone: clientData.phone
      });

      const res = await axios.post(API_URL, body, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      console.log('Index: Ответ сервера:', res.status, res.data);

      if (res.status === 200 || res.status === 201) {
        console.log('Index: Клиент успешно добавлен');
        await getClients();
      }
    } catch (error) {
      console.error('Index: Ошибка при добавлении клиента:', error);
      throw error;
    }
  };


  const deleteClient = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить клиента?'))
      try {
        console.log('Index: Удаление клиента:', id);
        const res = await axios.delete(`${API_URL}/${id}`);
        setClients(clients.filter(client => client.id !== id));
        console.log('Index: Ответ сервера:', res.status, res.data);
        if (res.status === 200 || res.status === 201) {
          console.log('Index: Клиент успешно удален');
          await getClients();
        }
      } catch (error) {
        console.error('Index: Ошибка при удалении клиента:', error);
        throw error;
      }
  }

  const handleEditClient = (client) => {
    setEditClientId(client.id);
    setEditClientName(client.name);
    setEditClientEmail(client.email);
    setEditClientPhone(client.phone);
    setIsEditModalOpen(true);
  };

  const putClient = async (clientData) => {
    try {
      console.log('Index: Обновление клиента:', clientData);

      const res = await axios.put(`${API_URL}?id=${clientData.id}&name=${clientData.name}&email=${clientData.email}&phone=${clientData.phone}`);

      console.log('Index: Ответ сервера:', res.status, res.data);

      if (res.status === 200 || res.status === 201) {
        console.log('Index: Клиент успешно обновлен');
        setIsEditModalOpen(false);
        await getClients();
        setEditClientId(null);
        setEditClientName("");
        setEditClientEmail("");
        setEditClientPhone("");
      }
    } catch (error) {
      console.error('Index: Ошибка при обновлении клиента:', error);
      throw error;
    }
  }

  useEffect(() => {
    console.log('Index: Компонент смонтирован, загружаем клиентов');
    getClients();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <h2>Загрузка клиентов...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Ошибка: {error}</h2>
      </div>
    );
  }

  return (
    <div className="index-container">
      <div className="index-header">
        <h1 className="index-title">Список клиентов</h1>
        <div className="header-actions">
          <button
            onClick={() => setIsModalOpen(true)}
            className="add-client-button"
          >
            Добавить клиента
          </button>
          <button onClick={handleLogout} className="logout-button">
            Выйти
          </button>
        </div>
      </div>

      {!Array.isArray(clients) || clients.length === 0 ? (
        <p className="no-clients">Клиенты не найдены</p>
      ) : (
        <div className="clients-grid">
          {clients.map((client, index) => (
            <div
              key={client.id || index}
              className="client-card"
            >
              <h3 className="client-title">Клиент: {client.name}</h3>
              <h4>Почта: {client.email}</h4>
              <h4>Телефонный номер: {client.phone}</h4>
              <button onClick={() => deleteClient(client.id)} className="delete-client-button">
                Удалить клиента
              </button>
              <button onClick={() => handleEditClient(client)} className="edit-client-button">
                Изменить клиента
              </button>
              <button 
                className="show-orders-button"
                onClick={() => navigate(`/order?client_id=${client.id}`)}
              >
                показать заказы
              </button>
            </div>
          ))}
        </div>
      )}

      <AddClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddClient}
      />

      <AddClientModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={putClient}
        isEdit={true}
        editClientId={editClientId}
        editClientName={editClientName}
        editClientEmail={editClientEmail}
        editClientPhone={editClientPhone}
      />
    </div>
  );
}

export default Index;