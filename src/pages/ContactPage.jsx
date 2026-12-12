
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { supabase } from '../supabaseClient'

function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const [loading, setLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    setStatusMessage('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    setStatusMessage('')

    const cleanedData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim()
    }

    if (
      !cleanedData.name ||
      !cleanedData.email ||
      !cleanedData.subject ||
      !cleanedData.message
    ) {
      setIsSuccess(false)
      setStatusMessage('Please fill in all fields.')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert([cleanedData])

      if (error) {
        throw error
      }

      setIsSuccess(true)
      setStatusMessage(
        'Your message has been sent successfully! We will get back to you soon.'
      )

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      })
    } catch (error) {
      console.error('Contact form error:', error.message)

      setIsSuccess(false)
      setStatusMessage(
        'Sorry, we could not send your message. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputStyle =
    'w-full bg-[#0B1912] border border-[#304236] rounded-lg px-4 py-3 text-[#F5F0E6] placeholder:text-[#78877B] outline-none focus:border-[#D8AE60] transition disabled:opacity-50'

  const labelStyle =
    'block text-sm font-medium text-[#D9D8CD] mb-2'

  return (
    <div className="min-h-screen bg-[#07130F] text-[#F5F0E6]">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-b from-[#14291F] to-[#07130F] py-24 md:py-28 px-6 text-center">
        <p className="uppercase tracking-[5px] text-sm text-[#D8AE60]">
          Get In Touch
        </p>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold mt-6">
          Contact <span className="text-[#D8AE60]">Us</span>
        </h1>

        <div className="w-20 h-[2px] bg-[#D8AE60] mx-auto mt-8" />

        <p className="text-[#C5C9C1] max-w-2xl mx-auto mt-7 leading-relaxed">
          We're always happy to hear from you.
          Get in touch with our team for any assistance.
        </p>
      </section>

      {/* Contact Content */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">

          {/* Contact Information */}
          <div>
            <p className="text-[#D8AE60] uppercase tracking-[4px] text-sm font-medium">
              Contact Information
            </p>

            <h2 className="text-3xl md:text-4xl font-semibold text-[#F5F0E6] mt-5 leading-tight">
              We'd Love to Hear From You
            </h2>

            <div className="w-16 h-[2px] bg-[#D8AE60] mt-6" />

            <p className="text-[#AEB8AE] mt-7 leading-relaxed max-w-lg">
              Whether you have a question about our rooms,
              services or reservations, our team is here to help.
              Feel free to reach out to us.
            </p>

            <div className="space-y-8 mt-12">

              {/* Address */}
              <div className="flex gap-5 items-start">
                <div className="w-12 h-12 shrink-0 flex items-center justify-center rounded-full bg-[#14291F] border border-[#3A4B37] text-[#D8AE60] text-xl">
                  ⌖
                </div>

                <div>
                  <h3 className="font-semibold text-[#D8AE60]">
                    Our Address
                  </h3>

                  <p className="text-[#B7C0B6] mt-2 leading-relaxed">
                    24 Coastal View Road, Worli,<br />
                    Mumbai, Maharashtra, India
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex gap-5 items-start">
                <div className="w-12 h-12 shrink-0 flex items-center justify-center rounded-full bg-[#14291F] border border-[#3A4B37] text-[#D8AE60] text-xl">
                  ☎
                </div>

                <div>
                  <h3 className="font-semibold text-[#D8AE60]">
                    Phone Number
                  </h3>

                  <a
                    href="tel:+917208775767"
                    className="text-[#B7C0B6] mt-2 inline-block hover:text-[#D8AE60] transition"
                  >
                    +91 7208775767
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex gap-5 items-start">
                <div className="w-12 h-12 shrink-0 flex items-center justify-center rounded-full bg-[#14291F] border border-[#3A4B37] text-[#D8AE60] text-xl">
                  ✉
                </div>

                <div>
                  <h3 className="font-semibold text-[#D8AE60]">
                    Email Address
                  </h3>

                  <a
                    href="mailto:contact@donotdisturb.com"
                    className="text-[#B7C0B6] mt-2 inline-block hover:text-[#D8AE60] transition"
                  >
                    contact@donotdisturb.com
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-[#101E18] border border-[#304236] rounded-2xl p-7 md:p-10">
            <p className="text-[#D8AE60] uppercase tracking-[3px] text-xs">
              Send an Enquiry
            </p>

            <h2 className="text-2xl md:text-3xl font-semibold text-[#F5F0E6] mt-3 mb-8">
              Send Us a Message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">

              <div>
                <label htmlFor="contact-name" className={labelStyle}>
                  Your Name
                </label>

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  maxLength={100}
                  disabled={loading}
                  className={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="contact-email" className={labelStyle}>
                  Email Address
                </label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  maxLength={254}
                  disabled={loading}
                  className={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className={labelStyle}>
                  Subject
                </label>

                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Enter subject"
                  required
                  maxLength={200}
                  disabled={loading}
                  className={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className={labelStyle}>
                  Message
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message..."
                  rows={5}
                  required
                  maxLength={5000}
                  disabled={loading}
                  className={`${inputStyle} resize-none`}
                />
              </div>

              {/* Success / Error Message */}
              {statusMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-4 rounded-lg text-sm border ${
                    isSuccess
                      ? 'bg-[#14291F] text-[#B8D9B9] border-[#426B4B]'
                      : 'bg-[#321B19] text-[#F2B6AE] border-[#79433D]'
                  }`}
                >
                  {statusMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#D8AE60] hover:bg-[#E8C77F] disabled:bg-[#75684D] disabled:cursor-not-allowed text-[#07130F] py-4 rounded-lg font-semibold transition duration-300"
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>

            </form>
          </div>

        </div>
      </section>

      <Footer />
    </div>
  )
}

export default ContactPage
