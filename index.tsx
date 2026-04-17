import React, { useState } from 'react';
import { Address } from '../types';

interface CheckoutFormProps {
  onSubmit: (address: Address, shippingMethodId: string) => void;
  isSubmitting: boolean;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({ onSubmit, isSubmitting }) => {
  const [formData, setFormData] = useState<Address>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    zip: '',
    country: 'FR',
    state: ''
  });
  
  const [shippingMethod, setShippingMethod] = useState('PBS-F7-7ZH-223S'); // Default Eco

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData, shippingMethod);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 border-b pb-2">Informations de livraison</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Prénom</label>
                <input required name="firstName" value={formData.firstName} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Nom</label>
                <input required name="lastName" value={formData.lastName} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Email</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Téléphone</label>
                <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
        </div>

        <div className="mb-4">
            <label className="block text-sm font-medium text-cyan-100 mb-1">Adresse (Ligne 1)</label>
            <input required name="line1" value={formData.line1} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        <div className="mb-4">
            <label className="block text-sm font-medium text-cyan-100 mb-1">Complément (Ligne 2)</label>
            <input name="line2" value={formData.line2} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Code Postal</label>
                <input required name="zip" value={formData.zip} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Ville</label>
                <input required name="city" value={formData.city} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Pays</label>
                <select name="country" value={formData.country} onChange={handleChange} className="w-full p-2 border rounded-lg bg-white">
                    <option value="FR">France</option>
                    <option value="BE">Belgique</option>
                    <option value="CH">Suisse</option>
                    <option value="CA">Canada</option>
                </select>
            </div>
             <div>
                <label className="block text-sm font-medium text-cyan-100 mb-1">Région/État (Optionnel)</label>
                <input name="state" value={formData.state} onChange={handleChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 border-b pb-2">Mode de livraison</h3>
        <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input 
                    type="radio" 
                    name="shipping" 
                    value="PBS-F7-7ZH-223S" 
                    checked={shippingMethod === 'PBS-F7-7ZH-223S'}
                    onChange={(e) => setShippingMethod(e.target.value)}
                />
                <div className="flex-1">
                    <div className="font-medium">Livraison Économique</div>
                    <div className="text-sm text-cyan-300">5-10 jours ouvrés</div>
                </div>
                <div className="font-bold">4.90€</div>
            </label>
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input 
                    type="radio" 
                    name="shipping" 
                    value="PBS-3K-HSP-223D"
                    checked={shippingMethod === 'PBS-3K-HSP-223D'}
                    onChange={(e) => setShippingMethod(e.target.value)}
                />
                <div className="flex-1">
                    <div className="font-medium">Livraison Express</div>
                    <div className="text-sm text-cyan-300">2-3 jours ouvrés</div>
                </div>
                <div className="font-bold">9.90€</div>
            </label>
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all disabled:bg-gray-400"
      >
        {isSubmitting ? 'Traitement en cours...' : 'Commander maintenant'}
      </button>
    </form>
  );
};