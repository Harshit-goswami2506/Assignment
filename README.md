Vibe Commerce: Mock Shopping Cart

This is a basic full-stack application built for a technical screening to demonstrate core e-commerce workflows (products, cart, checkout).

Technology

Frontend: React with Tailwind CSS (for modern, responsive UI).

Backend: Node.js/Express (REST APIs).

 Features

The application handles the fundamental e-commerce loop:

Products: Displays a grid of items with an "Add to Cart" function.

Cart: Allows users to view, adjust quantities, and remove items.

Checkout: Collects mock customer data and generates a simulated receipt with total and timestamp.



 Setup Instructions (Local)

To run this project, you need Node.js, npm and nodemon (preferablly globally installed).

1. Start the Backend (index.js)

cd backend

Install dependencies in the server directory:

npm install express cors


Run the server:

npm run dev


The server will be running on http://localhost:3001.

2. Run the Frontend (App.jsx)

In new terminal

cd frontend

npm run dev

