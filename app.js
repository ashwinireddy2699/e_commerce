// import express from "express";
// import productRoutes from "./routes/product.routes.js";
// import { errorHandler } from "./middleware/error.middleware.js";
// import productRputes from "./routes/product.routes.js";

// const app = express();

// app.use(express.json());

// // GET    /api/v1/products
// // GET    /api/v1/products/:id
// // POST   /api/v1/products
// // PUT    /api/v1/products/:id
// // DELETE /api/v1/products/:id

// app.use("/api/v1/products", productRoutes);

// // always after all routes
// app.use(errorHandler);

// export default app;


import express from "express";

import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

app.use(express.json());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);

app.use(errorHandler);

export default app;
