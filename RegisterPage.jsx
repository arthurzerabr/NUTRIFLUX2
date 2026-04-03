import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]   = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.error || 'Erro ao criar conta. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#f7faf4',padding:'1rem'}}>
      <div style={{background:'#fff',borderRadius:'20px',border:'0.5px solid rgba(59,109,17,0.12)',padding:'2.5rem',width:'100%',maxWidth:'400px'}}>
        <div style={{textAlign:'center',marginBottom:'2rem'}}>
          <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.8rem',color:'#3B6D11',marginBottom:'0.3rem'}}>
            Nutri<span style={{color:'#1D9E75',fontStyle:'italic'}}>Flux</span>
          </div>
          <p style={{fontSize:'0.88rem',color:'#888780',fontWeight:300}}>Crie sua conta gratuita</p>
        </div>
        {error && <div style={{background:'#FCEBEB',border:'0.5px solid #F09595',borderRadius:'8px',padding:'0.7rem 1rem',fontSize:'0.84rem',color:'#A32D2D',marginBottom:'1rem'}}>{error}</div>}
        <form onSubmit={submit}>
          {[['Nome completo','name','text'],['Email','email','email'],['Senha (mín. 8 caracteres)','password','password']].map(([label,name,type])=>(
            <div key={name} style={{marginBottom:'1rem'}}>
              <label style={{fontSize:'0.78rem',color:'#888780',display:'block',marginBottom:'4px'}}>{label}</label>
              <input type={type} name={name} value={form[name]} onChange={handle} required minLength={name==='password'?8:undefined}
                style={{width:'100%',padding:'0.65rem 0.9rem',border:'0.5px solid rgba(59,109,17,0.2)',borderRadius:'10px',fontSize:'0.9rem',background:'#f7faf4',color:'#1a2614',outline:'none'}} />
            </div>
          ))}
          <button type="submit" disabled={loading}
            style={{width:'100%',padding:'0.8rem',background:'#3B6D11',color:'#fff',border:'none',borderRadius:'100px',fontSize:'0.95rem',fontWeight:500,cursor:'pointer',marginTop:'0.5rem',opacity:loading?0.7:1}}>
            {loading ? 'Criando conta...' : 'Criar conta grátis'}
          </button>
        </form>
        <div style={{background:'#EAF3DE',borderRadius:'10px',padding:'0.8rem 1rem',marginTop:'1.2rem',fontSize:'0.78rem',color:'#27500A',fontWeight:300,lineHeight:1.5}}>
          ✓ Grátis para sempre &nbsp;·&nbsp; ✓ Sem cartão necessário &nbsp;·&nbsp; ✓ Cancele quando quiser
        </div>
        <p style={{textAlign:'center',fontSize:'0.84rem',color:'#888780',marginTop:'1.2rem',fontWeight:300}}>
          Já tem conta? <Link to="/login" style={{color:'#3B6D11',fontWeight:500}}>Entrar</Link>
        </p>
      </div>
    </div>
  )
}
