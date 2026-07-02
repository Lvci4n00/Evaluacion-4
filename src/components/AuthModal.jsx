import { useEffect, useRef, useState } from 'react';

const sanitizeInput = (text) => {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
};

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export default function AuthModal({ open, onClose }) {
  const [mode, setMode] = useState('login');
  const loginEmailRef = useRef(null);
  const registerNameRef = useRef(null);
  
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    setUsers(storedUsers);
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && open) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setMode('login');
      setMsg({ text: '', type: '' });
      
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      setUsers(storedUsers);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => {
      if (mode === 'login') loginEmailRef.current?.focus();
      else registerNameRef.current?.focus();
    }, 0);
  }, [open, mode]);

  if (!open) return null;

  const handleRegister = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    let { name, email, password, passwordConfirm } = Object.fromEntries(data);

    if (!name.trim() || !email.trim() || !password || !passwordConfirm) {
      return setMsg({ text: 'Todos los campos son obligatorios.', type: 'danger' });
    }

    name = sanitizeInput(name.trim());
    email = sanitizeInput(email.trim());

    if (!isValidEmail(email)) {
      return setMsg({ text: 'El formato del correo electrónico no es válido.', type: 'danger' });
    }

    if (password.length < 6) {
      return setMsg({ text: 'La contraseña debe tener al menos 6 caracteres.', type: 'danger' });
    }
    if (password !== passwordConfirm) {
      return setMsg({ text: 'Las contraseñas no coinciden.', type: 'danger' });
    }
    
    if (users.find(u => u.email === email)) {
      return setMsg({ text: 'El correo ya se encuentra registrado.', type: 'danger' });
    }

    const newUser = { name, email, password };
    const updatedUsers = [...users, newUser];
    
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    setMsg({ text: 'Cuenta creada correctamente. Ya puedes iniciar sesión.', type: 'primary' });
    e.target.reset();
    
    setTimeout(() => {
      setMode('login');
      setMsg({ text: '', type: '' });
    }, 2000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    let { email, password } = Object.fromEntries(data);

    email = sanitizeInput(email.trim());

    if (!email || !password) {
      return setMsg({ text: 'Por favor, completa todos los campos.', type: 'danger' });
    }

    if (email === 'admin@gmail.com' && password === 'admin123') {
      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('currentUser', JSON.stringify({ name: 'admin', email: 'admin123' }));
      onClose();
      window.location.href = '/admin'; // Redirige al panel admin si entra desde el modal
      return;
    }

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return setMsg({ text: 'Credenciales incorrectas.', type: 'danger' });
    }

    localStorage.setItem('currentUser', JSON.stringify({ name: user.name, email: user.email }));
    onClose();
    window.location.reload();
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-content" role="document">
        <button className="modal-close" onClick={onClose} aria-label="Cerrar diálogo">×</button>

        <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button 
            type="button" 
            className="btn" 
            style={{ opacity: mode === 'login' ? 1 : 0.6 }}
            onClick={() => { setMode('login'); setMsg({ text: '', type: '' }); }} 
            aria-pressed={mode === 'login'}
          >
            Iniciar sesión
          </button>
          <button 
            type="button" 
            className="btn" 
            style={{ opacity: mode === 'register' ? 1 : 0.6 }}
            onClick={() => { setMode('register'); setMsg({ text: '', type: '' }); }} 
            aria-pressed={mode === 'register'}
          >
            Registrarse
          </button>
        </div>

        {msg.text && (
          <p style={{ 
            width: '100%', 
            textAlign: 'center', 
            color: msg.type === 'danger' ? 'red' : 'green',
            padding: '10px',
            backgroundColor: msg.type === 'danger' ? '#fee' : '#efe',
            borderRadius: '4px',
            marginBottom: '1rem'
          }}>
            {msg.text}
          </p>
        )}

        {mode === 'login' ? (
          <section className="footer-form">
            <h3>Iniciar sesión</h3>
            <form onSubmit={handleLogin}>
              <label>Correo</label>
              <input ref={loginEmailRef} name="email" type="email" required />
              <label>Contraseña</label>
              <input name="password" type="password" required />
              <button type="submit" className="btn">Entrar</button>
            </form>
          </section>
        ) : (
          <section className="footer-form">
            <h3>Registrarse</h3>
            <form onSubmit={handleRegister}>
              <label>Nombre</label>
              <input ref={registerNameRef} name="name" type="text" required />
              <label>Correo</label>
              <input name="email" type="email" required />
              <label>Contraseña</label>
              <input name="password" type="password" required minLength="6" />
              <label>Confirmar contraseña</label>
              <input name="passwordConfirm" type="password" required minLength="6" />
              <button type="submit" className="btn">Crear cuenta</button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}