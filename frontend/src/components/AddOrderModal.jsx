import { useState, useEffect } from "react";
import "../css/AddOrderModal.css";

function AddOrderModal({
    isOpen,
    onClose,
    onSubmit,
    isEdit,
    editOrderId,
    editOrderDescription,
    editOrderSum,
    editOrderStatus,
}) {
    const [formData, setFormData] = useState({
        description: isEdit ? String(editOrderDescription || "") : "",
        sum: isEdit ? String(editOrderSum ?? "") : "",
        status: isEdit ? String(editOrderStatus || "в обработке") : "в обработке",
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit) {
            setFormData({
                description: String(editOrderDescription || ""),
                sum: parseInt(editOrderSum ?? 0),
                status: String(editOrderStatus || "в обработке"),
            });
        } else {
            setFormData({
                description: "",
                sum: "",
                status: "в обработке",
            });
        }
    }, [isEdit, editOrderDescription, editOrderSum, editOrderStatus]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.description || !formData.description.trim()) {
            newErrors.description = "Описание обязательно";
        }

        if (formData.sum === "" || formData.sum === null) {
            newErrors.sum = "Сумма обязательна";
        } else if (isNaN(Number(formData.sum))) {
            newErrors.sum = "Сумма должна быть числом";
        } else if (Number(formData.sum) < 0) {
            newErrors.sum = "Сумма не может быть отрицательной";
        }

        if (!formData.status) {
            newErrors.status = "Выберите статус";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        try {
            const payload = {
                description: formData.description.trim(),
                sum: Number(formData.sum),
                status: formData.status,
                ...(isEdit ? { id: editOrderId } : {}),
            };

            await onSubmit(payload);

            setFormData({ description: "", sum: "", status: "в обработке" });
            setErrors({});
            onClose();
        } catch (err) {
            console.error(isEdit ? "Ошибка при изменении заказа:" : "Ошибка при добавлении заказа:", err);
            setErrors({
                submit: isEdit ? "Ошибка при изменении заказа" : "Ошибка при добавлении заказа",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({ description: "", sum: "", status: "в обработке" });
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{isEdit ? `Изменить заказ #${editOrderId ?? ""}` : "Добавить новый заказ"}</h2>
                    <button
                        className="modal-close-btn"
                        onClick={handleClose}
                        type="button"
                        disabled={loading}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="description" className="form-label">
                            Описание <span className="required">*</span>
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className={`form-input ${errors.description ? "error" : ""}`}
                            placeholder="Опишите детали заказа"
                            rows={4}
                            disabled={loading}
                        />
                        {errors.description && <span className="error-message">{errors.description}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="sum" className="form-label">
                            Сумма <span className="required">*</span>
                        </label>
                        <input
                            type="number"
                            id="sum"
                            name="sum"
                            value={formData.sum}
                            onChange={handleChange}
                            className={`form-input ${errors.sum ? "error" : ""}`}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            disabled={loading}
                        />
                        {errors.sum && <span className="error-message">{errors.sum}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="status" className="form-label">
                            Статус <span className="required">*</span>
                        </label>
                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className={`form-input ${errors.status ? "error" : ""}`}
                            disabled={loading}
                        >
                            <option value="в обработке">В обработке</option>
                            <option value="завершен">Завершен</option>
                            <option value="отменен">Отменен</option>
                        </select>
                        {errors.status && <span className="error-message">{errors.status}</span>}
                    </div>

                    {errors.submit && (
                        <div className="error-message submit-error">{errors.submit}</div>
                    )}

                    <div className="modal-actions">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="btn btn-cancel"
                            disabled={loading}
                        >
                            Отмена
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? (isEdit ? "Сохранение..." : "Добавление...") : (isEdit ? "Сохранить изменения" : "Добавить заказ")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddOrderModal;
