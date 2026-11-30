import { Document, Model } from "mongoose";
import { ObjectId } from "mongodb";

export interface Car extends Document {
  _id: ObjectId;
  createdAt: string;
  updatedAt: string;
  brand: string;
  _model: string;
  year: number;
  edition: string;
  bodyStyle: string;
  engineType: string;
  fuelType: string;
  transmission: string;
  drivetrain: string;
  interiorColor: string;
  mileage: number;
  price: number;
  horsepower: number;
  seats: number;
  hasSunroof: boolean;
  hasBluetooth: boolean;
  hasWarranty: boolean;
}

export type CreditCard = {
  cardHolder: string;
  last4: string;
  expiryDate: string; // e.g. "05/27"
};

export interface User extends Document {
  _id: ObjectId;
  createdAt: string;
  updatedAt: string;
  email: string;
  password: string;
  phoneNo: string;
  address: string;
  gender: string;
  age: number;
  relationshipStatus: string;
  role: "user" | "admin";
  profilePhoto?: string;
  CreditCard?: string;
}

export interface Orders extends Document {
  _id: ObjectId;
  user: ObjectId;
  items: {
    car: ObjectId;
    quantity: number;
    unitPrice: number;
  }[];
  totalPrice: number;
  paystackReference?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  status: "CREATED" | "PAID" | "REJECTED" | "CANCELLED";
}

export interface CarModel extends Model<Car> {
  createCar: (param: CarParam) => Promise<Car>;
  getAllCars: () => Promise<Car[]>;
  deleteCar: (id: string) => Promise<Car>;
  updateCar: (id: string, payload: Partial<CarParam>) => Promise<Car>;
  searchCars: (searchParams: any) => Promise<Car[]>;
}

export type CarParam = Omit<Car, "_id" | "createdAt" | "updatedAt">;

export interface UserModel extends Model<User> {
  createUser(param: UserParam): Promise<User>;
  loginUser(param: UserParam): Promise<User>;
  addCreditCard(userId: string, card: CreditCard): Promise<User>;
  getCard(userId: string): Promise<CreditCard>;
  addToCart: (product_id: string) => Promise<User>;
}

export type UserParam = Omit<
  User,
  "_id" | "createdAt" | "updatedAt" | "passwordhash"
> & {
  password: string;
};

export type createUser = Omit<User, "_id" | "createdAt" | "updatedAt">;

export interface OrderModel extends Model<Orders> {
  createOrder: (userId: string, items: OrderItemInput[]) => Promise<Orders>;
  getOrderById: (id: string, userId?: string) => Promise<Orders>;
  getUserOrders: (userId: string) => Promise<Orders[]>;
  getOrders: (limit: number, skip?: number) => Promise<Orders[]>;
  getOrdersByDate: (date: string) => Promise<Orders[]>;
  payOrder: (
    orderId: string,
    userId: string,
  ) => Promise<{ authorizationUrl: string; reference: string }>;
  verifyPayment: (reference: string, userId: string) => Promise<Orders>;
  markOrderPaid: (reference: string, amountPaid: number) => Promise<Orders>;
}

export type OrderItemInput = {
  carId: string;
  quantity: number;
};
