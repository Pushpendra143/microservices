import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';

function Billing() {
    const { storeInfo } = useAppContext();
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState('');
    const [cart, setCart] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [billDate, setBillDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const fetchData = async () => {
            if (!storeInfo) return;
            try {
                const [custRes, prodRes] = await Promise.all([
                    axios.get(`http://localhost:5000/customers?storeId=${storeInfo.storeId}`),
                    axios.get(`http://localhost:5000/products?storeId=${storeInfo.storeId}`)
                ]);
                setCustomers(custRes.data);
                setProducts(prodRes.data);
            } catch (error) {
                console.error('Error fetching data', error);
            }
        };
        fetchData();
    }, [storeInfo]);

    const getCurrencySymbol = (code) => {
        const symbols = { 'USD': '$', 'INR': '₹', 'EUR': '€', 'GBP': '£', 'JPY': '¥' };
        return symbols[code] || '$';
    };
    const currencySymbol = getCurrencySymbol(storeInfo?.currency);

    const addToCart = () => {
        if (!selectedProduct) return;
        const product = products.find(p => p._id === selectedProduct);

        if (product.stock < quantity) {
            alert('Insufficient stock!');
            return;
        }

        const existingItem = cart.find(item => item._id === selectedProduct);
        if (existingItem) {
            setCart(cart.map(item =>
                item._id === selectedProduct
                    ? { ...item, quantity: item.quantity + parseInt(quantity) }
                    : item
            ));
        } else {
            setCart([...cart, { ...product, quantity: parseInt(quantity) }]);
        }
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter(item => item._id !== productId));
    };

    const calculateTotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const handleCheckout = async () => {
        if (!selectedCustomer || cart.length === 0) {
            alert('Please select a customer and add items to cart');
            return;
        }

        try {
            await axios.post('http://localhost:5000/billing', {
                customerId: selectedCustomer,
                cartItems: cart,
                totalAmount: calculateTotal(),
                date: billDate,
                storeId: storeInfo.storeId
            });
            alert('Bill created successfully!');
            setCart([]);
            setSelectedCustomer('');
            setBillDate(new Date().toISOString().split('T')[0]);
            // Refresh products to update stock
            const res = await axios.get(`http://localhost:5000/products?storeId=${storeInfo.storeId}`);
            setProducts(res.data);
        } catch (error) {
            alert('Checkout failed: ' + (error.response?.data?.error || error.message));
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            {/* Left Column: Selection */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg transition-colors duration-200">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">New Bill</h2>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bill Date</label>
                    <input
                        type="date"
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                        value={billDate}
                        onChange={(e) => setBillDate(e.target.value)}
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Customer</label>
                    <select
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                        value={selectedCustomer}
                        onChange={(e) => setSelectedCustomer(e.target.value)}
                    >
                        <option value="">-- Select Customer --</option>
                        {customers.map(c => (
                            <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
                        ))}
                    </select>
                </div>

                <div className="mb-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Add Product</label>
                    <div className="flex flex-col md:flex-row gap-3">
                        <select
                            className="w-full md:flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                            value={selectedProduct}
                            onChange={(e) => setSelectedProduct(e.target.value)}
                        >
                            <option value="">-- Select Product --</option>
                            {products.map(p => (
                                <option key={p._id} value={p._id} disabled={p.stock <= 0}>
                                    {p.name} - {currencySymbol}{p.price} (Stock: {p.stock})
                                </option>
                            ))}
                        </select>
                        <div className="flex gap-3">
                            <input
                                type="number"
                                min="1"
                                className="flex-1 md:w-20 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white outline-none transition-all"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                            />
                            <button
                                onClick={addToCart}
                                className="flex-1 md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors shadow-md"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Cart */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg transition-colors duration-200 flex flex-col h-full">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white border-b dark:border-gray-700 pb-2">Cart Summary</h2>

                <div className="flex-1 overflow-y-auto mb-4 pr-2">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-gray-400 dark:text-gray-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <p>Your cart is empty</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {cart.map(item => (
                                <div key={item._id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                                    <div>
                                        <h3 className="font-semibold text-gray-800 dark:text-white">{item.name}</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {item.quantity} x {currencySymbol}{item.price}
                                        </p>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className="font-bold text-gray-800 dark:text-white">{currencySymbol}{item.quantity * item.price}</span>
                                        <button
                                            onClick={() => removeFromCart(item._id)}
                                            className="text-red-500 hover:text-red-700 dark:hover:text-red-400 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                                            title="Remove Item"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-auto">
                    <div className="flex justify-between text-xl font-bold mb-6 text-gray-800 dark:text-white">
                        <span>Total Amount:</span>
                        <span className="text-blue-600 dark:text-blue-400">{currencySymbol}{calculateTotal()}</span>
                    </div>
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0}
                        className={`w-full p-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:-translate-y-1 ${cart.length === 0
                            ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
                            }`}
                    >
                        Checkout
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Billing;
