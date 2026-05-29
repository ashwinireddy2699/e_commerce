// 

import express from "express"



import { getProduct,getProducts,createProduct,updateProduct,deleteProduct } from "../controller/product.controller.js";


import {protect,restricTo} from '../middleware/auth.middleware.js'

const router=express.Router();

router.get('/',getProducts);
router.get('/:id',getProducts);

router.get('/',protect,restricTo("admin"),createProduct);
router.put('/:id',protect,restricTo('admin'),updateProduct);
router.delete("/:id",protect,restricTo("admin"),deleteProduct);

export default router;


