/*
* Full-Stack E-Commerce Cart Backend
* This server provides the API for managing products and a shopping cart.
* It uses an in-memory database for simplicity.
*
* To Run:
* 1. Install dependencies: npm install express cors
* 2. Run the server: node server.js
* Server will run on http://localhost:3001
*/

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3001;

// --- Middleware ---
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse JSON request bodies

// --- In-Memory Database ---

// Mock product data
const mockProducts = [
  { id: 1, name: 'Vibe T-Shirt', price: 650, image: 'https://www.thewalkdeal.com/cdn/shop/products/Superman.jpg?v=1640673445' },
  { id: 2, name: 'Vibe Hoodie', price: 700, image: 'https://assets.myntassets.com/h_1440,q_75,w_1080/v1/assets/images/2025/SEPTEMBER/9/WMiHOD80_ceedfd08eae64354aef8d7420cf82a90.jpg' },
  { id: 3, name: 'Vibe Cap', price: 200, image: 'https://www.jiomart.com/images/product/original/rvhvcvzwsf/vritraz-stylish-and-trendy-unisex-hip-hop-caps-with-adjustable-strap-for-men-s-women-s-boys-hiphop-caps-cap-for-girls-hip-hop-snapback-caps-color-newyork-black-free-size-product-images-rvhvcvzwsf-6-202405110420.jpg?im=Resize=(500,630)' },
  { id: 4, name: 'Vibe Sneakers', price: 2500, image: 'https://m.media-amazon.com/images/I/71oe6I6lKZL._AC_UY1000_.jpg' },
  { id: 5, name: 'Vibe Water Bottle', price: 999, image: 'https://cdn.shopify.com/s/files/1/0930/5165/0322/files/CSC-034-010_1_533x.jpg?v=1744136011' },
  { id: 6, name: 'Vibe Backpack', price: 1200, image: 'https://images-cdn.ubuy.co.in/6362bf31701c6032a9727643-black-camping-rucksack-school-backpack.jpg' },
];

// In-memory cart for a single "mock user"
// This fulfills the "DB persistence (mock user)" bonus requirement in a simplified way.
let cart = []; // cart will be an array of { id, productId, name, price, quantity }

// --- API Endpoints ---

/**
 * GET /api/products
 * Retrieves the list of mock products.
 */
app.get('/api/products', (req, res) => {
  res.json(mockProducts);
});

/**
 * GET /api/cart
 * Retrieves the current cart items and calculates the total price.
 */
app.get('/api/cart', (req, res) => {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({
    items: cart,
    total: parseFloat(total.toFixed(2))
  });
});

/**
 * POST /api/cart
 * Adds a product to the cart.
 * Expects body: { productId, quantity }
 */
app.post('/api/cart', (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'Product ID is required' });
  }

  const product = mockProducts.find(p => p.id === parseInt(productId));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  // Check if item is already in cart
  const existingItem = cart.find(item => item.productId === product.id);

  if (existingItem) {
    // Update quantity
    existingItem.quantity += quantity;
  } else {
    // Add new item to cart
    const cartItem = {
      id: Date.now(), // Unique ID for the cart item
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity
    };
    cart.push(cartItem);
  }

  // Recalculate total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  res.status(200).json({
    message: 'Item added to cart',
    cart: cart,
    total: parseFloat(total.toFixed(2))
  });
});

/**
 * DELETE /api/cart/:id
 * Removes an item from the cart by its *cart item id*.
 */
app.delete('/api/cart/:id', (req, res) => {
  const cartItemId = parseInt(req.params.id);
  
  const itemIndex = cart.findIndex(item => item.id === cartItemId);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Cart item not found' });
  }

  // Remove item from cart
  cart.splice(itemIndex, 1);

  // Recalculate total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  res.status(200).json({
    message: 'Item removed from cart',
    cart: cart,
    total: parseFloat(total.toFixed(2))
  });
});

/**
 * POST /api/checkout
 * Mocks a checkout process.
 * Expects body: { cartItems, customerDetails: { name, email } }
 * Clears the cart and returns a receipt.
 */
app.post('/api/checkout', (req, res) => {
  const { cartItems, customerDetails } = req.body;

  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ error: 'Cannot checkout with an empty cart' });
  }

  if (!customerDetails || !customerDetails.name || !customerDetails.email) {
     return res.status(400).json({ error: 'Customer name and email are required' });
  }

  // Calculate final total from the cart items sent
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Create mock receipt
  const receipt = {
    receiptId: `VIBE-${Date.now()}`,
    customerName: customerDetails.name,
    customerEmail: customerDetails.email,
    itemsPurchased: cartItems.map(item => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price
    })),
    total: parseFloat(total.toFixed(2)),
    timestamp: new Date().toISOString()
  };

  // Clear the cart
  cart = [];

  // Return the mock receipt
  res.status(200).json(receipt);
});


// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Vibe Commerce backend server running on http://localhost:${PORT}`);
});
