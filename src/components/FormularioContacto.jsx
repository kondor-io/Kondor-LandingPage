import { useState } from 'react'
import { trackLeadFormSubmit } from '../lib/analytics'
import { hasLeadIngestionEndpoint, persistLeadFromContactForm } from '../lib/leadCapture'

const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/xblovokz'

export default function FormularioContacto({ ctaOrigin, alVerPrivacidad }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
    website: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState('idle')
  const [submitMessage, setSubmitMessage] = useState('')
  const [lastSubmittedHash, setLastSubmittedHash] = useState('')

  const endpointFromEnv = import.meta.env.VITE_FORMSPREE_ENDPOINT
  const formIdFromEnv = import.meta.env.VITE_FORMSPREE_FORM_ID
  const formEndpoint =
    endpointFromEnv || (formIdFromEnv ? `https://formspree.io/f/${formIdFromEnv}` : DEFAULT_FORMSPREE_ENDPOINT)

  const notifyFormspree = async () => {
    const response = await fetch(formEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        company: form.company,
        message: form.message,
        _subject: `Nuevo contacto desde landing - ${form.name}`,
        _gotcha: form.website,
      }),
    })

    if (!response.ok) {
      throw new Error('formspree_notification_failed')
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    // Honeypot anti-spam: bots often complete hidden fields.
    if (form.website.trim()) {
      trackLeadFormSubmit({
        form_id: 'contact_modal',
        submit_status: 'spam_filtered',
      })
      setSubmitStatus('success')
      setSubmitMessage('Mensaje enviado. Te respondemos pronto.')
      return
    }

    const payloadHash = JSON.stringify({
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      message: form.message.trim(),
    })

    if (payloadHash === lastSubmittedHash) {
      setSubmitStatus('error')
      setSubmitMessage('Ya recibimos este mensaje. Si querés mandar otro, cambiá algún campo.')
      return
    }

    setIsSubmitting(true)
    setSubmitStatus('idle')
    setSubmitMessage('')

    try {
      const usesBusinessPersistence = hasLeadIngestionEndpoint()

      if (usesBusinessPersistence) {
        await persistLeadFromContactForm(form, ctaOrigin)
        notifyFormspree().catch((error) => {
          console.warn('formspree_notification_failed', error)
        })
      } else {
        await notifyFormspree()
      }

      setSubmitStatus('success')
      setSubmitMessage('Mensaje enviado. Te respondemos pronto.')
      setLastSubmittedHash(payloadHash)
      trackLeadFormSubmit({
        form_id: 'contact_modal',
        submit_status: 'success',
        persistence: usesBusinessPersistence ? 'supabase' : 'formspree',
        has_company: Boolean(form.company.trim()),
        has_message: Boolean(form.message.trim()),
      })
      setForm({ name: '', email: '', company: '', message: '', website: '' })
    } catch (error) {
      trackLeadFormSubmit({
        form_id: 'contact_modal',
        submit_status: 'error',
        error_message: error?.message || 'unknown',
      })
      setSubmitStatus('error')
      setSubmitMessage('No pudimos enviar el mensaje. Probá de nuevo en unos minutos o escribinos por correo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="formulario">
      <label>
        Nombre
        <input name="name" value={form.name} onChange={handleChange} required autoComplete="name" />
      </label>
      <label>
        Correo
        <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
      </label>
      <label className="ancho">
        Empresa o equipo (opcional)
        <input name="company" value={form.company} onChange={handleChange} autoComplete="organization" />
      </label>
      <label className="ancho">
        Qué necesitás
        <textarea name="message" value={form.message} onChange={handleChange} required rows={4} />
      </label>
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={handleChange}
        tabIndex={-1}
        autoComplete="off"
        hidden
        aria-hidden="true"
      />
      <p className="nota">
        Usamos estos datos para responderte.{' '}
        <button type="button" onClick={alVerPrivacidad}>Política de privacidad</button>
      </p>
      <button type="submit" className="boton" disabled={isSubmitting}>
        {isSubmitting ? 'Enviando…' : 'Enviar mensaje'}
      </button>
      <p role="status" className={submitStatus === 'error' ? 'aviso error' : 'aviso'}>{submitMessage}</p>
    </form>
  )
}
