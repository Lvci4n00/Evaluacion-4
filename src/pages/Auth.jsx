import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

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

export default function Auth() {
  const navigate = useNavigate();
  const [msg, setMsg] = useState({ text: '', type: '' });
  
  const [isLoginView, setIsLoginView] = useState(true);
  
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    setUsers(storedUsers);
  }, []);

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
      setIsLoginView(true);
      setMsg({ text: '', type: '' });
    }, 2500);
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
      navigate('/admin', { replace: true });
      return;
    }

    
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return setMsg({ text: 'Credenciales incorrectas.', type: 'danger' });
    }

    localStorage.setItem('currentUser', JSON.stringify({ name: user.name, email: user.email }));
    window.location.href = '/'; 
  };

  return (
    <div className="footer-auth-forms" style={{ marginTop: '2rem', maxWidth: '400px', margin: '2rem auto' }}>
      
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', justifyContent: 'center' }}>
        <button 
          className="btn" 
          style={{ opacity: isLoginView ? 1 : 0.6 }}
          onClick={() => { setIsLoginView(true); setMsg({ text: '', type: '' }); }}>
          Iniciar sesión
        </button>
        <button 
          className="btn" 
          style={{ opacity: !isLoginView ? 1 : 0.6 }}
          onClick={() => { setIsLoginView(false); setMsg({ text: '', type: '' }); }}>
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
          borderRadius: '4px'
        }}>
          {msg.text}
        </p>
      )}
      
      {isLoginView ? (
        <section className="footer-form">
          <h3>Iniciar sesión</h3>
          <form onSubmit={handleLogin}>
            <label>Correo</label>
            <input name="email" type="email" required />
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
            <input name="name" type="text" required />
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
  );
}