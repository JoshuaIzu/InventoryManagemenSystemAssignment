//input: use inventoryssystem
db.createCollection("items")
// output: { ok: 1 }
db.createCollection("users")
// output: { ok: 1 }
db.createCollection("admin")
// output: { ok: 1 }
db.createCollection("categories")
// output: { ok: 1 }
db.createCollection("orders")
// output: { ok: 1 }
db.createCollection("ordered_items")
// output: { ok: 1 }

//input: show collections
//output:
admin
categories
items
ordered_items
orders
users


//Insert categories
db.categories.insertMany([
  { _id: 1, name: 'Electronics', description: 'Gadgets, Monitor, Laptops, and accessories' },
  { _id: 2, name: 'Furniture', description: 'Office and home furniture' }
]);
//output:
// {
//   acknowledged: true,
//   insertedIds: {
//     '0': 1,
//     '1': 2
//   }
// }

//Insert items
db.items.insertMany([
  { _id: 1, name: 'HP Monitor 24in', price: 85000.00, size: 'medium', category_id: 1 },
  { _id: 2, name: 'Ergonomic Chair', price: 45000.00, size: 'large', category_id: 2 },
  { _id: 3, name: 'Wireless Mouse', price: 5000.00, size: 'small', category_id: 1 }
]);
//output:
// {
//   acknowledged: true,
//   insertedIds: {
//     '0': 1,
//     '1': 2,
//     '2': 3
//   }
// }

//Insert users
db.users.insertMany([
  { 
    _id: 1, 
    username: 'joshua_admin', 
    email: 'joshua@company.com', 
    password: 'joshuanigga@134', 
    role: 'admin', 
    first_name: 'Joshua', 
    last_name: 'Uzuegbu', 
    phone_number: '08099998888',
    created_at: new Date()
  },
  { 
    _id: 2, 
    username: 'nelly_cust', 
    email: 'nelly@gmail.com', 
    password: 'nellyhey@1234', 
    role: 'user', 
    first_name: 'Nelly', 
    last_name: 'Okeke', 
    phone_number: '08011112222',
    created_at: new Date()
  }
]);

//output:
// {
//   acknowledged: true,
//   insertedIds: {
//     '0': 1,
//     '1': 2
//   }
// }


//Insert admin
db.admin.insertOne({
  _id: 1,
  user_id: 1,
  name: 'Joshua Uzuegbu',
  role: 'super_admin'
});

//output:
// {
//   acknowledged: true,
//   insertedId: 1
// }


//Create an order (Nelly buys items)
db.orders.insertOne({
  _id: 1,
  user_id: 2,
  order_date: new Date(),
  status: 'pending'
});

//output:
// {
//   acknowledged: true,
//   insertedId: 1
// }

//Add items to the order
db.ordered_items.insertMany([
  { _id: 1, order_id: 1, item_id: 1, quantity: 1, unit_price: 85000.00, subtotal: 85000.00 },
  { _id: 2, order_id: 1, item_id: 3, quantity: 2, unit_price: 5000.00, subtotal: 10000.00 }
]);

//output:
// {
//   acknowledged: true,
//   insertedIds: {
//     '0': 1,
//     '1': 2
//   }
// }


// Query to join categories and items
db.items.aggregate([
  {
    $lookup: {
      from: "categories",       
      localField: "category_id", 
      foreignField: "_id",       
      as: "category_details"     
    }
  },
  {
    $unwind: "$category_details" 
  },
  {
    $project: {                  
      ItemName: "$name",
      Price: "$price",
      Category: "$category_details.name"
    }
  }
]);

// Output:
// {
//   _id: 1,
//   ItemName: 'HP Monitor 24in',
//   Price: 85000,
//   Category: 'Electronics'
// }
// {
//   _id: 2,
//   ItemName: 'Ergonomic Chair',
//   Price: 45000,
//   Category: 'Furniture'
// }
// {
//   _id: 3,
//   ItemName: 'Wireless Mouse',
//   Price: 5000,
//   Category: 'Electronics'
// }


// Update order status to 'on_hold' for all orders containing items from 'Electronics' category
var electronics = db.categories.findOne({ name: "Electronics" });
if (electronics) {
	var electronicItems = db.items.find({ category_id: electronics._id }).map(i => i._id).toArray();


	var ordersToUpdate = db.ordered_items.find({ item_id: { $in: electronicItems } }).map(o => o.order_id).toArray();

db.orders.updateMany(
  { _id: { $in: ordersToUpdate } },
  { $set: { status: "on_hold" } }
);
print("Updated successfully");
} else {
	print("Category 'Electronics' not found.");
}
// Output:
// Updated successfully

//Delete a user from two entities: Users and Admin
db.users.deleteOne({ email: 'joshua@company.com' });
db.admin.deleteOne({ user_id: 1 });
//output:
// {
//   acknowledged: true,
//   deletedCount: 1
// }



db.orders.aggregate([
  //Join Orders with Users to get Customer Name
  {
    $lookup: {
      from: "users",
      localField: "user_id",
      foreignField: "_id",
      as: "user_info"
    }
  },
  { $unwind: "$user_info" },
  //Join Orders with Ordered_items
  {
    $lookup: {
      from: "ordered_items",
      localField: "_id",
      foreignField: "order_id",
      as: "line_items"
    }
  },
  { $unwind: "$line_items" }, 
// Join with Items to get Item Name
  {
    $lookup: {
      from: "items",
      localField: "line_items.item_id",
      foreignField: "_id",
      as: "item_details"
    }
  },
  { $unwind: "$item_details" },
  {
    $project: {
      OrderID: "$_id",
      CustomerName: { $concat: ["$user_info.first_name", " ", "$user_info.last_name"] },
      OrderStatus: "$status",
      ItemName: "$item_details.name",
      Quantity: "$line_items.quantity",
      UnitPrice: "$line_items.unit_price",
      Subtotal: "$line_items.subtotal"
    }
  }
]);
// Output:
// {
//   _id: 1,
//   OrderID: 1,
//   CustomerName: 'Nelly Okeke',
//   OrderStatus: 'on_hold',
//   ItemName: 'HP Monitor 24in',
//   Quantity: 1,
//   UnitPrice: 85000,
//   Subtotal: 85000
// }


// {
//   _id: 1,
//   OrderID: 1,
//   CustomerName: 'Nelly Okeke',
//   OrderStatus: 'on_hold',
//   ItemName: 'Wireless Mouse',
//   Quantity: 2,
//   UnitPrice: 5000,
//   Subtotal: 10000
// }




