import { useState, useEffect } from "react";
import "../css/AddClientModal.css";

function AddClientModal({ isOpen, onClose, onSubmit, isEdit, editClientId, editClientName, editClientEmail, editClientPhone }) {
  const [formData, setFormData] = useState({
    name: isEdit ? editClientName : "",
    email: isEdit ? editClientEmail : "",
    phone: isEdit ? editClientPhone : ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      setFormData({
        name: String(editClientName || ""),
        email: String(editClientEmail || ""),
        phone: parseInt(editClientPhone || "")
      });
    } else {
      setFormData({
        name: "",
        email: "",
        phone: ""
      });
    }
  }, [isEdit, editClientName, editClientEmail, editClientPhone]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name || !formData.name.trim()) {
      newErrors.name = "Имя обязательно для заполнения";
    }

    if (!formData.email || !formData.email.trim()) {
      newErrors.email = "Email обязателен для заполнения";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Введите корректный email";
    }

    if (!formData.phone || !formData.phone) {
      newErrors.phone = "Номер телефона обязателен для заполнения";
    } else if (!/^[+]?[0-9\s\-()]+$/.test(formData.phone)) {
      newErrors.phone = "Введите корректный номер телефона";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (isEdit) {
        await onSubmit({ ...formData, id: editClientId });
      } else {
        await onSubmit(formData);
      }
      setFormData({ name: "", email: "", phone: "" });
      setErrors({});
      onClose();
    } catch (error) {
      console.error(isEdit ? "Ошибка при изменении клиента:" : "Ошибка при добавлении клиента:", error);
      setErrors({ submit: isEdit ? "Ошибка при изменении клиента" : "Ошибка при добавлении клиента" });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: "", email: "", phone: "" });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? "Изменить клиента" : "Добавить нового клиента"}</h2>
          <button
            className="modal-close-btn"
            onClick={handleClose}
            type="button"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Имя <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`form-input ${errors.name ? 'error' : ''}`}
              placeholder="Введите имя клиента"
              disabled={loading}
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="Введите email клиента"
              disabled={loading}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Номер телефона <span className="required">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`form-input ${errors.phone ? 'error' : ''}`}
              placeholder="Введите номер телефона"
              disabled={loading}
            />
            {errors.phone && <span className="error-message">{errors.phone}</span>}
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
              {loading ? (isEdit ? "Сохранение..." : "Добавление...") : (isEdit ? "Сохранить изменения" : "Добавить клиента")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddClientModal;
