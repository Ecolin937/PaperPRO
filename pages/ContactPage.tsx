import React, { useState } from 'react';
import Button from '../components/Button';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    // Simulate API call for form submission
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate network delay
      console.log('Form submitted:', formData);
      setStatus('success');
      setFormData({ name: '', email: '', message: '' }); // Clear form
    } catch (error) {
      console.error('Submission error:', error);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <h2 className="text-4xl font-bold text-center text-indigo-700 mb-10 mt-6">
        Contactez-Nous
      </h2>
      <p className="text-center text-lg text-gray-700 mb-12 max-w-3xl mx-auto">
        Nous sommes toujours ravis d'entendre vos questions, commentaires ou demandes spéciales. N'hésitez pas à nous contacter !
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white p-8 rounded-lg shadow-lg">
        {/* Contact Information */}
        <div>
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">Informations de Contact</h3>
          <p className="text-gray-700 mb-2">
            <strong>Adresse:</strong> 123 Rue du Papier, 75001 Paris, France
          </p>
          <p className="text-gray-700 mb-2">
            <strong>Téléphone:</strong> +33 1 23 45 67 89
          </p>
          <p className="text-gray-700 mb-6">
            <strong>Email:</strong> contact@paperpro.fr
          </p>

          <h3 className="text-2xl font-semibold text-gray-800 mb-4">Horaires</h3>
          <p className="text-gray-700 mb-2">
            Du Lundi au Vendredi: 9h00 - 18h00
          </p>
          <p className="text-gray-700">
            Samedi: 10h00 - 14h00
          </p>
        </div>

        {/* Contact Form */}
        <div>
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">Envoyez-nous un message</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Nom
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Votre Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                required
                className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              ></textarea>
            </div>
            <div>
              <Button type="submit" disabled={status === 'submitting'} className="w-full">
                {status === 'submitting' ? 'Envoi en cours...' : 'Envoyer'}
              </Button>
            </div>
            {status === 'success' && (
              <p className="text-green-600 text-center font-medium">Message envoyé avec succès !</p>
            )}
            {status === 'error' && (
              <p className="text-red-600 text-center font-medium">Une erreur est survenue lors de l'envoi du message.</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
