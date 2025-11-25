import { useState } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';

function AddProduct() {
    const { storeInfo } = useAppContext();
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        stock: ''
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/products/add', {
                ...formData,
                storeId: storeInfo.storeId
            });
            setMessage('Product added successfully!');
            setFormData({ name: '', price: '', stock: '' });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error adding product');
            console.error(error);
        }
    };

    const getCurrencySymbol = (code) => {
        const symbols = { 'USD': '$', 'INR': '₹', 'EUR': '€', 'GBP': '£', 'JPY': '¥' };
        return symbols[code] || '$';
    };

    return (
        <div className="max-w-lg mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg mt-10 transition-colors duration-200">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">Add New Product</h2>
            {message && (
                <div className={`mb-4 p-3 rounded-lg text-center ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                        placeholder="e.g. Wireless Mouse"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price ({storeInfo?.currency})</label>
                    <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-500 dark:text-gray-400 font-bold">
                            {getCurrencySymbol(storeInfo?.currency)}
                        </span>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            className="w-full pl-8 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                            placeholder="0.00"
                            required
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Initial Stock</label>
                    <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                        placeholder="0"
                        required
                    />
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition-colors shadow-md">
                    Add Product
                </button>
            </form>
        </div>
    );
}

export default AddProduct;
