import Product from "../models/product.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getProducts = asyncHandler(async (req, res, next) => {
  const {search,category,sort ,page=1,limit=10}=req.query;
  const queryObject={};

  if(search){
    queryObject.$or=[
      {name:{$regex:search,$options:'i'}},
      {description:{$regex:search,$options:'i'}}
    ];
  }

  if(category){
    queryObject.category=category;

  }

//   Request:

// GET /api/products?search=phone&category=Electronics

// queryObject becomes:

// {
//   $or: [
//     { name: { $regex: "phone", $options: "i" } },
//     { description: { $regex: "phone", $options: "i" } }
//   ],
//   category: "Electronics"
// }

// MongoDB treats this as:

// {
//   category: "Electronics"
//   AND
//   (
//     name contains "phone"
//     OR
//     description contains "phone"
//   )
// }

// Suppose the request is:

// GET /api/products?category=Electronics

// Then:

// req.query.category

// becomes:

// "Electronics"

// So your queryObject becomes:

// {
//   category: "Electronics"
// }

// When this line runs:

// const products = await Product.find(queryObject);

// Mongoose converts it into a MongoDB query similar to:

// db.products.find({
//   category: "Electronics"
// })

// MongoDB then checks every document and returns only those whose category field exactly matches "Electronics".

// For example, if your collection contains:

// [
//   {
//     name: "iPhone",
//     category: "Electronics"
//   },
//   {
//     name: "T-Shirt",
//     category: "Fashion"
//   },
//   {
//     name: "Laptop",
//     category: "Electronics"
//   }
// ]
  const query =  Product.find(queryObject);

  if(sort){
    query=query.sort(sort)
  }else{
    query=query.sort('-createdAt')
  }

  const pageNumber=Number(page);
  const limitNumber=Number(limit);
  const skip=(pageNumber-1)*limitNumber

  query=query.skip(skip).limit(limitNumber)

const products = await query.populate("category");

  const totalProducts=await Product.countDocuments(queryObject)

  res.status(200).json({
    success: true,
    count: products.length,
    totalProducts,
    currentPage:pageNumber,
    totalPages:Math.ceil(totalProducts/limitNumber),
    data: products,
  });
});

export const getProduct = asyncHandler(async (req, res, next) => {
 const product = await Product.findById(req.params.id).populate("category");

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

export const createProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

export const deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});



//GET http://localhost:5000/api/v1/products?search=phone&category=electronics&sort=-price&page=1&limit=10