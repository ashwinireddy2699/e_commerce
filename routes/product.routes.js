// 

import express from "express"



import { getProduct,getProducts,createProduct,updateProduct,deleteProduct } from "../controller/product.controller.js";


import {protect,restrictTo } from '../middleware/auth.middleware.js'

const router=express.Router();

router.get('/',getProducts);
router.get('/:id',getProducts);

router.post('/',protect,restrictTo("admin"),createProduct);
router.put('/:id',protect,restrictTo('admin'),updateProduct);
router.delete("/:id",protect,restrictTo("admin"),deleteProduct);

export default router;


