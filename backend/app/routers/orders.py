from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import models
from app.schemas import schemas
from app.routers import deps
from app.services import weather

router = APIRouter()

@router.post("/", response_model=schemas.OrderResponse)
async def create_order(
    order_req: schemas.OrderCreate, 
    db: Session = Depends(deps.get_db), 
    current_user: models.User = Depends(deps.get_current_user)
):
    if not order_req.items:
        raise HTTPException(status_code=400, detail="Order must contain items")
        
    # Get weather and estimated delivery time
    # Hardcoded coordinates (e.g., center of a city) for demo purposes
    # In a real app, this would come from the frontend based on the user's location
    lat, lon = 52.52, 13.41 # Berlin coordinates
    weather_condition, estimated_time = await weather.get_weather_and_delivery_time(lat, lon)
    
    # Calculate total price and verify items
    total_price = 0.0
    order_items = []
    
    for item in order_req.items:
        menu_item = db.query(models.MenuItem).filter(models.MenuItem.id == item.menu_item_id).first()
        if not menu_item:
            raise HTTPException(status_code=404, detail=f"Menu item {item.menu_item_id} not found")
        
        price_at_time = menu_item.price
        total_price += price_at_time * item.quantity
        
        order_items.append(
            models.OrderItem(
                menu_item_id=item.menu_item_id,
                quantity=item.quantity,
                price_at_time=price_at_time
            )
        )
        
    db_order = models.Order(
        user_id=current_user.id,
        total_price=total_price,
        delivery_address=order_req.delivery_address,
        estimated_delivery_time=estimated_time,
        weather_condition=weather_condition,
        status="placed"
    )
    
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    
    # Add items to order
    for order_item in order_items:
        order_item.order_id = db_order.id
        db.add(order_item)
        
    db.commit()
    db.refresh(db_order)
    
    return db_order

@router.get("/", response_model=List[schemas.OrderResponse])
def get_user_orders(
    skip: int = 0, limit: int = 10,
    db: Session = Depends(deps.get_db), 
    current_user: models.User = Depends(deps.get_current_user)
):
    orders = db.query(models.Order).filter(models.Order.user_id == current_user.id).order_by(models.Order.created_at.desc()).offset(skip).limit(limit).all()
    return orders

@router.get("/{order_id}", response_model=schemas.OrderResponse)
def get_order(
    order_id: int, 
    db: Session = Depends(deps.get_db), 
    current_user: models.User = Depends(deps.get_current_user)
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    return order
