import { useState } from 'react';
import { useAppContext } from '../context/AppContext';

function StoreSelector() {
    const { stores, storeInfo, switchStore, createStore } = useAppContext();
    const [isCreating, setIsCreating] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [newStoreData, setNewStoreData] = useState({ name: '', currency: 'USD' });

    const currencies = [
        { code: 'USD', symbol: '$', name: 'US Dollar' },
        { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
        { code: 'EUR', symbol: '€', name: 'Euro' },
        { code: 'GBP', symbol: '£', name: 'British Pound' },
        { code: 'JPY', symbol: '¥', name: 'Japanese Yen' }
    ];

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createStore(newStoreData.name, newStoreData.currency);
            setIsCreating(false);
            setNewStoreData({ name: '', currency: 'USD' });
            setIsOpen(false);
        } catch (error) {
            alert('Failed to create store');
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-3 py-2 rounded-lg transition-colors"
            >
                <div className="flex flex-col items-start">
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Current Store</span>
                    <span className="font-bold text-gray-800 dark:text-white text-sm">
                        {storeInfo ? storeInfo.storeName : 'Select Store'}
                    </span>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                    {!isCreating ? (
                        <>
                            <div className="p-2 max-h-60 overflow-y-auto">
                                {stores.map(store => (
                                    <button
                                        key={store._id}
                                        onClick={() => {
                                            switchStore(store);
                                            setIsOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-3 rounded-lg flex justify-between items-center ${storeInfo?.storeId === store._id
                                                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                                                : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'
                                            }`}
                                    >
                                        <span className="font-medium">{store.name}</span>
                                        <span className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded text-gray-600 dark:text-gray-300">
                                            {store.currency}
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <div className="p-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                                <button
                                    onClick={() => setIsCreating(true)}
                                    className="w-full flex items-center justify-center space-x-2 text-blue-600 dark:text-blue-400 font-semibold py-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                                    </svg>
                                    <span>Create New Store</span>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="p-4">
                            <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-3">Create New Store</h3>
                            <form onSubmit={handleCreate} className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Store Name"
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-white"
                                    value={newStoreData.name}
                                    onChange={(e) => setNewStoreData({ ...newStoreData, name: e.target.value })}
                                    required
                                />
                                <select
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-white"
                                    value={newStoreData.currency}
                                    onChange={(e) => setNewStoreData({ ...newStoreData, currency: e.target.value })}
                                >
                                    {currencies.map(c => (
                                        <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>
                                    ))}
                                </select>
                                <div className="flex space-x-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsCreating(false)}
                                        className="flex-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        Create
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default StoreSelector;
