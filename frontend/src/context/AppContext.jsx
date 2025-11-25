import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AppContext = createContext();

export function AppProvider({ children }) {
    // Theme State
    const [darkMode, setDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem('theme');
        return savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    });

    // User State
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    // Stores State
    const [stores, setStores] = useState([]);
    const [storeInfo, setStoreInfo] = useState(() => {
        const savedStore = localStorage.getItem('storeInfo');
        return savedStore ? JSON.parse(savedStore) : null;
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
            fetchStores(user.userId);
        } else {
            localStorage.removeItem('user');
            setStores([]);
            setStoreInfo(null);
        }
    }, [user]);

    useEffect(() => {
        if (storeInfo) {
            localStorage.setItem('storeInfo', JSON.stringify(storeInfo));
        } else {
            localStorage.removeItem('storeInfo');
        }
    }, [storeInfo]);

    const fetchStores = async (userId) => {
        try {
            const res = await axios.get(`http://localhost:5000/stores?userId=${userId}`);
            setStores(res.data);
            // If no store selected but stores exist, select the first one
            if (!storeInfo && res.data.length > 0) {
                setStoreInfo({
                    storeId: res.data[0]._id,
                    storeName: res.data[0].name,
                    currency: res.data[0].currency
                });
            }
        } catch (error) {
            console.error('Error fetching stores', error);
        }
    };

    const toggleTheme = () => {
        setDarkMode(!darkMode);
    };

    const loginUser = (userData) => {
        setUser(userData);
    };

    const logoutUser = () => {
        setUser(null);
        setStoreInfo(null);
    };

    const switchStore = (store) => {
        setStoreInfo({
            storeId: store._id,
            storeName: store.name,
            currency: store.currency
        });
    };

    const createStore = async (name, currency) => {
        try {
            const res = await axios.post('http://localhost:5000/stores', {
                name,
                currency,
                userId: user.userId
            });
            setStores([...stores, res.data]);
            switchStore(res.data);
            return true;
        } catch (error) {
            console.error('Error creating store', error);
            throw error;
        }
    };

    return (
        <AppContext.Provider value={{
            darkMode, toggleTheme,
            user, loginUser, logoutUser,
            storeInfo, stores, switchStore, createStore
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    return useContext(AppContext);
}
