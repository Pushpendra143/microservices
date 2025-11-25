import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';

function AddCustomer() {
    const { storeInfo } = useAppContext();
    const [formData, setFormData] = useState({
        name: '',
        phone: ''
    });
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');

    const fetchCustomers = async () => {
        if (!storeInfo) return;
        try {
            const res = await axios.get(`http://localhost:5000/customers?search=${search}&storeId=${storeInfo.storeId}`);
            setCustomers(res.data);
        } catch (error) {
            console.error('Error fetching customers', error);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchCustomers();
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [search, storeInfo]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await axios.put(`http://localhost:5000/customers/${editingId}`, formData);
                setMessage('Customer updated successfully!');
            } else {
                await axios.post('http://localhost:5000/customers/add', {
                    ...formData,
                    storeId: storeInfo.storeId
                });
                setMessage('Customer added successfully!');
            }
            setFormData({ name: '', phone: '' });
            setEditingId(null);
            fetchCustomers();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error saving customer');
            console.error(error);
        }
    };

    const handleEdit = (customer) => {
        setFormData({ name: customer.name, phone: customer.phone });
        setEditingId(customer._id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setFormData({ name: '', phone: '' });
        setEditingId(null);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
            {/* Form Section */}
            <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg transition-colors duration-200 sticky top-6">
                    <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">
                        {editingId ? 'Edit Customer' : 'Add New Customer'}
                    </h2>
                    {message && (
                        <div className={`mb-4 p-3 rounded-lg text-center ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {message}
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Customer Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                                placeholder="e.g. John Doe"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                                placeholder="e.g. +1 234 567 8900"
                                required
                            />
                        </div>
                        <div className="flex space-x-3">
                            <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition-colors shadow-md">
                                {editingId ? 'Update' : 'Add'}
                            </button>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="flex-1 bg-gray-500 hover:bg-gray-600 text-white p-3 rounded-lg font-semibold transition-colors shadow-md"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            {/* List Section */}
            <div className="lg:col-span-2">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg transition-colors duration-200">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 border-b dark:border-gray-700 pb-4">
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 md:mb-0">Customer List</h2>
                        <div className="relative w-full md:w-64">
                            <input
                                type="text"
                                placeholder="Search customers..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                            />
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-2.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full table-auto">
                            <thead>
                                <tr className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 uppercase text-sm leading-normal">
                                    <th className="py-3 px-6 text-left">Name</th>
                                    <th className="py-3 px-6 text-left">Phone</th>
                                    <th className="py-3 px-6 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="text-gray-600 dark:text-gray-300 text-sm font-light">
                                {customers.map(customer => (
                                    <tr key={customer._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="py-3 px-6 text-left font-medium">{customer.name}</td>
                                        <td className="py-3 px-6 text-left">{customer.phone}</td>
                                        <td className="py-3 px-6 text-center">
                                            <button
                                                onClick={() => handleEdit(customer)}
                                                className="bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400 py-1 px-3 rounded-full text-xs font-bold hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-colors"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {customers.length === 0 && (
                                    <tr>
                                        <td colSpan="3" className="py-6 text-center text-gray-500 dark:text-gray-400">
                                            No customers found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddCustomer;
