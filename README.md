# Food Delivery System

A full-stack, production-ready food delivery web application demonstrating secure APIs, database modeling, and external service integration.

## Tech Stack
*   **Backend:** FastAPI, SQLAlchemy, SQLite, Pydantic, Passlib, JWT Auth, HTTPX.
*   **Frontend:** React (Vite), Tailwind CSS, Context API, Axios.
*   **External Service:** Open-Meteo API (Used to fetch real-time weather and adjust delivery times dynamically).

## Features
*   **Authentication**: Secure JWT-based Login/Signup.
*   **Browse**: View top restaurants, search functionality, and menus.
*   **Cart & Order**: Interactive cart system and real-time order history.
*   **Dynamic Delivery**: Integrates weather data to calculate realistic delivery estimates.

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows
.\venv\Scripts\activate
# On Linux/Mac
source venv/bin/activate

pip install -r requirements.txt # (Or manually via pip install fastapi uvicorn sqlalchemy pydantic passlib[bcrypt] python-jose[cryptography] python-multipart httpx pytest)

# Start the server (Will seed database automatically)
uvicorn app.main:app --reload
```
The API will be available at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The application will be available at `http://localhost:5173`.

## External API Integration Details
This system integrates with the **Open-Meteo API** (a free, no-key-required weather service) to add a real-world constraint to food delivery. When a user places an order, the backend makes an asynchronous HTTP request to fetch the current weather at the delivery location.

If the weather is "Raining" or "Thunderstorm", the estimated delivery time is automatically increased and logged in the database, demonstrating a functional service-to-service communication layer.
