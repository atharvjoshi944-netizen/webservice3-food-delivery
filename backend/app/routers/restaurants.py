from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import models
from app.schemas import schemas
from app.routers import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.RestaurantResponse])
def get_restaurants(skip: int = 0, limit: int = 10, search: str = "", db: Session = Depends(deps.get_db)):
    query = db.query(models.Restaurant)
    if search:
        query = query.filter(models.Restaurant.name.ilike(f"%{search}%"))
    restaurants = query.offset(skip).limit(limit).all()
    return restaurants

@router.get("/{restaurant_id}", response_model=schemas.RestaurantResponse)
def get_restaurant(restaurant_id: int, db: Session = Depends(deps.get_db)):
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == restaurant_id).first()
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant

@router.get("/{restaurant_id}/menu", response_model=List[schemas.MenuItemResponse])
def get_restaurant_menu(restaurant_id: int, is_veg: bool = None, db: Session = Depends(deps.get_db)):
    query = db.query(models.MenuItem).filter(models.MenuItem.restaurant_id == restaurant_id)
    if is_veg is not None:
        query = query.filter(models.MenuItem.is_veg == is_veg)
    return query.all()
