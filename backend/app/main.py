from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.db.database import engine, SessionLocal, Base
from app.models import models
from app.routers import auth, restaurants, orders
from app.core import security

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Food Delivery API")

# Configure CORS
origins = [
    "http://localhost:5173", # Vite default port
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(restaurants.router, prefix="/api/restaurants", tags=["restaurants"])
app.include_router(orders.router, prefix="/api/orders", tags=["orders"])

@app.on_event("startup")
def seed_database():
    db = SessionLocal()
    try:
        # Check if restaurants already exist
        if db.query(models.Restaurant).count() == 0:
            print("Seeding database with initial data...")
            
            # Seed test user
            test_user = models.User(
                username="testuser",
                email="test@example.com",
                hashed_password=security.get_password_hash("password123")
            )
            db.add(test_user)
            
            # Seed restaurants
            r1 = models.Restaurant(
                name="Pizza Palace",
                description="Authentic Italian Wood-fired Pizza",
                image_url="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",
                rating=4.5
            )
            r2 = models.Restaurant(
                name="Burger Joint",
                description="Juicy gourmet burgers and fries",
                image_url="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800",
                rating=4.2
            )
            r3 = models.Restaurant(
                name="Healthy Bowl",
                description="Fresh salads and grain bowls",
                image_url="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
                rating=4.8
            )
            db.add_all([r1, r2, r3])
            db.commit()
            
            # Seed menu items
            m1 = models.MenuItem(restaurant_id=r1.id, name="Margherita", description="Classic cheese and tomato", price=12.99, is_veg=True, image_url="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800")
            m2 = models.MenuItem(restaurant_id=r1.id, name="Pepperoni", description="Spicy pepperoni and mozzarella", price=14.99, is_veg=False, image_url="https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800")
            
            m3 = models.MenuItem(restaurant_id=r2.id, name="Classic Cheeseburger", description="Beef patty with cheddar", price=9.99, is_veg=False, image_url="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800")
            m4 = models.MenuItem(restaurant_id=r2.id, name="Veggie Burger", description="Plant-based patty", price=10.99, is_veg=True, image_url="https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800")
            
            m5 = models.MenuItem(restaurant_id=r3.id, name="Quinoa Salad", description="Quinoa, avocado, and greens", price=11.99, is_veg=True, image_url="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800")
            
            db.add_all([m1, m2, m3, m4, m5])
            db.commit()
            print("Database seeded successfully.")
    finally:
        db.close()

@app.get("/")
def root():
    return {"message": "Welcome to Food Delivery API"}
