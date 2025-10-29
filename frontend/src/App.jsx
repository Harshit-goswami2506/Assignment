import React, { useState, useEffect, useCallback } from 'react';


const API_URL = 'http://localhost:3001';



/**
 * A reusable, styled button component
 */
const Button = ({ onClick, children, variant = 'primary', className = '' }) => {
  const baseStyle = 'px-4 py-2 rounded-lg font-semibold shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  const variants = {
    primary: 'bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  };
  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

/**
 * A simple modal component
 */
const Modal = ({ children, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-lg relative mx-4">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-2xl"
          aria-label="Close modal"
        >
          &times;
        </button>
        {children}
      </div>
    </div>
  );
};

// --- API Service ---
// A simple object to handle API calls and errors

const apiService = {
  get: async (path) => {
    try {
      const response = await fetch(`${API_URL}${path}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Error fetching ${path}:`, error);
      throw error;
    }
  },
  post: async (path, body) => {
    try {
      const response = await fetch(`${API_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Error posting to ${path}:`, error);
      throw error;
    }
  },
  delete: async (path) => {
    try {
      const response = await fetch(`${API_URL}${path}`, { method: 'DELETE' });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Error deleting from ${path}:`, error);
      throw error;
    }
  },
};


// --- Main Application Components ---

/**
 * Displays the grid of available products
 */
const ProductList = ({ products, onAddToCart }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map(product => (
        <div key={product.id} className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden flex flex-col">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-80 object-cover" 
            onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x400/cccccc/gray?text=Image+Not+Found'; }}
          />
          <div className="p-4 flex flex-col flex-grow">
            <h3 className="text-xl font-semibold text-gray-800">{product.name}</h3>
            <p className="text-lg text-gray-600 mt-1 mb-4">Rs. {product.price.toFixed(2)}</p>
            <Button onClick={() => onAddToCart(product.id)} className="mt-auto w-full">
              Add to Cart
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Displays the items currently in the cart
 */
const CartView = ({ cart, onRemoveFromCart, onGoToCheckout }) => {
  return (
    <div className="bg-white rounded-lg shadow-xl p-6 max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Your Cart</h2>
      {cart.items.length === 0 ? (
        <p className="text-gray-600 text-center text-lg">Your cart is empty.</p>
      ) : (
        <>
          <div className="space-y-4">
            {cart.items.map(item => (
              <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-grow">
                  <h3 className="text-lg font-semibold">{item.name}</h3>
                  <p className="text-gray-600">
                    Rs. {item.price.toFixed(2)} x {item.quantity}
                  </p>
                </div>
                <div className="text-lg font-semibold text-gray-800 mx-4">
                  Rs. {(item.price * item.quantity).toFixed(2)}
                </div>
                <Button onClick={() => onRemoveFromCart(item.id)} variant="danger" className="text-sm">
                  Remove
                </Button>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-6 border-t-2">
            <div className="flex justify-between items-center text-2xl font-bold">
              <span className="text-gray-700">Total:</span>
              <span className="text-purple-600">Rs. {cart.total.toFixed(2)}</span>
            </div>
            <Button onClick={onGoToCheckout} className="w-full mt-6 text-lg">
              Proceed to Checkout
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Displays the checkout form
 */
const CheckoutForm = ({ onSubmitCheckout }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && email) {
      onSubmitCheckout({ name, email });
    } else {
      alert('Please fill out both name and email.');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-xl p-8 max-w-lg mx-auto">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Checkout</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
        </div>
        <Button type="submit" className="w-full text-lg">
          Place Order
        </Button>
      </form>
    </div>
  );
};

/**
 * Displays the mock receipt after checkout
 */
const ReceiptModal = ({ receipt, onClose }) => {
  return (
    <Modal onClose={onClose}>
      <h2 className="text-3xl font-bold text-green-600 mb-4">Checkout Successful!</h2>
      <p className="text-lg text-gray-700 mb-6">Thank you for your purchase, {receipt.customerName}!</p>
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3">
        <p><strong>Receipt ID:</strong> {receipt.receiptId}</p>
        <p><strong>Email:</strong> {receipt.customerEmail}</p>
        <p><strong>Date:</strong> {new Date(receipt.timestamp).toLocaleString()}</p>
        <div className="pt-4 mt-4 border-t">
          <h4 className="text-lg font-semibold mb-2">Items Purchased:</h4>
          <ul className="list-disc list-inside space-y-1">
            {receipt.itemsPurchased.map(item => (
              <li key={item.name}>
                {item.name} (x{item.quantity}) - Rs. {item.price.toFixed(2)} each
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-between items-center text-xl font-bold pt-4 mt-4 border-t">
          <span className="text-gray-700">Total Paid:</span>
          <span className="text-purple-600">Rs. {receipt.total.toFixed(2)}</span>
        </div>
      </div>
      <Button onClick={onClose} className="w-full mt-6">
        Close
      </Button>
    </Modal>
  );
};


/**
 * Main App Component
 */
export default function App() {
  const [view, setView] = useState('products'); // 'products', 'cart', 'checkout'
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- Data Fetching ---

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.get('/api/products');
      setProducts(data);
    } catch (err) {
      setError('Could not fetch products. The backend server might not be running.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      setError(null);
      const data = await apiService.get('/api/cart');
      setCart(data);
    } catch (err) {
      setError('Could not fetch cart. The backend server might not be running.');
    }
  }, []);

  useEffect(() => {
    // Fetch initial data on load
    fetchProducts();
    fetchCart();
  }, [fetchProducts, fetchCart]);

  // --- Event Handlers ---

  const handleAddToCart = async (productId) => {
    try {
      const data = await apiService.post('/api/cart', { productId, quantity: 1 });
      setCart({ items: data.cart, total: data.total });
    } catch (err) {
      setError(`Error adding item to cart: ${err.message}`);
    }
  };

  const handleRemoveFromCart = async (cartItemId) => {
    try {
      const data = await apiService.delete(`/api/cart/${cartItemId}`);
      setCart({ items: data.cart, total: data.total });
    } catch (err) {
      setError(`Error removing item from cart: ${err.message}`);
    }
  };

  const handleSubmitCheckout = async (customerDetails) => {
    try {
      const data = await apiService.post('/api/checkout', {
        cartItems: cart.items,
        customerDetails,
      });
      setReceipt(data);
      setCart({ items: [], total: 0 }); // Clear cart on successful checkout
      setView('products'); // Go back to products view
    } catch (err) {
      setError(`Error during checkout: ${err.message}`);
    }
  };

  // --- Render Logic ---

  const renderView = () => {
    if (isLoading) {
      return <div className="text-center text-xl text-gray-600">Loading products...</div>;
    }
    
    switch (view) {
      case 'cart':
        return (
          <CartView
            cart={cart}
            onRemoveFromCart={handleRemoveFromCart}
            onGoToCheckout={() => setView('checkout')}
          />
        );
      case 'checkout':
        return <CheckoutForm onSubmitCheckout={handleSubmitCheckout} />;
      case 'products':
      default:
        return (
          <ProductList products={products} onAddToCart={handleAddToCart} />
        );
    }
  };
  
  const cartItemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="font-sans bg-gray-50 min-h-screen">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
          <h1 className="text-3xl font-bold text-purple-600">
            Vibe Commerce
          </h1>
          <div className="flex items-center space-x-6">
            <button
              onClick={() => setView('products')}
              className={`text-lg font-medium ${view === 'products' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-600 hover:text-purple-600'}`}
            >
              Products
            </button>
            <button
              onClick={() => setView('cart')}
              className={`relative text-lg font-medium ${view === 'cart' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-600 hover:text-purple-600'}`}
            >
              Cart
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-4 bg-purple-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-md mb-6" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
            <button 
              onClick={() => setError(null)} 
              className="mt-2 text-sm font-semibold text-red-600 hover:text-red-800"
            >
              Dismiss
            </button>
          </div>
        )}
        
        {renderView()}
      </main>

      <footer className="bg-white mt-12 py-6 border-t">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500">
          &copy; {new Date().getFullYear()} Vibe Commerce. All rights reserved.
        </div>
      </footer>
      
      {receipt && (
        <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
      )}
    </div>
  );
}
  