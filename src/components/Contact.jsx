import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Stand from './Stand'
import { useCv } from '../lib/useCv'

const empty = { name: '', email: '', message: '' }

function Contact() {
  const { t } = useTranslation()
  const cv = useCv()
  const [data, setData] = useState(empty)
  const [status, setStatus] = useState(null) // null | 'loading' | 'success' | 'error' | 'failed'

  const change = (e) => {
    const { name, value } = e.target
    setData((prev) => ({ ...prev, [name]: value }))
    if (status !== 'loading') setStatus(null)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!data.name || !data.email || !data.message) {
      setStatus('error')
      e.currentTarget.querySelector('[name]:placeholder-shown')?.focus()
      return
    }
    setStatus('loading')
    try {
      const response = await fetch('https://formspree.io/f/meelaobg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error(String(response.status))
      setStatus('success')
      setData(empty)
    } catch {
      setStatus('failed')
    }
  }

  const field = (name, props) => (
    <div className="field">
      <label htmlFor={name}>{t(`contact.form.${name}`)}</label>
      {name === 'message' ? (
        <textarea id={name} name={name} rows="4" placeholder=" " value={data[name]} onChange={change} required {...props} />
      ) : (
        <input id={name} name={name} placeholder=" " value={data[name]} onChange={change} required {...props} />
      )}
    </div>
  )

  return (
    <section id="contacto" className="section contact" aria-labelledby="contacto-titulo">
      <div className="wrap contact-grid">
        <div>
          <Stand id="contacto-titulo" text={t('contact.title')} />
          <p>{t('contact.body')}</p>
          <p className="contact-links">
            <a className="text-link" href="mailto:dumasmateo2005@gmail.com">
              dumasmateo2005@gmail.com
            </a>
            <a className="text-link" href="https://www.linkedin.com/in/mateo-dumas" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="text-link" href="https://github.com/Mateodumas" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="text-link" href={cv} target="_blank" rel="noreferrer">
              {t('hero.cta_cv')}
            </a>
          </p>
        </div>
        <form onSubmit={submit} noValidate>
          {field('name', { type: 'text', autoComplete: 'name' })}
          {field('email', { type: 'email', autoComplete: 'email' })}
          {field('message')}
          <div className="send">
            <button type="submit" className="button inverse" disabled={status === 'loading'}>
              {status === 'loading' ? t('contact.form.sending') : t('contact.form.submit')}
            </button>
            <span className="send-run" data-state={status || 'idle'} aria-hidden="true">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} style={{ '--i': i }} />
              ))}
            </span>
          </div>
          <p className="form-message" role="status">
            {status && status !== 'loading' && t(`contact.form.${status}`)}
          </p>
        </form>
      </div>
    </section>
  )
}

export default Contact
