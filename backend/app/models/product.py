from sqlalchemy import Column, Float, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    designation = Column(String(255), nullable=False)
    price = Column(Float, nullable=True)
    category = Column(String(100), nullable=True, index=True)
    description = Column(Text, nullable=True)
    technical_specs = Column(Text, nullable=True)

    def __repr__(self):
        return f"<Product {self.code} - {self.designation}>"

    def to_dict(self):
        return {
            "id": self.id,
            "code": self.code,
            "designation": self.designation,
            "price": self.price,
            "category": self.category,
            "description": self.description,
            "technical_specs": self.technical_specs,
        }
