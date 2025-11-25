import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';

function ManageStock() {
    const { storeInfo } = useAppContext();
    const [products, setProducts] = useState([]);

    const fetchProducts = async () => {
        if (!storeInfo) return;
        try {
            const res = await axios.get(`http://localhost:5000/products?storeId=${storeInfo.storeId}`);
            setProducts(res.data);
        } catch (error) {
            console.error('Error fetching products', error);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [storeInfo]);

    const updateStock = async (productId, quantity, type) => {
        try {
            const endpoint = type === 'increase' ? '/products/increase' : '/products/decrease';
            await axios.post(`http://localhost:5000${endpoint}`, { productId, quantity });
            fetchProducts();
        } catch (error) {
            alert('Error updating stock: ' + (error.response?.data?.error || error.message));
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg mt-10 transition-colors duration-200">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">Manage Stock</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                    <thead>
                        <tr className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 uppercase text-sm leading-normal">
                            <th className="py-3 px-6 text-left">Product</th>
                            <th className="py-3 px-6 text-left">Current Stock</th>
                            <th className="py-3 px-6 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 dark:text-gray-300 text-sm font-light">
                        {products.map(product => (
                            <tr key={product._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <td className="py-3 px-6 text-left whitespace-nowrap font-medium">{product.name}</td>
                                <td className="py-3 px-6 text-left">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${product.stock < 10 ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
                                        {product.stock}
                                    </span>
                                </td>
                                <td className="py-3 px-6 text-center">
                                    <div className="flex item-center justify-center space-x-4">
                                        <button
                                            onClick={() => updateStock(product._id, 1, 'increase')}
                                            className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-800 flex items-center justify-center transition-colors"
                                            title="Increase Stock"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => updateStock(product._id, 1, 'decrease')}
                                            className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-800 flex items-center justify-center transition-colors"
                                            title="Decrease Stock"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {products.length === 0 && (
                            <tr>
                                <td colSpan="3" className="py-6 text-center text-gray-500 dark:text-gray-400">
                                    No products found. Add some products first.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ManageStock;
