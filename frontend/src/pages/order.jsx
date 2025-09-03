import { useState, useEffect } from "react";
import axios from "axios";
import { useSearchParams, useNavigate } from "react-router-dom";
import "../css/order.css";
import AddOrderModal from "../components/AddOrderModal";

function Order() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const clientId = searchParams.get("client_id");

    const API_URL = "http://localhost/crm/api/orders";
    const API_CLIENTS_URL = "http://localhost/crm/api/clients";

    const [orders, setOrders] = useState([]);
    const [clientInfo, setClientInfo] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const [editOrderId, setEditOrderId] = useState(null);
    const [editOrderDescription, setEditOrderDescription] = useState("");
    const [editOrderSum, setEditOrderSum] = useState("");
    const [editOrderStatus, setEditOrderStatus] = useState("");

    const getOrders = async () => {
        try {
            if (!clientId) {
                setError("ID клиента не указан");
                return;
            }

            console.log("Order: Начало загрузки. clientId=", clientId);
            setLoading(true);

            const clientUrl = `${API_CLIENTS_URL}/${clientId}`;
            console.log("Order: Запрос клиента:", clientUrl);
            const clientRes = await axios.get(clientUrl);
            console.log("Order: Ответ клиента:", clientRes.status, clientRes.data);

            if (clientRes.status === 200) {
                let clientData = null;
                const data = clientRes.data;

                if (Array.isArray(data?.clients)) {
                    clientData = data.clients.find((c) => c.id == clientId);
                } else if (data?.client && typeof data.client === "object") {
                    clientData = data.client;
                } else if (data?.data && typeof data.data === "object") {
                    clientData = data.data;
                } else if (data && typeof data === "object") {
                    clientData = data;
                }

                setClientInfo(clientData || null);
                console.log("Order: Клиент распознан:", clientData);
            }

            const ordersUrl = `${API_URL}?client_id=${clientId}`;
            console.log("Order: Запрос заказов:", ordersUrl);
            const ordersRes = await axios.get(ordersUrl);
            console.log("Order: Ответ заказов:", ordersRes.status, ordersRes.data);

            if (ordersRes.status === 200) {
                let ordersData = [];
                const od = ordersRes.data;

                if (Array.isArray(od)) {
                    ordersData = od;
                } else if (od && typeof od === "object") {
                    if (Array.isArray(od.orders)) {
                        ordersData = od.orders;
                    } else if (Array.isArray(od.data)) {
                        ordersData = od.data;
                    } else {
                        ordersData = Object.values(od).filter((x) => x && typeof x === "object");
                    }
                }

                setOrders(ordersData);
                console.log("Order: Заказы распознаны:", ordersData.length, "шт.");
            }
        } catch (err) {
            console.error("Order: Ошибка загрузки:", err);
            setError("Ошибка при загрузке заказов: " + (err.message || "unknown"));
        } finally {
            setLoading(false);
        }
    };

    const handleAddOrder = async (orderData) => {
        try {
            console.log("Order: Добавление нового заказа:", orderData);

            const body = new URLSearchParams({
                client_id: String(clientId),
                description: orderData.description,
                sum: String(orderData.sum),
                status: orderData.status,
            });

            const res = await axios.post(API_URL, body, {
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
            });

            console.log("Order: Ответ добавления:", res.status, res.data);

            if (res.status === 200 || res.status === 201) {
                console.log("Order: Заказ успешно добавлен");
                await getOrders();
            }
        } catch (error) {
            console.error("Order: Ошибка при добавлении заказа:", error);
            throw error;
        }
    };

    const putOrder = async (orderData) => {
        try {
            console.log("Order: Обновление заказа:", orderData);
            if (!orderData.id) throw new Error("Не передан id заказа для обновления");

            const url = `${API_URL}?id=${orderData.id}&description=${encodeURIComponent(
                orderData.description
            )}&sum=${encodeURIComponent(orderData.sum)}&status=${encodeURIComponent(orderData.status)}`;

            const res = await axios.put(url);
            console.log("Order: Ответ обновления:", res.status, res.data);

            if (res.status === 200 || res.status === 201) {
                console.log("Order: Заказ успешно обновлён");
                setIsEditModalOpen(false);
                await getOrders();
                setEditOrderId(null);
                setEditOrderDescription("");
                setEditOrderSum("");
                setEditOrderStatus("");
            }
        } catch (error) {
            console.error("Order: Ошибка при обновлении заказа:", error);
            throw error;
        }
    };

    const deleteOrder = async (id) => {
        if (!id) return;
        if (!window.confirm("Вы уверены, что хотите удалить заказ?")) return;

        try {
            console.log("Order: Удаление заказа:", id);
            const res = await axios.delete(`${API_URL}/${id}`);
            console.log("Order: Ответ удаления:", res.status, res.data);

            if (res.status === 200 || res.status === 201 || res.status === 204) {
                console.log("Order: Заказ успешно удалён");
                await getOrders();
            }
        } catch (error) {
            console.error("Order: Ошибка при удалении заказа:", error);
            alert("Ошибка при удалении заказа");
        }
    };

    const handleEditOrderOpen = (order) => {
        setEditOrderId(order.id);
        setEditOrderDescription(order.description ?? "");
        setEditOrderSum(order.sum ?? "");
        setEditOrderStatus(order.status ?? "в обработке");
        setIsEditModalOpen(true);
    };

    useEffect(() => {
        console.log("Order: Компонент смонтирован, загружаем заказы");
        getOrders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (loading) {
        return (
            <div className="order-loading">
                <h2>Загрузка заказов...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="order-error">
                <h2>Ошибка: {error}</h2>
                <button onClick={() => navigate("/index")} className="back-button">
                    Вернуться к клиентам
                </button>
            </div>
        );
    }

    return (
        <div className="order-container">
            <div className="order-header">
                <button onClick={() => navigate("/index")} className="back-button">
                    ← Вернуться к клиентам
                </button>
                <h1 className="order-title">
                    Заказы клиента: {clientInfo?.name || "Неизвестный клиент"}
                </h1>
                <div className="header-actions">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="add-order-button"
                    >
                        Добавить заказ
                    </button>
                </div>
            </div>

            {!Array.isArray(orders) || orders.length === 0 ? (
                <p className="no-orders">Заказы не найдены</p>
            ) : (
                <div className="orders-grid">
                    {orders.map((order, index) => (
                        <div key={order.id || index} className="order-card">
                            <h3 className="order-number">Заказ № {order.id || index + 1}</h3>
                            <div className="order-details">
                                <p>
                                    <strong>Статус:</strong> {order.status || "Не указан"}
                                </p>
                                <p>
                                    <strong>Дата:</strong> {order.created_at || "Не указана"}
                                </p>
                                <p>
                                    <strong>Сумма:</strong> {order.sum ?? "Не указана"}
                                </p>
                                {order.description && (
                                    <p>
                                        <strong>Описание:</strong> {order.description}
                                    </p>
                                )}
                            </div>

                            <div className="order-actions">
                                <button
                                    onClick={() => handleEditOrderOpen(order)}
                                    className="edit-order-button"
                                >
                                    Изменить заказ
                                </button>
                                <button
                                    onClick={() => deleteOrder(order.id)}
                                    className="delete-order-button"
                                >
                                    Удалить заказ
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <AddOrderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleAddOrder}
            />

            <AddOrderModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSubmit={putOrder}
                isEdit={true}
                editOrderId={editOrderId}
                editOrderDescription={editOrderDescription}
                editOrderSum={editOrderSum}
                editOrderStatus={editOrderStatus}
            />
        </div>
    );
}

export default Order;
